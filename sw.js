/* 서울 3AM 서비스 워커. 한 번 연 뒤에는 인터넷 없이도 달린다.
   FILES는 tools/pwa.py가 채운다: 파일 경로와 내용 지문. 새 판에서는 지문이 바뀐 파일만 다시 받는다.
   새 파일을 모두 받은 뒤에야 새 판으로 바뀌므로 옛 파일과 새 파일이 섞이지 않는다. */
const FILES = {
"data/aaronk.mp4": "3b70949cb4",
"data/city.txt": "0a6873357e",
"data/courses.json": "44dc6516a5",
"data/landmarks.json": "c877168df5",
"data/m0.mp3": "f3d2d770ad",
"data/m1.mp3": "e89c5adb28",
"data/m2.mp3": "47310af23e",
"data/mask.webp": "8f32526176",
"data/net.json": "216f649132",
"data/s_bf0.mp3": "38c9e4e716",
"data/s_bf1.mp3": "92ab3969bd",
"data/s_bf2.mp3": "ded33127ab",
"data/s_blowoff.mp3": "a741768358",
"data/s_clank.mp3": "c946abafda",
"data/s_crash.mp3": "fe5ce40406",
"data/s_crash2.mp3": "0675df5c9a",
"data/s_scrape.mp3": "29650f0a5c",
"data/s_screech.mp3": "97b8437b7b",
"data/s_whoosh.mp3": "c54f7a9cdf",
"data/s_wind.mp3": "6dc6977759",
"data/sat_far.jpg": "a948fdfc0c",
"data/sat_near.jpg": "f1cbbcd561",
"data/v_finish.mp3": "e37e7677f5",
"data/v_record.mp3": "664fb51a64",
"data/v_win.mp3": "e1fd9b1737",
"fonts/bhs400k.woff2": "e06be4390e",
"fonts/bhs400l.woff2": "d3cdfd82ea",
"fonts/plex400k.woff2": "fe8259c0e0",
"fonts/plex400l.woff2": "b0d0e15939",
"fonts/plex600k.woff2": "58a9100136",
"fonts/plex600l.woff2": "c4b1a6a7f8",
"fonts/plex700k.woff2": "1efc7fb1a9",
"fonts/plex700l.woff2": "ba4f56dd08",
"icons/apple-touch-icon.png": "c8ae2761d3",
"icons/favicon-48.png": "cedf1cf122",
"icons/icon-192.png": "e00194fdca",
"icons/icon-512.png": "972a74e097",
"icons/icon-maskable-512.png": "2a5c76ec69",
"index.html": "b9f85cdcb7",
"js/audio.js": "060e9c2c30",
"js/carmodel.js": "6c3765cb0f",
"js/clouds.js": "a704be4f53",
"js/cops.js": "38dd1c8ebf",
"js/course.js": "22864e5ce2",
"js/data.js": "9a22fe6db9",
"js/earcut.min.js": "92faec8913",
"js/env.js": "b5dbcebebd",
"js/game.js": "8431ba94e8",
"js/geo.js": "06570a1d53",
"js/ghost.js": "8fc8526a03",
"js/glsl.js": "53a6f98eff",
"js/landmarks.js": "f33645c325",
"js/main.js": "be57dbb611",
"js/net.js": "a15e87100b",
"js/post.js": "a7bc41a580",
"js/props.js": "c1da9609d8",
"js/river.js": "e9cb51eed4",
"js/solid.js": "8aff806643",
"js/three.min.js": "676c49b5c8",
"js/tree.js": "5b5b1a3706",
"js/water.js": "664f3e054c",
"js/worker.js": "7499b7920e",
"js/world.js": "94cea8c87f",
"manifest.webmanifest": "a38457f77f",
"pwa.js": "3e646c96cd"
};
const CACHE = 's3am-files', VER = '0.9', ROOT = new URL('./', self.registration.scope).href, key = p => ROOT + p + '?h=' + FILES[p];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), todo = []; for (const p in FILES) if (!(await c.match(key(p)))) todo.push(p);
  const one = async () => { for (let p; (p = todo.shift());) { const r = await fetch(ROOT + p, { cache: 'no-cache' }); if (!r.ok) throw new Error(p + ' ' + r.status); await c.put(key(p), r); } };
  await Promise.all([one(), one(), one(), one()]);
  if (self.registration.active && !(await caches.has('s3am-page2'))) self.skipWaiting(); // 0.4.3까지의 페이지는 설치 단추 자리에 바꾸기 단추를 냈다. 묻지 않고 바꾼다
})()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), keep = new Set(Object.keys(FILES).map(key)); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r); await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url); if (!u.href.startsWith(ROOT)) return;
  let p = decodeURIComponent(u.href.slice(ROOT.length).split(/[?#]/)[0]); if (!p) p = 'index.html'; if (!(p in FILES)) return;
  e.respondWith((async () => {
    const r = await (await caches.open(CACHE)).match(key(p)); if (!r) return fetch(q);
    const m = /bytes=(\d*)-(\d*)/.exec(q.headers.get('range') || ''); if (!m) return r; // 영상은 토막으로 달라고 한다
    const b = await r.arrayBuffer(), n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
