const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { promisify } = require('node:util');
const { updateApacheConfig, updateMysqlConfig, readApacheConfiguredPort, readMysqlConfiguredPort } = require('./config-editor.cjs');

const execFileAsync = promisify(execFile);
const IS_WINDOWS = process.platform === 'win32';
const SERVICE_KEYS = ['apache', 'mysql'];

const DEFAULT_SETTINGS = {
  theme: 'dark',
  fontSize: 18,
  apacheServiceName: 'Apache24',
  mysqlServiceName: 'mysql8',
  apacheConfigPath: 'C:\\AppServ\\Apache24\\conf\\httpd.conf',
  mysqlConfigPath: 'C:\\AppServ\\MySQL\\my.ini',
  apachePort: 80,
  mysqlPort: 3306
};

let mainWindow;

function settingsFile() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function serviceNameFor(settings, service) {
  if (service === 'apache') return settings.apacheServiceName;
  if (service === 'mysql') return settings.mysqlServiceName;
  throw new Error('ไม่รู้จักบริการที่ร้องขอ');
}

function configPathFor(settings, service) {
  if (service === 'apache') return settings.apacheConfigPath;
  if (service === 'mysql') return settings.mysqlConfigPath;
  throw new Error('ไม่รู้จักบริการที่ร้องขอ');
}

function portKeyFor(service) {
  if (service === 'apache') return 'apachePort';
  if (service === 'mysql') return 'mysqlPort';
  throw new Error('ไม่รู้จักบริการที่ร้องขอ');
}

function normalizeSettings(value = {}) {
  const merged = { ...DEFAULT_SETTINGS, ...(value && typeof value === 'object' ? value : {}) };
  merged.theme = ['dark', 'light', 'midnight'].includes(merged.theme) ? merged.theme : 'dark';
  merged.fontSize = Math.min(22, Math.max(16, Number(merged.fontSize) || 18));
  for (const key of ['apacheServiceName', 'mysqlServiceName', 'apacheConfigPath', 'mysqlConfigPath']) {
    if (typeof merged[key] !== 'string' || !merged[key].trim()) merged[key] = DEFAULT_SETTINGS[key];
    merged[key] = merged[key].trim();
  }
  for (const key of ['apachePort', 'mysqlPort']) {
    const n = Number(merged[key]);
    merged[key] = Number.isInteger(n) && n >= 1 && n <= 65535 ? n : DEFAULT_SETTINGS[key];
  }
  return merged;
}

async function writeJsonAtomically(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  try {
    await fs.rename(tempPath, filePath);
  } catch (error) {
    // Windows may not replace an existing file via rename in some situations.
    try {
      await fs.copyFile(tempPath, filePath);
      await fs.unlink(tempPath);
    } catch (copyError) {
      await fs.rm(tempPath, { force: true }).catch(() => {});
      throw new Error(`บันทึกไฟล์ตั้งค่าไม่สำเร็จ: ${copyError.message || error.message}`);
    }
  }
}

async function readSettings() {
  let raw = {};
  try {
    raw = JSON.parse(await fs.readFile(settingsFile(), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) {
      throw new Error(`อ่านไฟล์ Settings ไม่สำเร็จ: ${error.message}`);
    }
  }
  const settings = normalizeSettings(raw);
  // Read the actual configured ports so the dashboard does not assume the
  // defaults when AppServ was configured manually before this app was used.
  try {
    const text = await fs.readFile(settings.apacheConfigPath, 'utf8');
    const currentPort = readApacheConfiguredPort(text, settings.apachePort);
    if (currentPort !== null) settings.apachePort = currentPort;
  } catch { /* Leave the last saved value; path errors are shown when editing. */ }
  try {
    const text = await fs.readFile(settings.mysqlConfigPath, 'utf8');
    const currentPort = readMysqlConfiguredPort(text);
    if (currentPort !== null) settings.mysqlPort = currentPort;
  } catch { /* Leave the last saved value; path errors are shown when editing. */ }
  return settings;
}

async function saveSettings(nextSettings) {
  const current = await readSettings();
  // Ports are deliberately excluded here: they may only be changed through
  // savePort(), which edits the real config file and creates a backup.
  const allowed = [
    'theme', 'fontSize', 'apacheServiceName', 'mysqlServiceName',
    'apacheConfigPath', 'mysqlConfigPath'
  ];
  const patch = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(nextSettings || {}, key)) patch[key] = nextSettings[key];
  }
  const next = normalizeSettings({ ...current, ...patch });
  if (next.apachePort === next.mysqlPort) {
    throw new Error('Apache และ MySQL ไม่สามารถใช้ Port เดียวกันได้');
  }
  await writeJsonAtomically(settingsFile(), next);
  return readSettings();
}

