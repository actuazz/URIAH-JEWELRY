/* VRIAH micro-setting series: 4 TikTok grid rows (A photo, B what to know, C feeling)
   in the same look as social/tiktok-cards, plus 4 Facebook posts using the B cards.
   Usage: node social/micro/build.js <fonts-dir>
   Writes the JPEGs here and social/micro/series.json. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..'), OUT = __dirname;
const FONTS = path.resolve(process.argv[2] || '.', 'node_modules/@fontsource');
const RAW = 'https://raw.githubusercontent.com/actuazz/URIAH-JEWELRY/main/social/micro/';
const b64 = f => fs.readFileSync(f).toString('base64');
const LOGO = 'data:image/svg+xml;base64,' + b64(path.join(ROOT, 'img/logo/wordmark.svg'));
const MONO = 'data:image/svg+xml;base64,' + b64(path.join(ROOT, 'img/logo/monogram.svg'));
const SILK = 'file://' + path.join(ROOT, 'img/textures/silk.webp');
const img = f => 'file://' + path.join(ROOT, 'img', f + '.jpg');
const font = (fam, file, w, s) => `@font-face{font-family:${fam};src:url('file://${FONTS}/${file}') format('woff2');font-weight:${w};font-style:${s}}`;
const CSS = `
${font('Garamond', 'eb-garamond/files/eb-garamond-latin-400-normal.woff2', 400, 'normal')}
${font('Garamond', 'eb-garamond/files/eb-garamond-latin-500-normal.woff2', 500, 'normal')}
${font('Garamond', 'eb-garamond/files/eb-garamond-latin-400-italic.woff2', 400, 'italic')}
${font('Inter', 'inter/files/inter-latin-300-normal.woff2', 300, 'normal')}
${font('Inter', 'inter/files/inter-latin-400-normal.woff2', 400, 'normal')}
:root{--ink:#0D0C0B;--paper:#F3EFE8;--gold:#C9AE7C;--mute:rgba(243,239,232,.64);--hair:rgba(201,174,124,.4)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1440px;background:var(--ink);color:var(--paper);font-family:Inter,sans-serif;font-weight:300;-webkit-font-smoothing:antialiased}
.card{position:relative;width:1080px;height:1440px;overflow:hidden;background:var(--ink)}
.frame{position:absolute;inset:28px;border:1px solid var(--hair);z-index:5}
.photo{position:absolute;inset:0;background-size:cover;background-position:center 40%}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,12,11,0) 48%,rgba(13,12,11,.78) 66%,#0D0C0B 84%)}
.body{position:absolute;left:90px;right:90px;bottom:96px;z-index:4}
.kicker{font-size:22px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);font-weight:400}
h1{font-family:Garamond,serif;font-weight:400;font-size:104px;line-height:1.02;margin:16px 0 14px;text-wrap:balance}
.sub{font-family:Garamond,serif;font-style:italic;font-size:38px;color:var(--mute)}
ul.det{list-style:none;margin-top:30px;border-top:1px solid var(--hair)}
ul.det li{font-size:31px;line-height:1.3;padding:18px 0 18px 46px;border-bottom:1px solid var(--hair);position:relative}
ul.det li b{font-weight:400;color:var(--gold)}
ul.det li::before{content:attr(data-n);position:absolute;left:0;top:19px;font-family:Garamond,serif;font-size:30px;color:var(--gold)}
.foot{display:flex;justify-content:space-between;margin-top:30px;font-size:22px;letter-spacing:.06em}
.foot .g{color:var(--gold)} .foot .m{color:var(--mute)}
.top{position:absolute;left:0;right:0;top:120px;display:flex;justify-content:center;z-index:4}
.logo{width:230px;height:58px;background:var(--paper);-webkit-mask:url('${LOGO}') center/contain no-repeat;mask:url('${LOGO}') center/contain no-repeat}
.mono{width:120px;height:72px;background:var(--gold);-webkit-mask:url('${MONO}') center/contain no-repeat;mask:url('${MONO}') center/contain no-repeat}
.silk{position:absolute;inset:0;background:url('${SILK}') center/cover;opacity:.08}
.glow{position:absolute;inset:0;background:radial-gradient(70% 50% at 50% 45%,rgba(201,174,124,.07),rgba(13,12,11,0) 70%)}
.lens{position:absolute;left:50%;top:330px;width:420px;height:420px;margin-left:-210px;border:1px solid var(--hair);border-radius:50%;z-index:3}
.lens::after{content:'';position:absolute;inset:24px;border:1px solid rgba(201,174,124,.18);border-radius:50%}
.quote{position:absolute;left:110px;right:110px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:52px;z-index:4}
.quote p{font-family:Garamond,serif;font-style:italic;font-size:74px;line-height:1.18;text-wrap:balance}
.quote .who{font-family:Inter,sans-serif;font-style:normal;font-size:22px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold)}
.bottom{position:absolute;left:0;right:0;bottom:96px;display:flex;justify-content:center;z-index:4}`;
const page = inner => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="card">${inner}<div class="frame"></div></div></body></html>`;
const foot = `<div class="foot"><span class="g">Set by hand · under the microscope</span><span class="m">VRIAH · Pampanga</span></div>`;
const tags = '#VRIAH #MicroPave #MicroSetting #EngagementRing #FineJewellery';
const msg = 'Book a private viewing on Messenger: m.me/61574694860431';

const ROWS = [
  { no: 'I', photo: 'bench-microscope', pos: 'center 30%', head: 'Set under the microscope.', sub: 'Stereo zoom, 7× to 45×, on a boom arm',
    hook: 'We look at every small stone at up to 45 times magnification. Marriage asks for about the same attention to detail.',
    text: 'Micro-setting is how VRIAH sets its small diamonds: by hand, at the bench, under a binocular or trinocular stereo zoom microscope on an articulating boom arm. The arm swings the optics over the ring, so the setter can work every angle at 7 to 45 times without moving the piece.',
    bHead: 'What the microscope sees', list: ['Diamonds about 1.0 to 1.4 mm across', 'Seats cut with burs, a fraction of a millimetre deep', 'Beads raised from the gold with gravers', 'Every stone level, evenly spaced and secure'],
    feel: 'The smallest stones get the most patience.' },
  { no: 'II', photo: 'p007', pos: 'center 55%', head: 'Less metal. More light.', sub: 'Why micro pavé looks luxurious',
    hook: 'Less metal, more light. Same rule for the wedding budget: spend it where it shines.',
    text: 'In micro pavé the beads that hold each stone are so fine they almost disappear, so the diamonds run edge to edge and seem to float.',
    bHead: 'Pavé vs micro pavé', list: ['<b>Pavé</b> is set by eye or with a loupe', '<b>Micro pavé</b> is set under a stereo zoom microscope', 'Finer beads, so far less metal shows', 'The stones seem to float, edge to edge'],
    feel: 'Many small things, done right. That is a marriage too.' },
  { no: 'III', photo: 'p008', pos: 'center 55%', head: 'Made to stay.', sub: 'Why good micro-setting lasts',
    hook: 'Every stone sits level and stays put. Built for forty years of washing the dishes together.',
    text: 'Under magnification a crooked stone is plain to see, and a loose one would eventually fall out. So every stone is checked before a ring leaves the bench.',
    bHead: 'Why it lasts', list: ['Every stone checked under magnification', 'Each stone held by metal from several sides', 'Level stones take knocks evenly', 'A smooth finish: nothing snags your sweater'],
    feel: 'Made to stay, like the promise it carries.' },
  { no: 'IV', photo: 'p037', pos: 'center 55%', head: 'Check it yourself.', sub: 'How to spot good micro-setting',
    hook: 'Bring a loupe to any jeweller. If they get nervous, you have your answer.',
    text: 'You do not need to be a setter to judge setting. A 10x loupe and a fingertip tell you most of what you need to know, on any ring, from anyone.',
    bHead: 'How to check any ring', list: ['Beads: small, round and even', 'Stones: all at the same height', 'Rows: straight, with even gaps', 'Touch: smooth, nothing catches'],
    feel: 'Look closely. The best things hold up.' }
];

const cardA = r => page(`<div class="photo" style="background-image:url('${img(r.photo)}');background-position:${r.pos}"></div><div class="shade"></div>
  <div class="body"><p class="kicker">Micro-setting · ${r.no}</p><h1>${r.head}</h1><p class="sub">${r.sub}</p></div>`);
const cardB = r => page(`<div class="silk"></div><div class="glow"></div><div class="lens"></div><div class="top" style="top:500px"><div class="mono"></div></div>
  <div class="body"><p class="kicker">Micro-setting · ${r.no}</p><h1 style="font-size:92px">${r.bHead}</h1>
  <ul class="det">${r.list.map((x, i) => `<li data-n="${i + 1}">${x}</li>`).join('')}</ul>${foot}</div>`);
const cardC = r => page(`<div class="silk"></div><div class="glow"></div><div class="top"><div class="mono"></div></div>
  <div class="quote"><p>${r.feel}</p><span class="who">Micro-setting · ${r.no}</span></div><div class="bottom"><div class="logo"></div></div>`);
const strip = s => s.replace(/<[^>]+>/g, '');

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1440 } });
  const tiktok = [], facebook = [];
  for (const [i, r] of ROWS.entries()) {
    const slug = `m${i + 1}`;
    for (const [k, html] of [['a', cardA(r)], ['b', cardB(r)], ['c', cardC(r)]]) {
      const f = path.join(OUT, `${slug}-${k}.html`); fs.writeFileSync(f, html);
      await pg.goto('file://' + f); await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(OUT, `${slug}-${k}.jpg`), type: 'jpeg', quality: 90 }); fs.unlinkSync(f);
    }
    const list = r.list.map(x => '· ' + strip(x)).join('\n');
    tiktok.push(
      { ring: `Micro-setting ${r.no}`, style: 'Craft', kind: 'ring', image_url: RAW + slug + '-a.jpg', title: `Micro-setting · ${r.head.replace(/\.$/, '')}`,
        caption: `${r.hook}\n\n${r.text}\n\nMade to order in Pampanga. Send us your ring size and budget.\n\n${tags}` },
      { ring: `Micro-setting ${r.no}`, style: 'Craft', kind: 'detail', image_url: RAW + slug + '-b.jpg', title: `Micro-setting · ${r.bHead}`,
        caption: `${r.bHead}:\n${list}\n\nEvery VRIAH pavé is micro pavé, set by hand under the microscope.\n\n${tags}` },
      { ring: `Micro-setting ${r.no}`, style: 'Craft', kind: 'feeling', image_url: RAW + slug + '-c.jpg', title: `Micro-setting · ${r.no}`,
        caption: `${r.feel}\n\nMicro-setting, by hand, under the microscope. Made to order in Pampanga.\nTag the person who notices the small things.\n\n${tags}` });
    facebook.push({ theme: `Micro-setting ${r.no}`, image_url: RAW + slug + '-b.jpg',
      caption: `Micro-setting · ${r.no}: ${r.bHead}\n\n${r.hook}\n\n${r.text}\n\n${list}\n\nEvery VRIAH pavé is micro pavé, set by hand under the microscope.\n\n${msg}\n\n${tags}` });
  }
  fs.writeFileSync(path.join(OUT, 'series.json'), JSON.stringify({ tiktok, facebook }, null, 1));
  await b.close(); console.log('micro cards', ROWS.length * 3);
})();
