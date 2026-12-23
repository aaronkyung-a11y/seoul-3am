/* 설치판: 서비스 워커 등록, 바로 설치, 새 판 알림. 바로 설치할 수 없으면 main.js가 방법을 보여 준다 */
const ins = document.getElementById('ins'), app = matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches || navigator.standalone === true; let ask = null, fresh = false, reg = null;
if (app) ins.hidden = true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!fresh) ins.hidden = false; });
addEventListener('appinstalled', () => { ask = null; if (!fresh) ins.hidden = true; });
/* 단추를 누르면: 처리했으면 true */
window.S3PWA = () => {
  if (fresh) { ins.textContent = '바꾸는 중'; reg.waiting?.postMessage('go'); return true; }
  if (ask) { const a = ask; ask = null; a.prompt(); a.userChoice.then(c => { if (c.outcome === 'accepted') ins.hidden = true; }).catch(() => 0); return true; }
  return false;
};
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  const start = async () => { try { reg = await navigator.serviceWorker.register('sw.js'); const ready = () => { if (reg.waiting && had) { fresh = true; ins.textContent = '새 판으로 바꾸기'; ins.hidden = false; } }; ready(); reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', ready); }); } catch (e) { } };
  const t = setInterval(() => { if (document.body.dataset.m !== 'load') { clearInterval(t); start(); } }, 700); // 게임이 뜬 뒤에 받는다
}
