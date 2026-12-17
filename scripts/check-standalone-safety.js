#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const standaloneRoot = path.resolve('.next', 'standalone');

if (!fs.existsSync(standaloneRoot)) {
  console.error('Standalone safety check failed: .next/standalone is missing.');
  process.exit(1);
}

const forbiddenRootNames = new Set([
  '.git',
  '.tmp',
  'data',
  'logs',
  'output',
]);

const forbiddenFileNames = new Set([
  'CLAUDE.md',
  'mcp_config.json',
]);

const violations = [];

for (const entry of fs.readdirSync(standaloneRoot, { withFileTypes: true })) {
  const name = entry.name;
  if (forbiddenRootNames.has(name) || /^author-/i.test(name)) {
    violations.push(name);
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    const relative = path.relative(standaloneRoot, fullPath).replace(/\\/g, '/');
    const lowerName = entry.name.toLowerCase();
    if (
      forbiddenFileNames.has(entry.name) ||
      lowerName.startsWith('.env') ||
      lowerName.endsWith('.log') ||
      lowerName.endsWith('.key') ||
      lowerName.endsWith('.pem') ||
      // 带 .private. 的本地非公开文件，出现在任何位置都算泄漏
      lowerName.includes('.private.')
    ) {
      violations.push(relative);
    }
  }
}

walk(standaloneRoot);

if (violations.length > 0) {
  console.error('Standalone safety check failed. Non-public files or directories were traced into the build:');
  for (const violation of violations.slice(0, 100)) {
    console.error(`- ${violation}`);
  }
  if (violations.length > 100) {
    console.error(`- ... and ${violations.length - 100} more`);
  }
  process.exit(1);
}

console.log('Standalone safety check passed.');

// output: "standalone" 的 server.js 不会自动带上静态资源；在安全检查通过后
// 将本地启动所需的 public 与 .next/static 复制进独立运行目录。
const staticSource = path.resolve('.next', 'static');
const publicSource = path.resolve('public');
if (!fs.existsSync(staticSource) || !fs.existsSync(publicSource)) {
  console.error('Standalone preparation failed: build static assets or public directory is missing.');
  process.exit(1);
}
fs.cpSync(staticSource, path.join(standaloneRoot, '.next', 'static'), { recursive: true, force: true });
fs.cpSync(publicSource, path.join(standaloneRoot, 'public'), { recursive: true, force: true });
console.log('Standalone runtime assets prepared.');
