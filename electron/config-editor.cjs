function lineEndingOf(text) {
  return text.includes('\r\n') ? '\r\n' : '\n';
}

function getPortFromListenToken(token) {
  if (/^\d+$/.test(token)) return Number(token);
  const colon = token.lastIndexOf(':');
  if (colon >= 0 && /^\d+$/.test(token.slice(colon + 1))) return Number(token.slice(colon + 1));
  return null;
}

function replacePortInListenToken(token, port) {
  if (/^\d+$/.test(token)) return String(port);
  const colon = token.lastIndexOf(':');
  if (colon >= 0 && /^\d+$/.test(token.slice(colon + 1))) return `${token.slice(0, colon + 1)}${port}`;
  throw new Error(`ไม่สามารถอ่าน Port จาก Listen: ${token}`);
}


function readApacheConfiguredPort(original, preferredPort) {
  const body = original.charCodeAt(0) === 0xFEFF ? original.slice(1) : original;
  const ports = [];
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*#/.test(line)) continue;
    const match = line.match(/^\s*Listen\s+(\S+)/i);
    if (!match) continue;
    const port = getPortFromListenToken(match[1]);
    if (Number.isInteger(port) && port >= 1 && port <= 65535) ports.push(port);
  }
  if (ports.includes(preferredPort)) return preferredPort;
  const unique = [...new Set(ports)];
  return unique.length === 1 ? unique[0] : null;
}

function readMysqlConfiguredPort(original) {
  const body = original.charCodeAt(0) === 0xFEFF ? original.slice(1) : original;
  let section = '';
  const ports = [];
  for (const line of body.split(/\r?\n/)) {
    const sectionMatch = line.match(/^\s*\[([^\]]+)\]\s*(?:[;#].*)?$/);
    if (sectionMatch) section = sectionMatch[1].trim().toLowerCase();
    if (section !== 'mysqld' || /^\s*[;#]/.test(line)) continue;
    const match = line.match(/^\s*port\s*=\s*(\d+)\s*(?:[;#].*)?$/i);
    if (match) {
      const port = Number(match[1]);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) ports.push(port);
    }
  }
  return ports.length === 1 ? ports[0] : null;
}

function updateApacheConfig(original, oldPort, newPort) {
  const hasBom = original.charCodeAt(0) === 0xFEFF;
  const body = hasBom ? original.slice(1) : original;
  const eol = lineEndingOf(body);
  const lines = body.split(/\r?\n/);
  let listenMatches = 0;

  const updated = lines.map((line) => {
    if (/^\s*#/.test(line)) return line;
    const listen = line.match(/^(\s*Listen\s+)(\S+)(.*)$/i);
    if (listen) {
      const configuredPort = getPortFromListenToken(listen[2]);
      if (configuredPort === oldPort) {
        listenMatches += 1;
        return `${listen[1]}${replacePortInListenToken(listen[2], newPort)}${listen[3]}`;
      }
    }
    const serverName = line.match(/^(\s*ServerName\s+localhost)(?::\d+)?(\s*(?:#.*)?)$/i);
    if (serverName) return `${serverName[1]}:${newPort}${serverName[2]}`;
    return line;
  });

  if (listenMatches === 0) {
    throw new Error(`ไม่พบ Listen ที่ใช้ Port ${oldPort} ใน httpd.conf จึงหยุดเพื่อป้องกันการแก้ไขผิดตำแหน่ง`);
  }
  return (hasBom ? '\uFEFF' : '') + updated.join(eol);
}

function updateMysqlConfig(original, newPort) {
  const hasBom = original.charCodeAt(0) === 0xFEFF;
  const body = hasBom ? original.slice(1) : original;
  const eol = lineEndingOf(body);
  const lines = body.split(/\r?\n/);
  let section = '';
  let matches = 0;
  const updated = lines.map((line) => {
    const sectionMatch = line.match(/^\s*\[([^\]]+)\]\s*(?:[;#].*)?$/);
    if (sectionMatch) section = sectionMatch[1].trim().toLowerCase();
    if (section !== 'mysqld' || /^\s*[;#]/.test(line)) return line;

    const portLine = line.match(/^(\s*port\s*=\s*)(\d+)(\s*(?:[;#].*)?)$/i);
    if (portLine) {
      matches += 1;
      return `${portLine[1]}${newPort}${portLine[3]}`;
    }
    return line;
  });

  if (matches === 0) throw new Error('ไม่พบค่า port= ในส่วน [mysqld] ของ my.ini จึงไม่แก้ไขไฟล์');
  if (matches > 1) throw new Error('พบค่า port= มากกว่าหนึ่งรายการในส่วน [mysqld] กรุณาตรวจสอบไฟล์ my.ini ด้วยตนเองก่อน');
  return (hasBom ? '\uFEFF' : '') + updated.join(eol);
}

module.exports = { updateApacheConfig, updateMysqlConfig, readApacheConfiguredPort, readMysqlConfiguredPort };
