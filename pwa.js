/* 설치판: 바로 설치, 서비스 워커 등록, 새 판 알림. 설치 신호(S3ASK)는 index.html 머리에서 먼저 받아 둔다 */
const ins = document.getElementById('ins'), app = matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches || navigator.standalone === true, say = t => window.S3TOAST && window.S3TOAST(t); let fresh = false, reg = null;
if (app) ins.hidden = true; if (/[?&]install=1/.test(location.search)) history.replaceState(null, '', location.pathname);
addEventListener('appinstalled', () => { window.S3ASK = null; say('설치했습니다. 홈 화면에서 여세요'); if (!fresh) ins.hidden = true; });
window.S3PWA = {
  /* 단추를 누르면: 새 판으로 바꾸거나 설치창을 띄웠으면 true */
  press() {
    if (fresh) { ins.textContent = '바꾸는 중'; reg.waiting?.postMessage('go'); return true; }
    const a = window.S3ASK; if (!a) return false; window.S3ASK = null; a.prompt(); a.userChoice.then(c => { if (c.outcome === 'accepted') say('설치하고 있습니다'); }).catch(() => 0); return true;
  },
  async installed() { try { return (await navigator.getInstalledRelatedApps()).length > 0; } catch (e) { return false; } }
};
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  const start = async () => { try { reg = await navigator.serviceWorker.register('sw.js'); const ready = () => { if (reg.waiting && had) { fresh = true; ins.textContent = '새 판으로 바꾸기'; ins.hidden = false; } }; ready(); reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', ready); }); } catch (e) { } };
  const t = setInterval(() => { if (document.body.dataset.m !== 'load') { clearInterval(t); start(); } }, 700); // 게임이 뜬 뒤에 받는다
}
