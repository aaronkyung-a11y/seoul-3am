/* 설치판: 서비스 워커 등록, 설치 단추, 새 판 알림 */
const ins = document.getElementById('ins'), app = matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; let ask = null, mode = '';
const show = (m, t) => { mode = m; ins.textContent = t; ins.hidden = false; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (mode !== 'new') show('ask', '앱으로 설치'); });
addEventListener('appinstalled', () => { ask = null; if (mode !== 'new') ins.hidden = true; });
if (!app && ios) show('ios', '앱으로 설치');
let reg = null; ins.addEventListener('click', async () => {
  if (mode === 'new') { ins.textContent = '바꾸는 중'; reg.waiting?.postMessage('go'); } else if (mode === 'ask' && ask) { ask.prompt(); await ask.userChoice.catch(() => 0); ask = null; ins.hidden = true; } else if (mode === 'ios') ins.textContent = '공유 단추 → 홈 화면에 추가';
});
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  const start = async () => { try { reg = await navigator.serviceWorker.register('sw.js'); const ready = () => { if (reg.waiting && had) show('new', '새 판으로 바꾸기'); }; ready(); reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', ready); }); } catch (e) { } };
  const t = setInterval(() => { if (document.body.dataset.m !== 'load') { clearInterval(t); start(); } }, 700); // 게임이 뜬 뒤에 받는다
}
