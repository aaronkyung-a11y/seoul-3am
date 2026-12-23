/* 설치판: 바로 설치, 서비스 워커 등록, 새 버전으로 바꾸기. 설치 신호(S3ASK)는 index.html 머리에서 먼저 받아 둔다.
   설치 단추는 늘 설치만 한다. 새 버전은 화면을 누르기 전이면 저절로 바뀌고, 이미 시작했으면 따로 단추가 생긴다(누르지 않아도 다음에 열 때 바뀐다) */
const ins = document.getElementById('ins'), app = matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches || navigator.standalone === true, say = t => window.S3TOAST && window.S3TOAST(t);
if (app) ins.hidden = true; if (/[?&]install=1/.test(location.search)) history.replaceState(null, '', location.pathname);
addEventListener('appinstalled', () => { window.S3ASK = null; ins.hidden = true; say('설치했습니다. 홈 화면에서 여세요'); });
window.S3PWA = {
  /* 설치창을 띄웠으면 true */
  press() { const a = window.S3ASK; if (!a) return false; window.S3ASK = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => 0); a.prompt(); a.userChoice.then(c => { if (c.outcome === 'accepted') say('설치하고 있습니다'); }).catch(() => 0); return true; },
  async installed() { try { return (await navigator.getInstalledRelatedApps()).length > 0; } catch (e) { return false; } }
};
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, had = !!sw.controller; let once = false, reg = null;
  if (window.caches) caches.open('s3am-page2').catch(() => 0); // 이 페이지는 스스로 새 버전으로 바꿀 줄 안다는 표시(sw.js가 본다)
  sw.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  const go = () => reg.waiting && reg.waiting.postMessage('go');
  const ready = () => {
    if (!had || !reg.waiting) return; if (!window.S3AC) { go(); return; } // 아직 화면을 누르기 전
    if (document.getElementById('upd')) return; const b = document.createElement('button'); b.id = 'upd'; b.textContent = '새 버전으로 바꾸기'; b.onclick = () => { b.textContent = '바꾸는 중'; go(); }; document.getElementById('tb').append(b);
  };
  const watch = r => { reg = r; ready(); const f = () => { const w = reg.installing; if (w) w.addEventListener('statechange', ready); }; f(); reg.addEventListener('updatefound', f); };
  if (had) sw.getRegistration().then(r => { if (!r) return; watch(r); r.update().catch(() => 0); }).catch(() => 0); // 열자마자 새 버전이 있는지 본다
  else { const t = setInterval(() => { if (document.body.dataset.m !== 'load') { clearInterval(t); sw.register('sw.js').then(watch).catch(() => 0); } }, 700); } // 처음이면 게임이 뜬 뒤에 받는다
}
