#!/usr/bin/env node
// Tizen 확장만 test-resources/test-extensions 에 심볼릭 링크로 격리합니다.
// 다른 확장(Claude Code, Continue 등)이 로드되지 않도록 합니다.

const fs = require('fs');
const path = require('path');
const os = require('os');

const testExtDir = path.resolve(__dirname, '..', 'test-resources', 'test-extensions');
fs.mkdirSync(testExtDir, { recursive: true });

const vscodeExtDir = path.join(os.homedir(), '.vscode', 'extensions');
const tizenExts = fs.readdirSync(vscodeExtDir).filter(e => e.startsWith('tizen.'));

if (tizenExts.length === 0) {
  console.error('ERROR: ~/.vscode/extensions 에서 Tizen 확장을 찾을 수 없습니다.');
  process.exit(1);
}

for (const ext of tizenExts) {
  const src = path.join(vscodeExtDir, ext);
  const dst = path.join(testExtDir, ext);

  if (fs.existsSync(dst)) {
    const stat = fs.lstatSync(dst);
    if (stat.isSymbolicLink() && fs.readlinkSync(dst) === src) {
      console.log('OK (already linked):', ext);
      continue;
    }
    fs.rmSync(dst, { recursive: true, force: true });
  }

  fs.symlinkSync(src, dst, 'dir');
  console.log('Linked:', ext, '->', src);
}

console.log('test-extensions 준비 완료:', testExtDir);
