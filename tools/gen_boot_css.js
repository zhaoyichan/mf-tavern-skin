/* 生成 boot.css —— 首帧骨架。
   数据源与 index.js 保持逐字一致：
   · MF_SKIN_BOOT（模块 1 里的骨架数组）
   · ICO（顶栏 IIFE 里的 9 个图标 path）
   改完 index.js 里这两处后跑一次：node gen_boot_css.js <目标路径> */
const fs = require('fs');

const BOOT = [
    ':root{--mf-bg:#fdf9f3;--mf-paper:#fffdf9;--mf-ink:#3b302b;--mf-ink2:#938379;--mf-ink3:#b3a69a;',
    '--mf-line:#ece0d5;--mf-line2:#ddcfbe;--mf-accent:#a83232;--mf-accent-deep:#8a2626;--mf-accent-bg:#faf0ec;',
    '--mf-mark:#c06b62;--mf-paper2:#f7f1e8;--mf-ok:#7d8a6f;--mf-hl:rgba(168,50,50,.26);',
    '--mf-hl-cur:rgba(168,50,50,.52);--mf-danger:#a83232}',
    ':root{--SmartThemeBodyColor:var(--mf-ink)!important;--SmartThemeEmColor:var(--mf-ink2)!important;',
    '--SmartThemeQuoteColor:var(--mf-accent-deep)!important;--SmartThemeUnderlineColor:var(--mf-mark)!important;',
    '--SmartThemeBlurTintColor:var(--mf-bg)!important;--SmartThemeChatTintColor:var(--mf-bg)!important;',
    '--SmartThemeBorderColor:var(--mf-line2)!important;--SmartThemeShadowColor:transparent!important;',
    '--SmartThemeUserMesBlurTintColor:transparent!important;--SmartThemeBotMesBlurTintColor:transparent!important;',
    '--SmartThemeFastUIBGColor:var(--mf-paper)!important;--SmartThemeBlurStrength:0px!important;',
    '--shadowWidth:0!important;--fontScale:1.13!important;',
    '--mainFontFamily:"Noto Sans SC","Source Han Sans SC","Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif!important}',
    'body{background-color:var(--mf-bg)!important;color:var(--mf-ink)!important;background-image:none!important}',
    '#bg1{display:none!important}',
    '#sheld{max-width:none!important;width:100%!important}',
    '#chat{max-width:none!important}',
    '#form_sheld{max-width:none!important}',
    '.mes_text{font-family:inherit!important}',
    '#top-bar{background-color:rgba(253,249,243,.92)!important;box-shadow:none!important;border-bottom:1px solid var(--mf-line)!important}'
].join('');

const ICO = {
    'ai-config-button': '<path d="M4 7h5.2M14.8 7H20"/><circle cx="12" cy="7" r="1.9"/>' +
        '<path d="M4 12h9.2M18.8 12H20"/><circle cx="16" cy="12" r="1.9"/>' +
        '<path d="M4 17h3.2M12.8 17H20"/><circle cx="10" cy="17" r="1.9"/>',
    'sys-settings-button': '<path d="M9.5 3v4.2M14.5 3v4.2"/>' +
        '<path d="M6.8 7.2h10.4v3.3a5.2 5.2 0 0 1-10.4 0z"/><path d="M12 15.7V21"/>',
    'advanced-formatting-button': '<path d="M5.5 19.5 12 4.5l6.5 15"/><path d="M8.4 13.6h7.2"/>',
    'WI-SP-button': '<path d="M12 6.4C10 4.8 7.6 4.4 5 4.4v13.2c2.6 0 5 .4 7 2 2-1.6 4.4-2 7-2V4.4c-2.6 0-5 .4-7 2z"/>' +
        '<path d="M12 6.4v13.2"/>',
    'user-settings-button': '<path d="M12 11.8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>' +
        '<path d="M5.6 19.8c.6-3.2 3.2-5 6.4-5s5.8 1.8 6.4 5"/>',
    'backgrounds-button': '<rect x="3.4" y="5" width="17.2" height="14" rx="2.4"/>' +
        '<circle cx="8.4" cy="9.4" r="1.3"/><path d="M4 17.4l4.6-4.8 3.2 3.3 3.1-3.6 5.1 5.1"/>',
    'extensions-settings-button': '<path d="M12 3.4 19.2 7.5v9L12 20.6 4.8 16.5v-9z"/>' +
        '<path d="M4.8 7.5 12 11.6l7.2-4.1M12 11.6v9"/>',
    'persona-management-button': '<circle cx="12" cy="12" r="8.6"/>' +
        '<path d="M8.6 14.2c.85 1.25 2 1.9 3.4 1.9s2.55-.65 3.4-1.9"/>' +
        '<circle cx="9.2" cy="9.6" r=".95" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.8" cy="9.6" r=".95" fill="currentColor" stroke="none"/>',
    'rightNavHolder': '<rect x="3" y="5.4" width="18" height="13.2" rx="2.6"/>' +
        '<circle cx="8.5" cy="10.8" r="2"/>' +
        '<path d="M5.4 16.4c.6-1.6 1.75-2.45 3.1-2.45s2.5.85 3.1 2.45"/>' +
        '<path d="M13.8 9.8h4.2M13.8 13h3.2"/>'
};