async function runExecutable(file, args, options = {}) {
  try {
    const result = await execFileAsync(file, args, {
      windowsHide: true,
      timeout: options.timeout || 15000,
      maxBuffer: 1024 * 1024,
      encoding: 'utf8'
    });
    return `${result.stdout || ''}${result.stderr || ''}`.trim();
  } catch (error) {
    const details = `${error.stdout || ''}${error.stderr || ''}`.trim();
    const code = error.code !== undefined ? ` (รหัส ${error.code})` : '';
    throw new Error(`${details || error.message}${code}`);
  }
}

async function isAdministrator() {
  if (!IS_WINDOWS) return false;
  const script = "$p = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent()); if ($p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { exit 0 } else { exit 1 }";
  try {
    await runExecutable('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { timeout: 8000 });
    return true;
  } catch {
    return false;
  }
}

function parseServiceState(output) {
  const match = output.match(/STATE\s*:\s*(\d+)/i);
  if (!match) return 'unknown';
  const state = Number(match[1]);
  if (state === 4) return 'running';
  if (state === 1) return 'stopped';
  if (state === 2) return 'start_pending';
  if (state === 3) return 'stop_pending';
  if (state === 5) return 'continue_pending';
  if (state === 6) return 'pause_pending';
  if (state === 7) return 'paused';
  return 'unknown';
}

async function getServiceStatus(settings, service) {
  const name = serviceNameFor(settings, service);
  if (!IS_WINDOWS) return { service, name, state: 'unknown', detail: 'ฟังก์ชันนี้รองรับ Windows เท่านั้น' };
  try {
    const output = await runExecutable('sc.exe', ['query', name]);
    return { service, name, state: parseServiceState(output), detail: '' };
  } catch (error) {
    return { service, name, state: 'unknown', detail: error.message };
  }
}

async function getAllServiceStatuses() {
  const settings = await readSettings();
  const results = await Promise.all(SERVICE_KEYS.map((service) => getServiceStatus(settings, service)));
  return Object.fromEntries(results.map((item) => [item.service, item]));
}

async function controlService(service, action) {
  if (!IS_WINDOWS) throw new Error('การควบคุม Windows Services ใช้งานได้บน Windows เท่านั้น');
  if (!SERVICE_KEYS.includes(service)) throw new Error('ไม่รู้จักบริการที่ร้องขอ');
  if (!['start', 'stop'].includes(action)) throw new Error('คำสั่งบริการไม่ถูกต้อง');
  if (!(await isAdministrator())) throw new Error('ต้องเปิดโปรแกรมด้วยสิทธิ์ Administrator ก่อนควบคุม Services');

  const settings = await readSettings();
  const name = serviceNameFor(settings, service);
  try {
    await runExecutable('sc.exe', [action, name]);
  } catch (error) {
    throw new Error(`สั่ง ${action === 'start' ? 'เปิด' : 'หยุด'} ${name} ไม่สำเร็จ: ${error.message}`);
  }
  return { ok: true, message: `${action === 'start' ? 'ส่งคำสั่งเปิด' : 'ส่งคำสั่งหยุด'} ${name} แล้ว` };
}

async function makeBackup(filePath) {
  const preferred = `${filePath}.bak`;
  try {
    await fs.access(preferred);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const alternate = `${preferred}.${stamp}`;
    await fs.copyFile(filePath, alternate);
    return alternate;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.copyFile(filePath, preferred);
    return preferred;
  }
}

async function replaceFileSafely(filePath, content) {
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, content, 'utf8');
  try {
    await fs.rename(tempPath, filePath);
  } catch (renameError) {
    try {
      // The original has already been backed up. This fallback is needed on
      // Windows when replacing an existing file with rename is denied.
      await fs.copyFile(tempPath, filePath);
      await fs.unlink(tempPath);
    } catch (copyError) {
      await fs.rm(tempPath, { force: true }).catch(() => {});
      throw new Error(`แทนที่ไฟล์ไม่สำเร็จ (สำรองไฟล์ต้นฉบับไว้แล้ว): ${copyError.message || renameError.message}`);
    }
  }
}

