const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const htmlPath = path.join(repoRoot, 'yuyu.html');
const chunksDir = path.join(repoRoot, 'quiz', 'yuyu', 'questions');

if (!fs.existsSync(htmlPath)) {
  throw new Error('yuyu.html が見つかりません');
}

const html = fs.readFileSync(htmlPath, 'utf8');
const poolPattern = /const QUESTION_POOL=(\[[\s\S]*?\]);/;
const match = html.match(poolPattern);

if (!match) {
  throw new Error('yuyu.html 内の QUESTION_POOL を検出できません');
}

let currentPool;
try {
  currentPool = JSON.parse(match[1]);
} catch (error) {
  throw new Error(`既存 QUESTION_POOL の解析に失敗しました: ${error.message}`);
}

if (!fs.existsSync(chunksDir)) {
  console.log(`追加問題なし。現在 ${currentPool.length} 問です。`);
  process.exit(0);
}

const chunkFiles = fs.readdirSync(chunksDir)
  .filter((name) => name.endsWith('.json'))
  .sort();

const seen = new Set(currentPool.map((item) => item.q));
const merged = [...currentPool];
let added = 0;

for (const file of chunkFiles) {
  const fullPath = path.join(chunksDir, file);
  const chunk = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

  if (!Array.isArray(chunk)) {
    throw new Error(`${file} は配列形式である必要があります`);
  }

  for (const item of chunk) {
    if (!item || typeof item.q !== 'string' || typeof item.a !== 'string' || !Array.isArray(item.c) || item.c.length !== 3) {
      throw new Error(`${file} に不正な問題データがあります`);
    }
    if (seen.has(item.q)) continue;
    seen.add(item.q);
    merged.push(item);
    added += 1;
  }
}

if (added === 0) {
  console.log(`新規追加なし。現在 ${currentPool.length} 問です。`);
  process.exit(0);
}

const replacement = `const QUESTION_POOL=${JSON.stringify(merged)};`;
const updatedHtml = html.replace(poolPattern, replacement);
fs.writeFileSync(htmlPath, updatedHtml, 'utf8');
console.log(`${added} 問追加しました。合計 ${merged.length} 問です。`);