function maskUrl(paths) {
    const s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.85' stroke-linecap='round' stroke-linejoin='round'>" + paths + '</svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
}

const B = 'body:not(.mf-tb-ready) ';
const out = [];

out.push('/* boot.css —— 首帧骨架 · 自动生成，别手改（改 index.js 后跑 tools/gen_boot_css.js）');
out.push('');
out.push('   谁加载它：data/_css/user.css 里那一行 @import。');
out.push('   user.css 是 <head> 最后一个静态样式表，第一帧就生效 ——');
out.push('   比酒馆解析 9MB settings 早，比任何扩展脚本早。');
out.push('');
out.push('   什么时候退役：顶栏模块 apply() 给 body 加上 .mf-tb-ready，');
out.push('   下面所有 body:not(.mf-tb-ready) 规则瞬间失效，');
out.push('   由 skin.css 第 11 节 + 真 SVG 接手 —— 逐条无缝，不会闪。');
out.push('');
out.push('   卸载插件后 @import 404，浏览器直接忽略，不留任何残留样式。*/');
out.push('');

out.push('/* ═══ 1. 配色与基础布局（与 skin.css 第 111 行 :root 逐字一致） ═══ */');
BOOT.split('}').forEach(function (chunk) {
    if (!chunk.trim()) return;
    const i = chunk.indexOf('{');
    if (i < 0) return;
    const head = chunk.slice(0, i + 1);
    const body = chunk.slice(i + 1);
    out.push(head);
    body.split(';').forEach(function (d) { if (d.trim()) out.push('  ' + d.trim() + ';'); });
    out.push('}');
});

out.push('');
out.push('/* ═══ 2. 首屏工具栏预置：胶囊外观 + 9 颗线条图标 ═══ */');
out.push('/* 为什么用 body:not(.mf-tb-ready) 而不是 mf-tb-js：');
out.push('   mf-tb-js 会被 decorate() 提前合上，导致预置提前失效；ready 由 apply() 最后一步加。 */');
out.push(B + '{--topBarBlockSize:0px!important}');
out.push(B + '#top-bar{background:transparent!important;border-bottom:0!important;box-shadow:none!important;pointer-events:none!important}');
out.push(B + '#top-settings-holder{position:fixed!important;top:8px!important;left:10px!important;right:auto!important;z-index:4000;width:max-content!important;height:auto!important;min-height:0!important;margin:0!important;padding:2px!important;box-sizing:border-box!important;display:flex!important;justify-content:flex-start!important;align-items:center!important;gap:2px;border-radius:13px;border:1px solid rgba(186,170,141,.78)!important;background:linear-gradient(105deg,rgba(255,255,255,.58) 0%,rgba(255,255,255,.14) 26%,rgba(255,255,255,0) 46%),linear-gradient(180deg,rgba(255,254,250,.985) 0%,rgba(250,244,232,.975) 52%,rgba(242,234,216,.965) 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,1),inset 0 -1px 0 rgba(150,136,110,.20),0 1px 1px rgba(90,78,58,.09),0 6px 14px -8px rgba(90,78,58,.28),0 16px 30px -22px rgba(69,65,58,.55)!important}');
out.push(B + '#top-settings-holder>.drawer{width:auto!important;flex:0 0 auto!important}');
out.push(B + '#top-settings-holder .drawer-icon{width:34px!important;height:34px!important;padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;border-radius:9px!important;color:var(--mf-ink)!important;opacity:.70!important}');
Object.keys(ICO).forEach(function (k) {
    const u = maskUrl(ICO[k]);
    out.push(B + '#' + k + ' .drawer-icon:not(.mf-ic)::before{content:""!important;background:currentColor!important;' +
        '-webkit-mask-image:' + u + '!important;mask-image:' + u + '!important;' +
        '-webkit-mask-position:center!important;mask-position:center!important;' +
        '-webkit-mask-size:21px 21px!important;mask-size:21px 21px!important;' +
        '-webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important}');
});

const css = out.join('\n') + '\n';

/* 参数：node gen_boot_css.js [--check] [目标路径]
   --check 只比对不写盘，退出码 1 = 磁盘上的 boot.css 已过期 */
const args = process.argv.slice(2);
const checkOnly = args.indexOf('--check') > -1;
const target = args.filter(function (a) { return a.indexOf('--') !== 0; })[0] || 'boot.css';

if (checkOnly) {
    let old = '';
    try { old = fs.readFileSync(target, 'utf8'); } catch (e) { }
    if (old !== css) {
        console.error('✗ ' + target + ' 与 index.js 不同步 —— 跑 node tools/gen_boot_css.js ' + target);
        process.exit(1);
    }
    console.log('✓ ' + target + ' 与 index.js 的首屏骨架逐字一致（' + Buffer.byteLength(css) + ' 字节）');
    process.exit(0);
}

fs.writeFileSync(target, css, 'utf8');
console.log('已生成 ' + target + ' — ' + Buffer.byteLength(css) + ' 字节');
