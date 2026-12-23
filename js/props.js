/* 부서지는 것들: 라바콘, 드럼통, 상자 더미, 물통 방호벽 + 차에서 튀는 조각과 유리 */
import * as T from './three.min.js';
import { at, RUN } from './course.js';
import { U } from './env.js';
import { propGeo } from './carmodel.js';
import * as AU from './audio.js';
import { S, P, tr, fx, pts } from './game.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), srnd = a => (Math.random() * 2 - 1) * a, ex = (k, dt) => 1 - Math.exp(-k * dt);
const K = { cone: { n: 90, r: .20, c: [.80, .13, .008] }, drum: { n: 60, r: .32, c: [.80, .15, .008] }, box: { n: 70, r: .34, c: [.34, .20, .095] }, wall: { n: 30, r: .75, c: [.80, .13, .008] }, chip: { n: 90, r: 0, c: [.3, .3, .3] }, bump: { n: 8, r: 0, c: [.3, .3, .3] } }, M = {}, L = [], C = []; let next = 0, side = 1, o = {}; export const PR = { n: 0, L };
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
export function init(scene, mat) { for (const k in K) { const g = propGeo(k), n = K[k].n, a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); b.setUsage(T.DynamicDrawUsage); g.setAttribute('iA', a); g.setAttribute('iB', b); const m = new T.InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.renderOrder = -1; scene.add(m); M[k] = { m, a, b, n: 0 }; } }
export function reset(keep) { L.length = C.length = 0; next = P.s + (S.riot ? 120 : 260); if (!keep) PR.n = 0; }
const add = (k, s, lat, y = 0, th = 0) => { if (L.length < 190) L.push({ k, s, lat, y, th, x: undefined, f: null, t: 0 }); };
/* 무더기 놓기 */
function pile() {
  const J = S.J; if (!J.loop && next > J.len - RUN - 50) return; at(J, next, o); const h = o.h; if (o.jd < 3) { next += 14; return; } let lat, w;
  if (S.riot) { lat = J.two ? rnd(-h * .55, h - 2.2) : srnd(h - 2.4); w = Math.random(); } else { side = Math.random() < .7 || !J.two ? 1 : -1; if (!J.two) side = Math.random() < .5 ? 1 : -1; lat = side * (h - 1.35); w = Math.random() * .62; }
  if (w < .22) for (let i = 0; i < 6; i++) add('cone', next + i * 2.4, S.riot ? lat + (i - 2.5) * .55 : lat, 0, rnd(0, 6)); // 비스듬한 라바콘 줄
  else if (w < .40) { const n = S.riot ? 4 : 2; for (let r = 0; r < n; r++) for (let i = 0; i <= r; i++) add('drum', next + r * .78, lat + (i - r / 2) * .84, 0, rnd(0, 6)); } // 볼링 핀처럼
  else if (w < .62) { const n = S.riot ? 4 : 2; for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) add('box', next + srnd(.05), lat + (i - (n - r - 1) / 2) * .66, r * .47, srnd(.12)); }
  else if (w < .80) for (let i = 0; i < 3; i++) add('wall', next + i * .2, lat + (i - 1) * 1.62, 0, srnd(.08));
  else { for (let i = 0; i < 4; i++) add('cone', next + 2, lat + (i - 1.5) * 1.0, 0, rnd(0, 6)); for (let i = 0; i < 3; i++) add('drum', next + 6, lat + (i - 1) * .9, 0, 0); }
}
function hit(p, vx, vz, V, mine) { // 날린다
  const k = p.k === 'wall' ? .62 : 1; p.f = { vx: vx * rnd(.72, 1.22) * k + srnd(5), vz: vz * rnd(.72, 1.22) * k + srnd(5), vy: rnd(2.5, 9.5) * k * clamp(V / 55, .4, 1.15), r: 0, p: 0, wr: srnd(13) * k, wp: srnd(13) * k, wy: srnd(9), h: p.y }; p.t = 0;
  if (mine) { PR.n++; pts(100, 1); AU.sfx(p.k === 'box' ? 'crash2' : 'clank', p.k === 'box' ? .34 : .42, p.k === 'cone' ? 1.7 : p.k === 'drum' ? .82 : 1.2, clamp((p.lat - P.lat) * .5, -.7, .7), .035); }
}
/* 부딪힌 차에서 튀는 조각 */
export function debris(x, y, z, col, vx, vz, n = 8) { for (let i = 0; i < n + 5; i++) { const gl = i >= n; if (C.length > 84) C.shift(); C.push({ x: x + srnd(.8), y: y + rnd(.3, 1.1), z: z + srnd(.8), vx: vx * rnd(.6, 1.15) + srnd(7), vz: vz * rnd(.6, 1.15) + srnd(7), vy: rnd(2, 10), r: rnd(0, 6), p: rnd(0, 6), a: rnd(0, 6), wr: srnd(18), wp: srnd(18), t: 0, l: rnd(1.0, 1.9), k: gl ? .42 : rnd(.6, 1.6), c: gl ? [.55, .72, .80] : Math.random() < .3 ? [.02, .02, .022] : col, g: y }); } }
/* 떨어져 나간 범퍼 */
export function bumper(x, y, z, col, vx, vz, th) { if (C.length > 84) C.shift(); C.push({ x, y: y + .5, z, vx: vx * .82 + srnd(3), vz: vz * .82 + srnd(3), vy: rnd(3.5, 7), r: 0, p: 0, a: -th, wr: srnd(7), wp: rnd(-9, 9), t: 0, l: 3.2, k: 1, c: col, g: y, kd: 'bump' }); }
const put = (k, x, y, z, ex_, ey, ez, s, c, bl) => { const m = M[k], cc = U.uCam.value; if (m.n >= K[k].n || Math.abs(x - cc.x) < 2.2 && Math.abs(z - cc.z) < 2.2 && Math.abs(y - cc.y) < 2) return; eu.set(ex_, ey, ez, 'YXZ'); q4.setFromEuler(eu); one.set(s, s, s); m4.compose(v.set(x, y, z), q4, one); m.m.setMatrixAt(m.n, m4); m.a.setXYZW(m.n, c[0], c[1], c[2], bl); m.b.setXYZW(m.n, 0, 0, o.k === 3 ? 1 : 0, 0); m.n++; };
export function step(dt) {
  const J = S.J; for (const k in M) M[k].n = 0; const far = S.riot ? 330 : 300; let g = 0; if (S.st !== 'done' && !S.gar && !S.net) while (next < P.s + far && g++ < 8) { if (next > P.s + 60) pile(); next += S.riot ? rnd(26, 58) : rnd(240, 560); if (L.length > 170) break; }
  const vx = Math.sin(P.th) * P.v, vz = -Math.cos(P.th) * P.v, on = S.st === 'race' && !S.demo;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i], ds = p.s - P.s; if (ds < -22 || p.t > 2.6 || ds > 600) { L.splice(i, 1); continue; }
    if (p.x === undefined) { at(J, p.s, o); p.x = o.x - o.tz * p.lat; p.z = o.z + o.tx * p.lat; p.g = o.y; p.y += o.y; p.th += Math.atan2(o.tx, -o.tz); p.hh = o.h; }
    if (!p.f) {
      const r = K[p.k].r; if (P.v > 6 && ds > -2.4 && ds < 2.7 + P.v * dt && Math.abs(p.lat - P.lat) < .98 + r && !S.gar) hit(p, vx, vz, P.v, on);
      else for (const c of tr) { if (c.x === undefined || Math.abs(c.s - p.s) > 3.4) continue; if (c.fly) { if (Math.hypot(c.fly.x - p.x, c.fly.z - p.z) < 2.3 && c.fly.y - p.y < 1.4) { hit(p, c.fly.vx, c.fly.vz, Math.hypot(c.fly.vx, c.fly.vz), on && c.fly.b); break; } } else if (!c.pk && Math.abs(c.lat - p.lat) < 1.0 + r && Math.abs(c.s - p.s) < 2.6) { hit(p, Math.sin(c.th) * c.v, -Math.cos(c.th) * c.v, c.v, 0); break; } }
    } else {
      const f = p.f; p.t += dt; f.vy -= 15 * dt; p.x += f.vx * dt; p.z += f.vz * dt; p.y += f.vy * dt; f.r += f.wr * dt; f.p += f.wp * dt; p.th += f.wy * dt; if (p.y < p.g + .12) { p.y = p.g + .12; if (f.vy < -2) f.vy = -f.vy * .38; else f.vy = 0; const q = Math.exp(-dt * 3); f.vx *= q; f.vz *= q; f.wr *= q; f.wp *= q; f.wy *= q; }
      if (p.t < .7) for (const e of L) if (!e.f && e.x !== undefined && Math.abs(e.x - p.x) < .7 && Math.abs(e.z - p.z) < .7 && Math.abs(e.y - p.y) < .7) { hit(e, f.vx * .7, f.vz * .7, 40, on); break; }
      p.s += (f.vx * Math.sin(P.th) - f.vz * Math.cos(P.th)) * dt;
    }
    put(p.k, p.x, p.y, p.z, p.f ? p.f.p : 0, -p.th, p.f ? p.f.r : 0, 1, K[p.k].c, 1);
  }
  for (let i = C.length - 1; i >= 0; i--) { const c = C[i]; c.t += dt; if (c.t > c.l) { C.splice(i, 1); continue; } c.vy -= 15 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.y < c.g + .05) { c.y = c.g + .05; c.vy = Math.abs(c.vy) * .35; const q = Math.exp(-dt * 5); c.vx *= q; c.vz *= q; c.wr *= q; c.wp *= q; } c.r += c.wr * dt; c.p += c.wp * dt; put(c.kd || 'chip', c.x, c.y, c.z, c.p, c.a, c.r, c.k * Math.min(1, (c.l - c.t) * 4), c.c, .8); }
  for (const k in M) { const m = M[k]; m.m.count = m.n; m.m.instanceMatrix.needsUpdate = m.a.needsUpdate = m.b.needsUpdate = true; }
}
