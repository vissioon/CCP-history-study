import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

function readText(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

const eventFiles = [
  'src/data/events/period1.ts',
  'src/data/events/period2.ts',
  'src/data/events/period3.ts',
  'src/data/events/period4.ts',
  'src/data/events/connectors1.ts',
  'src/data/events/connectors234.ts',
];

const eventIds = new Set();
const figureIds = new Set();
const errors = [];

const figuresSrc = readText('src/data/figures.ts');
for (const m of figuresSrc.matchAll(/^\s{4}id:\s*'([^']+)'/gm)) {
  figureIds.add(m[1]);
}

const referencedFigureIds = new Set();
const referencedEventIds = new Set();
const referencedImages = new Set();

for (const file of eventFiles) {
  const src = readText(file);
  for (const m of src.matchAll(/^\s{4}id:\s*'([^']+)'/gm)) {
    eventIds.add(m[1]);
  }
  for (const m of src.matchAll(/figureId:\s*'([^']+)'/g)) {
    referencedFigureIds.add(m[1]);
  }
  for (const m of src.matchAll(/image:\s*'([^']+)'/g)) {
    referencedImages.add(m[1]);
  }
}

for (const m of figuresSrc.matchAll(/eventId:\s*'([^']+)'/g)) {
  referencedEventIds.add(m[1]);
}
for (const m of figuresSrc.matchAll(/portrait:\s*'([^']+)'/g)) {
  referencedImages.add(m[1]);
}

for (const fid of referencedFigureIds) {
  if (!figureIds.has(fid)) {
    errors.push(`事件引用了不存在的人物 ID: ${fid}`);
  }
}

for (const eid of referencedEventIds) {
  if (!eventIds.has(eid)) {
    errors.push(`人物生平引用了不存在的事件 ID: ${eid}`);
  }
}

let totalBytes = 0;
for (const imgPath of referencedImages) {
  const fullPath = path.join(publicDir, imgPath.replace(/^\/+/, ''));
  if (!fs.existsSync(fullPath)) {
    errors.push(`缺失本地配图文件: ${imgPath}`);
  } else {
    const stat = fs.statSync(fullPath);
    if (stat.size < 4000) {
      errors.push(`本地配图文件过小或已损坏 (${stat.size} bytes): ${imgPath}`);
    }
    totalBytes += stat.size;
  }
}

console.log(`校验完成：事件 ${eventIds.size} 个，人物 ${figureIds.size} 位，本地配图 ${referencedImages.size} 张（总计 ${(totalBytes / 1024 / 1024).toFixed(2)} MB）`);

if (errors.length > 0) {
  console.error('\n发现以下问题：');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('✅ 所有双向关联引用与本地图片资源均验证通过！');
