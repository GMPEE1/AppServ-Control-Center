import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Database,
  Eclipse,
  FolderOpen,
  Gauge,
  LayoutDashboard,
  Globe,
  GitBranch,
  ExternalLink,
  House,
  Folder,
  LoaderCircle,
  Moon,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Type,
  X,
  Square
} from 'lucide-react';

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

const SERVICE_META = {
  apache: {
    title: 'Apache',
    subtitle: 'Web Server',
    icon: Server,
    portLabel: 'HTTP Port',
    defaultPort: 80
  },
  mysql: {
    title: 'MySQL',
    subtitle: 'Database Server',
    icon: Database,
    portLabel: 'Database Port',
    defaultPort: 3306
  }
};

function stateLabel(state) {
  const labels = {
    running: 'Running',
    stopped: 'Stopped',
    start_pending: 'Starting',
    stop_pending: 'Stopping',
    paused: 'Paused',
    continue_pending: 'Resuming',
    pause_pending: 'Pausing',
    unknown: 'Unknown'
  };
  return labels[state] || 'Unknown';
}

function StatusPill({ state }) {
  const kind = state === 'running' ? 'running' : state === 'stopped' ? 'stopped' : 'unknown';
  return (
    <span className={`status-pill status-${kind}`}>
      <span className="status-dot" />
      {stateLabel(state)}
    </span>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;
  const Icon = toast.type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <Icon size={18} />
      <span>{toast.message}</span>
      <button className="icon-button toast-close" onClick={onClose} aria-label="ปิดข้อความแจ้งเตือน"><X size={16} /></button>
    </div>
  );
}

function ServiceCard({ service, settings, status, busy, onAction, onSavePort, onResetPort }) {
  const meta = SERVICE_META[service];
  const Icon = meta.icon;
  const port = settings[`${service}Port`];
  const [draftPort, setDraftPort] = useState(String(port));
  const isRunning = status?.state === 'running';
  const canEditPort = status?.state === 'stopped';
  const isPending = ['start_pending', 'stop_pending', 'pause_pending', 'continue_pending'].includes(status?.state);
  const isUnknown = !status || status.state === 'unknown';

  useEffect(() => setDraftPort(String(port)), [port]);

  const commitPort = () => {
    if (isRunning || busy) return;
    onSavePort(service, draftPort);
  };

  return (
    <section className="service-card">
      <div className="service-main">
        <div className={`service-icon service-icon-${service}`}><Icon size={22} strokeWidth={1.8} /></div>
        <div className="service-heading">
          <div className="service-title-line">
            <h3>{meta.title}</h3>
            <StatusPill state={status?.state || 'unknown'} />
          </div>
          <p>{meta.subtitle} <span className="service-name">· {settings[`${service}ServiceName`]}</span></p>
          {status?.detail && status.state === 'unknown' && <span className="inline-warning" title={status.detail}>ตรวจสอบบริการไม่ได้</span>}
        </div>
      </div>

      <div className="port-control">
        <label htmlFor={`${service}-port`}>{meta.portLabel}</label>
        <div className="port-input-wrap">
          <input
            id={`${service}-port`}
            type="number"
            min="1"
            max="65535"
            step="1"
            value={draftPort}
            disabled={!canEditPort || busy || isPending}
            onChange={(event) => setDraftPort(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                commitPort();
              }
            }}
            aria-label={`${meta.title} Port`}
          />
          <span className="port-hint">TCP</span>
        </div>
      </div>

      <button
        className="button button-quiet reset-button"
        onClick={() => onResetPort(service)}
        disabled={!canEditPort || busy || isPending}
        title={`คืนค่า Port เป็น ${meta.defaultPort}`}
      >
        <RotateCcw size={15} />
        Reset
      </button>

      <button
        className={`button service-action ${isRunning ? 'button-stop' : 'button-primary'}`}
        onClick={() => onAction(service, isRunning ? 'stop' : 'start')}
        disabled={busy || isPending || isUnknown}
      >
        {busy ? <LoaderCircle className="spin" size={16} /> : isRunning ? <Square size={15} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        {busy ? 'กำลังทำงาน' : isRunning ? 'Stop Service' : 'Start Service'}
      </button>
    </section>
  );
}