async function savePort(service, requestedPort) {
  if (!IS_WINDOWS) throw new Error('การแก้ไข Config นี้รองรับ Windows เท่านั้น');
  if (!SERVICE_KEYS.includes(service)) throw new Error('ไม่รู้จักบริการที่ร้องขอ');
  const port = Number(requestedPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Port ต้องเป็นตัวเลขจำนวนเต็มระหว่าง 1–65535');
  }
  if (!(await isAdministrator())) throw new Error('ต้องเปิดโปรแกรมด้วยสิทธิ์ Administrator ก่อนแก้ไข Config');

  const settings = await readSettings();
  const otherPort = service === 'apache' ? settings.mysqlPort : settings.apachePort;
  if (port === otherPort) throw new Error(`Port ${port} ถูกใช้งานเป็น Port ของอีกบริการแล้ว`);

  const serviceStatus = await getServiceStatus(settings, service);
  if (serviceStatus.state !== 'stopped') {
    throw new Error(`ต้องหยุด ${serviceNameFor(settings, service)} ก่อนเปลี่ยน Port (สถานะปัจจุบัน: ${serviceStatus.state})`);
  }

  const filePath = configPathFor(settings, service);
  let original;
  try {
    original = await fs.readFile(filePath, 'utf8');
  } catch (error) {
    throw new Error(`อ่านไฟล์ Config ไม่ได้: ${filePath}\n${error.message}`);
  }

  if (!path.win32.isAbsolute(filePath) && !path.isAbsolute(filePath)) {
    throw new Error(`Config Path ต้องเป็นตำแหน่งแบบ Absolute Path: ${filePath}`);
  }

  const oldPort = settings[portKeyFor(service)];
  const updated = service === 'apache'
    ? updateApacheConfig(original, oldPort, port)
    : updateMysqlConfig(original, port);

  const backupPath = await makeBackup(filePath);
  await replaceFileSafely(filePath, updated);
  const nextSettings = { ...settings, [portKeyFor(service)]: port };
  try {
    await writeJsonAtomically(settingsFile(), nextSettings);
  } catch (error) {
    // Keep the config and saved Port in sync if settings persistence fails.
    await fs.copyFile(backupPath, filePath).catch(() => {});
    throw new Error(`เขียน Config แล้ว แต่บันทึก Settings ไม่สำเร็จ จึงพยายามคืนค่า Config จาก Backup: ${error.message}`);
  }

  return {
    ok: true,
    port,
    backupPath,
    message: `บันทึก Port ${port} สำเร็จ และสำรองไฟล์เดิมไว้ที่ ${backupPath}`
  };
}

async function resetPort(service) {
  const defaults = { apache: 80, mysql: 3306 };
  if (!Object.prototype.hasOwnProperty.call(defaults, service)) throw new Error('ไม่รู้จักบริการที่ร้องขอ');
  return savePort(service, defaults[service]);
}

function registerIpcHandlers() {
  ipcMain.handle('settings:get', () => readSettings());
  ipcMain.handle('settings:save', (_event, settings) => saveSettings(settings));
  ipcMain.handle('app:admin-status', () => isAdministrator());
  ipcMain.handle('services:status', () => getAllServiceStatuses());
  ipcMain.handle('services:control', (_event, args) => controlService(args?.service, args?.action));
  ipcMain.handle('ports:save', (_event, args) => savePort(args?.service, args?.port));
  ipcMain.handle('ports:reset', (_event, args) => resetPort(args?.service));
  ipcMain.handle('dialog:select-config', async (_event, service) => {
    const filters = service === 'apache'
      ? [{ name: 'Apache configuration', extensions: ['conf'] }, { name: 'All files', extensions: ['*'] }]
      : service === 'mysql'
        ? [{ name: 'MySQL configuration', extensions: ['ini', 'cnf'] }, { name: 'All files', extensions: ['*'] }]
        : null;
    if (!filters) throw new Error('ไม่รู้จักประเภทไฟล์ Config');
    const result = await dialog.showOpenDialog(mainWindow, {
      title: service === 'apache' ? 'เลือกไฟล์ Apache httpd.conf' : 'เลือกไฟล์ MySQL my.ini',
      properties: ['openFile'],
      filters
    });
    return result.canceled || !result.filePaths[0] ? null : result.filePaths[0];
  });
  ipcMain.handle('links:open', async (_event, linkId) => {
    const allowedLinks = {
      github: 'https://github.com/GMPEE1/AppServ-Control-Center',
      localhost: 'http://localhost/',
      phpmyadmin: 'http://localhost/phpMyAdmin/'
    };
    const target = allowedLinks[linkId];
    if (!target) throw new Error('ไม่รู้จักลิงก์ที่ร้องขอ');
    await shell.openExternal(target);
    return true;
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 920,
    minHeight: 650,
    backgroundColor: '#08090d',
    title: 'AppServ Control Center',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.setMenuBarVisibility(false);

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else if (!app.isPackaged) {
    mainWindow.loadURL('http://127.0.0.1:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
