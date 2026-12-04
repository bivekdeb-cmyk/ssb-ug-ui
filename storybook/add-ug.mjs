// Turns a mirrored copy of the SSX staging Storybook into the SSB UG Storybook:
//  1. SSB UG becomes a third choice in the Brand menu (SST / SSB / SSB UG), and the Storybook opens on SSB UG · Dark.
//     Every story still receives brand "ssb" (stories, logos and lookups expect sst or ssb): one translator, where
//     Storybook builds each story's settings, turns Brand "SSB UG" into brand "ssb" + system "ug".
//  2. ug/ug.css + ug/fonts.css (this package's dist) and a small script in iframe.html that, while Brand = SSB UG,
//     loads them and sets data-system="ug" on <html> (Theme picks UG Dark or UG Light); otherwise removes them, so
//     SST and SSB are exactly staging.
// usage: node storybook/add-ug.mjs <mirrored build dir> <this repo dir>
// (mirror first with storybook/mirror-staging.mjs https://ssx-ui-staging.vercel.app <dir>)
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
const [, , dir, repo] = process.argv;
const once = (src, a, b, what) => { if (src.split(a).length !== 2) throw new Error(what + ': anchor not found exactly once'); return src.replace(a, b); };

// 1. Brand menu, defaults, and the translator
const iframeJs = readdirSync(dir + '/assets').find((f) => /^iframe-.*\.js$/.test(f) && readFileSync(`${dir}/assets/${f}`, 'utf8').includes('initialGlobals:{brand:"sst"'));
let js = readFileSync(`${dir}/assets/${iframeJs}`, 'utf8');
js = once(js, 'items:[{value:"sst",title:"SST"},{value:"ssb",title:"SSB"}]', 'items:[{value:"sst",title:"SST"},{value:"ssb",title:"SSB"},{value:"ug",title:"SSB UG"}]', 'brand menu');
js = once(js, 'initialGlobals:{brand:"sst",theme:"light",pointer:"auto"}', 'initialGlobals:{brand:"ug",theme:"dark",pointer:"auto"}', 'defaults');
js = once(js, 'globals:{...r,...e.storyGlobals},hooks:this.hooks[e.id]', 'globals:(globalThis.__ugBrand||(x=>x))({...r,...e.storyGlobals}),hooks:this.hooks[e.id]', 'story settings');
js = once(js, 'n=r.brand,i=r.theme', 'n=r.brand==="ug"?"ssb":r.brand,i=r.theme', 'brand decorator');
// what the preview reports back to the toolbar stays untranslated, so the Brand menu keeps showing "SSB UG"
js = once(js, 'this.channel.emit(Ko,{initialGlobals:r,userGlobals:i,storyGlobals:n,globals:o})', 'this.channel.emit(Ko,{initialGlobals:r,userGlobals:i,storyGlobals:n,globals:{...i,...n}})', 'globals report (update)');
js = once(js, 'this.channel.emit(Ko,{userGlobals:D,storyGlobals:y,globals:T,initialGlobals:R})', 'this.channel.emit(Ko,{userGlobals:D,storyGlobals:y,globals:{...D,...y},initialGlobals:R})', 'globals report (render)');
writeFileSync(`${dir}/assets/${iframeJs}`, js);

// 2. the package's CSS and the switch
mkdirSync(dir + '/ug', { recursive: true });
copyFileSync(repo + '/dist/ug.css', dir + '/ug/ug.css');
copyFileSync(repo + '/dist/fonts.css', dir + '/ug/fonts.css');
const script = `<script>
/* SSB UG: Brand = SSB UG turns UG on (Theme picks UG Dark / UG Light); SST and SSB are exactly staging.
   Stories see brand "ssb" + system "ug" (window.__ugBrand), because their lookups expect sst or ssb. */
(function () {
  window.__ugBrand = function (g) { return g && g.brand === 'ug' ? Object.assign({}, g, { brand: 'ssb', system: 'ug' }) : g; };
  function link(id, href) { if (document.getElementById(id)) return; var l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  function drop(id) { var e = document.getElementById(id); if (e) e.remove(); }
  function apply(g) {
    if (!g) return;
    var on = g.brand === 'ug' || (g.system === 'ug' && g.brand === 'ssb');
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
