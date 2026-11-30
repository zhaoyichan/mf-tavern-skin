#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   tools/check_boot_sync.js
   检查 index.js 里的「首屏骨架」MF_SKIN_BOOT 与 skin.css 的 :root 变量
   是否一致 —— 两者不一致的话，冷启动第一帧和完整皮肤的配色会不一样
   （首帧偏一下再跳），主人一眼就能看出来。

   用法：node tools/check_boot_sync.js
   退出码：0 = 一致；1 = 不一致（会列出差异项）
   ═══════════════════════════════════════════════════════════════════ */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const indexJs = fs.readFileSync(path.join(root, 'index.js'), 'utf8');
const skinCss = fs.readFileSync(path.join(root, 'skin.css'), 'utf8');

/* ── 从 index.js 里抠出 MF_SKIN_BOOT 的字符串数组 ──
   ★ 不能用 split(',') —— CSS 值里带逗号（rgba(179, 164, 136, .34)）会被切碎。
     按单引号边界切才安全。 */
const m = indexJs.match(/var MF_SKIN_BOOT\s*=\s*\[([\s\S]*?)\]\.join\(''\)/);
if (!m) {
    console.error('✗ 在 index.js 里找不到 MF_SKIN_BOOT');
    process.exit(1);
}
const boot = (m[1].match(/'[^']*'/g) || [])
    .map(x => x.slice(1, -1))
    .join('');

/* ── 值归一化：去掉所有空白，rgba(179, 164, 136, .34) 与 rgba(179,164,136,.34) 视为相同 ── */
function norm(v) {
    return String(v).replace(/\/\*.*?\*\//g, '').replace(/\s+/g, '').trim();
}

/* ── 从 skin.css 里抽出**日间基准**的 --mf-* 变量 ──
   ★ 不能扫全文取「最后一个」：skin.css 后面还有暗色主题 / NAI 模块的
     变量块（--mf-bg:#1c1a17 之类），取最后一个会把日间基准带成暗色，
     于是不管骨架对不对都报不一致。
   ★ 口径改成「第一个含 --mf-* 的 :root 块」= 第 111 行那一段，即日间默认值。 */
const cssVars = {};
/* 只看文件开头这一段（日间 :root 在 108 / 138 行，再往后是组件作用域
   和暗色主题，混进来就会把基准带偏） */
const headCss = skinCss.split('\n').slice(0, 220).join('\n');
const blocks = headCss.match(/:root\s*\{[^}]*\}/g) || [];
for (const b of blocks) {
    const r = /(--mf-[a-z0-9-]+)\s*:\s*([^;}]+)/gi;
    let m2;
    while ((m2 = r.exec(b)) !== null) cssVars[m2[1]] = m2[2].trim();
}

/* ── 从骨架里抽出 --mf-* 变量 ── */
const bootVars = {};
const re2 = /(--mf-[a-z0-9-]+)\s*:\s*([^;}]+)/gi;
let bm;
while ((bm = re2.exec(boot)) !== null) bootVars[bm[1]] = bm[2].trim();

/* ── 对比：只查骨架里**有**的那几个 ──
   骨架是子集（1.5KB），skin.css 后来加的 --mf-gold / --mf-brown 这些
   调色板变量不需要进骨架；缺它们只是首帧少几个色阶，不会跳变。
   真正会导致跳变的是「同名不同值」。 */
const keys = Object.keys(bootVars).sort();
const diffs = [];
const extra = [];

for (const k of keys) {
    const a = cssVars[k];
    const b = bootVars[k];
    /* 骨架里多出来的变量（skin.css 已经不用的历史遗留）只提示，不算错：
       它不会让首帧和完整皮肤撞色，最多是多几个没人读的变量 */
    if (a === undefined) { extra.push(k); continue; }
    /* 同一条规则：归一化后仍不同 = 首帧会跳一下 → 这才是错误 */
    if (norm(a) !== norm(b)) diffs.push(`  ${k}: skin.css=${a}  骨架=${b}`);
}
if (extra.length) console.log(`提示：骨架里多出 ${extra.length} 个 skin.css 未定义的变量（无害）：${extra.join(' ')}`);

console.log(`骨架大小：${boot.length} 字符`);
console.log(`--mf-* 变量：skin.css ${Object.keys(cssVars).length} 个 / 骨架 ${Object.keys(bootVars).length} 个`);

if (diffs.length) {
    console.log('\n✗ 骨架与 skin.css 不一致（会导致首屏配色跳变）：');
    diffs.forEach(d => console.log(d));
    console.log('\n修法：把 skin.css 里对应的值同步到 index.js 的 MF_SKIN_BOOT 数组里。');
    process.exit(1);
}
console.log('\n✓ 骨架与 skin.css 的 --mf-* 变量完全一致。');