function Dashboard({ settings, statuses, busyService, refreshing, onRefresh, onAction, onSavePort, onResetPort }) {
  const runningCount = Object.values(statuses).filter((item) => item?.state === 'running').length;
  return (
    <div className="page-content">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">OVERVIEW</div>
          <h1>Dashboard</h1>
          <p className="page-description">จัดการ Apache และ MySQL Services จากที่เดียว</p>
        </div>
        <button className="button button-quiet refresh-button" onClick={onRefresh} disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-icon summary-icon-blue"><Activity size={18} /></div>
          <div><span className="summary-label">Active Services</span><strong>{runningCount} <small>/ 2</small></strong></div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-icon-green"><ShieldCheck size={18} /></div>
          <div><span className="summary-label">Service Monitor</span><strong className="summary-word">Live monitoring</strong></div>
        </div>
      </div>

      <div className="section-heading">
        <div><h2>Services</h2><p>สถานะอัปเดตอัตโนมัติทุก 2 วินาที</p></div>
        <span className="live-indicator"><span /> LIVE</span>
      </div>

      <div className="service-list">
        <ServiceCard service="apache" settings={settings} status={statuses.apache} busy={busyService === 'apache'} onAction={onAction} onSavePort={onSavePort} onResetPort={onResetPort} />
        <ServiceCard service="mysql" settings={settings} status={statuses.mysql} busy={busyService === 'mysql'} onAction={onAction} onSavePort={onSavePort} onResetPort={onResetPort} />
      </div>

      <div className="hint-panel">
        <div className="hint-icon"><CircleHelp size={18} /></div>
        <div><strong>การเปลี่ยน Port</strong><p>หยุด Service ก่อน จากนั้นกรอก Port ใหม่แล้วกด Enter โปรแกรมจะสำรองไฟล์ Config ก่อนบันทึกทุกครั้ง</p></div>
      </div>
    </div>
  );
}

function ThemeChoice({ value, selected, label, description, icon: Icon, onClick }) {
  return (
    <button className={`theme-choice ${selected ? 'theme-choice-active' : ''}`} onClick={() => onClick(value)}>
      <div className={`theme-preview theme-preview-${value}`}><span /><span /><span /></div>
      <div className="theme-choice-text"><strong>{label}</strong><small>{description}</small></div>
      {selected && <span className="theme-check"><Check size={13} /></span>}
      <Icon className="theme-choice-icon" size={16} />
    </button>
  );
}

function QuickLaunchPage({ onOpen, openingLink }) {
  const links = [
    { id: 'github', title: 'GitHub Project', subtitle: 'เว็บไซต์โปรเจกต์และดาวน์โหลดเวอร์ชันล่าสุด', url: 'github.com/GMPEE1/AppServ-Control-Center', icon: GitBranch, accent: 'github' },
    { id: 'localhost', title: 'Localhost', subtitle: 'เปิดหน้าเว็บไซต์บนเครื่องของคุณ', url: 'http://localhost/', icon: House, accent: 'local' },
    { id: 'phpmyadmin', title: 'phpMyAdmin', subtitle: 'จัดการฐานข้อมูล MySQL ผ่าน AppServ', url: 'localhost/phpMyAdmin/', icon: Database, accent: 'database' }
  ];
  return (
    <div className="page-content quicklaunch-page">
      <div className="page-heading-row">
        <div><div className="eyebrow">QUICK ACCESS</div><h1>Quick Launch</h1><p className="page-description">ทางลัดเปิดเว็บไซต์และเครื่องมือที่ใช้กับ AppServ</p></div>
      </div>
      <div className="quicklaunch-grid">
        {links.map(({ id, title, subtitle, url, icon: Icon, accent }) => (
          <section className={`quicklaunch-card quicklaunch-${accent}`} key={id}>
            <div className="quicklaunch-card-top"><div className="quicklaunch-icon"><Icon size={27} /></div><span className="quicklaunch-tag">QUICK LINK</span></div>
            <h2>{title}</h2><p>{subtitle}</p>
            <div className="quicklaunch-url"><Globe size={14} /><span>{url}</span></div>
            <button className="button button-primary quicklaunch-button" onClick={() => onOpen(id)} disabled={openingLink === id}>
              {openingLink === id ? <LoaderCircle className="spin" size={16} /> : <ExternalLink size={16} />}
              {openingLink === id ? 'กำลังเปิด...' : 'เปิดใช้งาน'}
            </button>
          </section>
        ))}
      </div>
      <div className="quicklaunch-note"><ShieldCheck size={17} /><span>ลิงก์จะเปิดด้วยเบราว์เซอร์เริ่มต้นของ Windows โดยไม่เปิดหน้าต่าง Browser ภายในโปรแกรม</span></div>
    </div>
  );
}

