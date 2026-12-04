// Turns a mirrored copy of the SSX staging Storybook into the SSB UG Storybook:
//  1. a "System: SSX / SSB UG" toolbar item beside Brand / Theme / Pointer, and the Storybook opens on
//     Brand SSB · Theme Dark · System SSB UG;
//  2. ug/ug.css + ug/fonts.css (this package's dist) and a small script in iframe.html that, when System = SSB UG and
//     Brand = SSB, loads them and sets data-system="ug" on <html>; otherwise removes them, so SSX is exactly staging.
// usage: node storybook/add-ug.mjs <mirrored build dir> <this repo dir>
// (mirror first with storybook/mirror-staging.mjs https://ssx-ui-staging.vercel.app <dir>)
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
const [, , dir, repo] = process.argv;

// 1. toolbar + defaults
const iframeJs = readdirSync(dir + '/assets').find((f) => /^iframe-.*\.js$/.test(f) && readFileSync(`${dir}/assets/${f}`, 'utf8').includes('initialGlobals:{brand:"sst"'));
let js = readFileSync(`${dir}/assets/${iframeJs}`, 'utf8');
const A = 'dynamicTitle:!0}}},initialGlobals:{brand:"sst",theme:"light",pointer:"auto"}';
if (js.split(A).length !== 2) throw new Error('toolbar anchor not found exactly once in ' + iframeJs);
js = js.replace(A, 'dynamicTitle:!0}},system:{description:"Design system: SSX (as staging) or SSB UG (needs Brand SSB; Theme picks UG Dark or UG Light)",toolbar:{title:"System",icon:"contrast",items:[{value:"ssx",title:"SSX"},{value:"ug",title:"SSB UG"}],dynamicTitle:!0}}},initialGlobals:{brand:"ssb",theme:"dark",pointer:"auto",system:"ug"}');
writeFileSync(`${dir}/assets/${iframeJs}`, js);

// 2. the package's CSS and the switch
mkdirSync(dir + '/ug', { recursive: true });
copyFileSync(repo + '/dist/ug.css', dir + '/ug/ug.css');
copyFileSync(repo + '/dist/fonts.css', dir + '/ug/fonts.css');
const script = `<script>
/* SSB UG: System = SSB UG with Brand SSB turns UG on (Theme picks UG Dark / UG Light); anything else is SSX as staging. */
(function () {
  function link(id, href) { if (document.getElementById(id)) return; var l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  function drop(id) { var e = document.getElementById(id); if (e) e.remove(); }
  function apply(g) {
    if (!g) return;
    var on = g.system === 'ug' && g.brand === 'ssb';
    if (on) { link('ssb-ug-fonts', './ug/fonts.css'); link('ssb-ug-css', './ug/ug.css'); document.documentElement.setAttribute('data-system', 'ug'); }
    else { document.documentElement.removeAttribute('data-system'); drop('ssb-ug-css'); drop('ssb-ug-fonts'); }
  }
  function hook() {
    var ch = window.__STORYBOOK_ADDONS_CHANNEL__;
    if (!ch) return setTimeout(hook, 30);
    ch.on('setGlobals', function (e) { apply(e && e.globals); });
    ch.on('globalsUpdated', function (e) { apply(e && e.globals); });
  }
  hook();
})();
</script>`;
let html = readFileSync(dir + '/iframe.html', 'utf8');
if (html.includes('ssb-ug-css')) throw new Error('already patched');
html = html.replace('</head>', script + '\n</head>');
writeFileSync(dir + '/iframe.html', html);
let manager = readFileSync(dir + '/index.html', 'utf8');
manager = manager.replace(/<title>[^<]*<\/title>/, '<title>SSB UG · design system</title>');
writeFileSync(dir + '/index.html', manager);
console.log('patched', iframeJs, '+ iframe.html + index.html + ug/ (ug.css, fonts.css)');
