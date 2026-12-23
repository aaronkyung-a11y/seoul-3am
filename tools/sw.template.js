/* 서울 3AM 서비스 워커. 한 번 연 뒤에는 인터넷 없이도 달린다.
   FILES는 tools/pwa.py가 채운다: 파일 경로와 내용 지문. 새 판에서는 지문이 바뀐 파일만 다시 받는다.
   새 파일을 모두 받은 뒤에야 새 판으로 바뀌므로 옛 파일과 새 파일이 섞이지 않는다. */
const FILES = /*FILES*/{};
const CACHE = 's3am-files', VER = '/*VER*/', ROOT = new URL('./', self.registration.scope).href, key = p => ROOT + p + '?h=' + FILES[p];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), todo = []; for (const p in FILES) if (!(await c.match(key(p)))) todo.push(p);
  const one = async () => { for (let p; (p = todo.shift());) { const r = await fetch(ROOT + p, { cache: 'no-cache' }); if (!r.ok) throw new Error(p + ' ' + r.status); await c.put(key(p), r); } };
  await Promise.all([one(), one(), one(), one()]);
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