function SettingsPage({ settings, onChange, onSave, saving, onBrowsePath }) {
  const update = (key, value) => onChange((previous) => ({ ...previous, [key]: value }));
  return (
    <div className="page-content settings-page">
      <div className="page-heading-row">
        <div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p className="page-description">ปรับแต่งหน้าตาและการเชื่อมต่อ AppServ</p></div>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading"><div className="settings-section-icon"><Sun size={18} /></div><div><h2>Appearance</h2><p>เลือกธีมที่ต้องการใช้งาน</p></div></div>
        <div className="theme-grid">
          <ThemeChoice value="dark" selected={settings.theme === 'dark'} label="Dark Red" description="ดำสนิทตัดแดง" icon={Moon} onClick={(value) => update('theme', value)} />
          <ThemeChoice value="light" selected={settings.theme === 'light'} label="Light" description="โทนสว่างสะอาดตา" icon={Sun} onClick={(value) => update('theme', value)} />
          <ThemeChoice value="midnight" selected={settings.theme === 'midnight'} label="Midnight" description="น้ำเงินเข้มแบบลึก" icon={Eclipse} onClick={(value) => update('theme', value)} />
        </div>

        <div className="font-size-row">
          <div className="font-size-label"><Type size={17} /><div><strong>Font Size</strong><small>ปรับทุกข้อความทันที และกด Save Settings เพื่อบันทึก</small></div></div>
          <div className="font-size-slider"><input type="range" min="16" max="22" step="1" value={settings.fontSize} onChange={(event) => update('fontSize', Number(event.target.value))} /><span>{settings.fontSize}px</span></div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading"><div className="settings-section-icon"><SlidersHorizontal size={18} /></div><div><h2>Service Configuration</h2><p>กำหนดชื่อ Windows Service และตำแหน่ง Config</p></div></div>
        <div className="settings-form-grid">
          <label className="field"><span>Apache Service Name</span><input value={settings.apacheServiceName} onChange={(event) => update('apacheServiceName', event.target.value)} placeholder="Apache24" /></label>
          <label className="field"><span>MySQL Service Name</span><input value={settings.mysqlServiceName} onChange={(event) => update('mysqlServiceName', event.target.value)} placeholder="mysql8" /></label>
          <div className="field field-wide"><span>Apache httpd.conf Path</span><div className="file-picker-row"><div className="path-input"><FolderOpen size={16} /><input value={settings.apacheConfigPath} readOnly aria-label="Apache httpd.conf path" /></div><button className="button button-quiet browse-button" onClick={() => onBrowsePath('apache')}><Folder size={16} /> Browse</button></div></div>
          <div className="field field-wide"><span>MySQL my.ini Path</span><div className="file-picker-row"><div className="path-input"><FolderOpen size={16} /><input value={settings.mysqlConfigPath} readOnly aria-label="MySQL my.ini path" /></div><button className="button button-quiet browse-button" onClick={() => onBrowsePath('mysql')}><Folder size={16} /> Browse</button></div></div>
        </div>
      </section>

      <div className="settings-footer">
        <p>ค่าต่าง ๆ จะถูกบันทึกไว้ใน AppData ของ Windows</p>
        <button className="button button-primary save-settings" onClick={onSave} disabled={saving}>
          {saving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}
          {saving ? 'กำลังบันทึก...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [statuses, setStatuses] = useState({});
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [busyService, setBusyService] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [openingLink, setOpeningLink] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const busyRef = useRef(false);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 5200);
  }, []);

  const refreshStatuses = useCallback(async (manual = false) => {
    if (busyRef.current) return;
    if (manual) setRefreshing(true);
    try {
      const data = await window.appserv.getServiceStatuses();
      setStatuses(data || {});
    } catch (error) {
      if (manual) showToast('error', error.message || 'ตรวจสอบสถานะบริการไม่สำเร็จ');
    } finally {
      if (manual) setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    const introTimer = setTimeout(() => setIntroVisible(false), 1850);
    return () => clearTimeout(introTimer);
  }, []);

  useEffect(() => {
    let alive = true;
    async function initialize() {
      try {
        const [loadedSettings, isAdmin] = await Promise.all([
          window.appserv.getSettings(),
          window.appserv.getAdminStatus()
        ]);
        if (!alive) return;
        setSettings({ ...DEFAULT_SETTINGS, ...loadedSettings });
        setAdmin(isAdmin);
        const current = await window.appserv.getServiceStatuses();
        if (alive) setStatuses(current || {});
      } catch (error) {
        if (alive) showToast('error', error.message || 'เริ่มต้นโปรแกรมไม่สำเร็จ');
      } finally {
        if (alive) setReady(true);
      }
    }
    initialize();
    return () => { alive = false; };
  }, [showToast]);

  useEffect(() => {
    const timer = setInterval(() => refreshStatuses(false), 2000);
    return () => clearInterval(timer);
  }, [refreshStatuses]);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.style.setProperty('--font-size-base', `${settings.fontSize}px`);
  }, [settings.theme, settings.fontSize]);

  const handleAction = async (service, action) => {
    setBusyService(service);
    busyRef.current = true;
    try {
      const result = await window.appserv.controlService(service, action);
      showToast('success', result.message);
      await refreshStatuses(false);
    } catch (error) {
      showToast('error', error.message || 'ควบคุม Service ไม่สำเร็จ');
    } finally {
      busyRef.current = false;
      setBusyService(null);
      refreshStatuses(false);
    }
  };

  const handleSavePort = async (service, rawPort) => {
    const port = Number(rawPort);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      showToast('error', 'Port ต้องเป็นตัวเลขจำนวนเต็มระหว่าง 1–65535');
      return;
    }
    const otherPort = service === 'apache' ? settings.mysqlPort : settings.apachePort;
    if (port === otherPort) {
      showToast('error', `Port ${port} ถูกใช้งานโดยอีกบริการแล้ว`);
      return;
    }
    setBusyService(service);
    busyRef.current = true;
    try {
      const result = await window.appserv.savePort(service, port);
      setSettings((previous) => ({ ...previous, [`${service}Port`]: result.port }));
      showToast('success', result.message);
      await refreshStatuses(false);
    } catch (error) {
      showToast('error', error.message || 'บันทึก Port ไม่สำเร็จ');
    } finally {
      busyRef.current = false;
      setBusyService(null);
      refreshStatuses(false);
    }
  };

  const handleResetPort = async (service) => {
    const port = SERVICE_META[service].defaultPort;
    if (!window.confirm(`ต้องการ Reset ${SERVICE_META[service].title} Port กลับเป็น ${port} และแก้ไขไฟล์ Config จริงหรือไม่?`)) return;
    setBusyService(service);
    busyRef.current = true;
    try {
      const result = await window.appserv.resetPort(service);
      setSettings((previous) => ({ ...previous, [`${service}Port`]: result.port }));
      showToast('success', result.message);
    } catch (error) {
      showToast('error', error.message || 'Reset Port ไม่สำเร็จ');
    } finally {
      busyRef.current = false;
      setBusyService(null);
      refreshStatuses(false);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const saved = await window.appserv.saveSettings(settings);
      setSettings((previous) => ({ ...previous, ...saved }));
      showToast('success', 'บันทึก Settings เรียบร้อยแล้ว');
      setAdmin(await window.appserv.getAdminStatus());
    } catch (error) {
      showToast('error', error.message || 'บันทึก Settings ไม่สำเร็จ');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleBrowsePath = async (service) => {
    try {
      const selectedPath = await window.appserv.selectConfigFile(service);
      if (!selectedPath) return;
      const key = service === 'apache' ? 'apacheConfigPath' : 'mysqlConfigPath';
      setSettings((previous) => ({ ...previous, [key]: selectedPath }));
      showToast('success', 'เลือกไฟล์ Config แล้ว กรุณากด Save Settings');
    } catch (error) {
      showToast('error', error.message || 'เปิดหน้าต่างเลือกไฟล์ไม่สำเร็จ');
    }
  };

  const handleOpenQuickLink = async (linkId) => {
    setOpeningLink(linkId);
    try {
      await window.appserv.openQuickLink(linkId);
    } catch (error) {
      showToast('error', error.message || 'เปิดลิงก์ไม่สำเร็จ');
    } finally {
      setOpeningLink(null);
    }
  };

  const navigation = useMemo(() => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'quicklaunch', label: 'Quick Launch', icon: Globe },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ], []);

  return (
    <div className="app-shell app-enter">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><Gauge size={23} strokeWidth={2.1} /></div>
          <div className="brand-text"><strong>AppServ</strong><span>CONTROL CENTER</span><small>BY GMPEE1</small></div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="เมนูหลัก">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? 'nav-item-active' : ''}`} onClick={() => setPage(id)}>
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {page === id && <ChevronRight className="nav-chevron" size={15} />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className={`admin-indicator ${admin ? 'admin-ok' : 'admin-not-ok'}`}>
            {admin ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
            <span>{admin ? 'Administrator' : admin === false ? 'สิทธิ์ไม่เพียงพอ' : 'กำลังตรวจสอบสิทธิ์'}</span>
          </div>
          <div className="sidebar-version"><span>APP VERSION</span><strong>v1.2.0</strong></div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>AppServ Control Center</span><ChevronRight size={14} /><strong>{page === 'dashboard' ? 'Dashboard' : page === 'settings' ? 'Settings' : 'Quick Launch'}</strong></div>
          <div className="topbar-right"><span className="windows-tag">WINDOWS DESKTOP</span><div className="topbar-avatar">GM</div></div>
        </header>

        {!ready ? (
          <div className="loading-screen"><LoaderCircle className="spin" size={28} /><span>กำลังโหลด AppServ Control Center...</span></div>
        ) : (
          page === 'dashboard'
            ? <Dashboard settings={settings} statuses={statuses} busyService={busyService} refreshing={refreshing} onRefresh={() => refreshStatuses(true)} onAction={handleAction} onSavePort={handleSavePort} onResetPort={handleResetPort} />
            : page === 'settings'
              ? <SettingsPage settings={settings} onChange={setSettings} onSave={handleSaveSettings} saving={savingSettings} onBrowsePath={handleBrowsePath} />
              : <QuickLaunchPage onOpen={handleOpenQuickLink} openingLink={openingLink} />
        )}

        <footer className="app-footer"><span>AppServ Control Center <b>·</b> Developed by <strong>GMPEE1</strong></span><span>Made for Windows 10 / 11</span></footer>
      </main>
      {!admin && admin !== null && <div className="permission-banner"><ShieldAlert size={16} /><span>โปรแกรมต้องใช้สิทธิ์ Administrator เพื่อ Start/Stop Services และแก้ไขไฟล์ Config</span></div>}
      <Toast toast={toast} onClose={() => setToast(null)} />
      {introVisible && (
        <div className="startup-overlay" aria-label="กำลังเปิด AppServ Control Center">
          <div className="startup-glow" />
          <div className="startup-content">
            <div className="startup-logo"><Gauge size={36} strokeWidth={1.8} /></div>
            <div className="startup-title">AppServ <span>Control Center</span></div>
            <div className="startup-subtitle">WINDOWS SERVICE MANAGEMENT</div>
            <div className="startup-progress"><span /></div>
            <div className="startup-credit">DESIGNED &amp; DEVELOPED BY <strong>GMPEE1</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}
