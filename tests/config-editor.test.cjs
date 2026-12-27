const test = require('node:test');
const assert = require('node:assert/strict');
const { updateApacheConfig, updateMysqlConfig, readApacheConfiguredPort, readMysqlConfiguredPort } = require('../electron/config-editor.cjs');

test('Apache changes only matching Listen ports and localhost ServerName', () => {
  const input = [
    '# Listen 80',
    'Listen 80',
    'Listen [::]:80',
    'Listen 443',
    'ServerName localhost:80 # local test',
    'ServerName example.test:80'
  ].join('\r\n');
  const output = updateApacheConfig(input, 80, 8080);
  assert.match(output, /Listen 8080/);
  assert.match(output, /Listen \[::\]:8080/);
  assert.match(output, /Listen 443/);
  assert.match(output, /ServerName localhost:8080 # local test/);
  assert.match(output, /ServerName example\.test:80/);
  assert.match(output, /\r\n/);
});

test('Apache preserves UTF-8 BOM and refuses to guess when Listen does not match', () => {
  const input = '\uFEFFListen 80\nServerName localhost';
  const output = updateApacheConfig(input, 80, 8888);
  assert.equal(output.charCodeAt(0), 0xFEFF);
  assert.match(output, /Listen 8888/);
  assert.throws(() => updateApacheConfig('Listen 8081\n', 80, 8080), /ไม่พบ Listen/);
});

test('MySQL edits port only inside mysqld section', () => {
  const input = [
    '[client]',
    'port=3306',
    '[mysqld]',
    'user=mysql',
    'port = 3306  # server port',
    '[mysql]',
    'port=3306'
  ].join('\n');
  const output = updateMysqlConfig(input, 3307);
  assert.equal(output, [
    '[client]',
    'port=3306',
    '[mysqld]',
    'user=mysql',
    'port = 3307  # server port',
    '[mysql]',
    'port=3306'
  ].join('\n'));
});

test('MySQL refuses missing or ambiguous mysqld port directives', () => {
  assert.throws(() => updateMysqlConfig('[mysqld]\nuser=mysql\n', 3307), /ไม่พบค่า port/);
  assert.throws(() => updateMysqlConfig('[mysqld]\nport=3306\nport=3307\n', 3308), /มากกว่าหนึ่งรายการ/);
});


test('Configured-port readers identify current Apache and MySQL ports without guessing ambiguous Apache listeners', () => {
  assert.equal(readApacheConfiguredPort('# Listen 80\nListen 8088\n', 80), 8088);
  assert.equal(readApacheConfiguredPort('Listen 80\nListen 443\n', 8080), null);
  assert.equal(readMysqlConfiguredPort('[client]\nport=3306\n[mysqld]\nport=3310\n',), 3310);
});
