/* 고스트: 기록 모드의 주행을 담고, 글자로 줄이고, 다시 달리게 한다. 서버 없이 링크 하나에 다 들어간다 */
import * as T from './three.min.js';
import { at } from './course.js';
import { makeCar } from './carmodel.js';
import { CARS, COURSES, PAINTS } from './data.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const STEP = .25, LQ = .16; let rec = null;
export const GH = { g: null, q: { x: 0, y: 0, z: 0, th: 0, v: 0, s: 0, lat: 0, on: false } };
/* ---------- 담기 ---------- */
export function recStart(s, lat) { rec = { S: [s], L: [lat], t: 0, s, lat }; }
export function recStep(t, s, lat) { if (!rec || t <= rec.t) return; const d = t - rec.t; while (rec.S.length * STEP <= t) { const f = (rec.S.length * STEP - rec.t) / d; rec.S.push(rec.s + (s - rec.s) * f); rec.L.push(rec.lat + (lat - rec.lat) * f); } rec.t = t; rec.s = s; rec.lat = lat; }
export function recEnd(t) { if (!rec || rec.S.length < 8) return null; const { S, L } = rec, n = S.length, v = S[n - 1] - S[n - 2]; for (let i = 1; i <= 8; i++) { S.push(S[n - 1] + v * i); L.push(L[n - 1]); } const o = { S: Float32Array.from(S), L: Float32Array.from(L), step: STEP, t }; rec = null; return o; }
/* ---------- 글자로 줄이기 ---------- */
// 칸: 판, 코스, 차, 색, 마감, 랩핑, 랩핑색, 휠, 날개, 네온, 시간(ms, 3칸), 간격(1/20초), 개수(2칸), 처음 위치(0.1 m, 2칸), 처음 좌우, 이름, 번호판, 그다음 (나아간 거리, 좌우)씩
const LK = ['pi', 'fin', 'wrap', 'wcol', 'wheel', 'wing', 'neon'], b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 4096) s += String.fromCharCode.apply(null, a.subarray(i, i + 4096)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, cut = (t, n) => [...String(t || '')].slice(0, n).join('');
export function encode(g, step) {
  const N = Math.floor(g.t / step) + 2, at_ = k => pos(g, k * step), a = [1, g.c, g.car, ...LK.map(k => g.look[k] | 0)], ms = Math.round(g.t * 1000), p0 = at_(0), nm = new TextEncoder().encode(cut(g.name, 8)), pl = new TextEncoder().encode(cut(g.look.plate, 9)), s0 = Math.round(p0.s * 10), q = 110 * step / 255; a.push(ms & 255, ms >> 8 & 255, ms >> 16 & 255, Math.round(step * 20), N & 255, N >> 8, s0 & 255, s0 >> 8, clamp(Math.round(p0.lat / LQ), -127, 127) & 255, nm.length, ...nm, pl.length, ...pl);
  let s = s0 / 10; for (let k = 1; k < N; k++) { const p = at_(k), d = clamp(Math.round((p.s - s) / q), 0, 255); s += d * q; a.push(d, clamp(Math.round(p.lat / LQ), -127, 127) & 255); } return b64(Uint8Array.from(a));
}
/* 남이 보낸 글자일 수 있다. 하나라도 어긋나면 버린다 */
export function decode(str) {
  try {
    if (typeof str !== 'string' || str.length < 60 || str.length > 6000 || !/^[\w-]+$/.test(str)) return null; const b = atob(str.replace(/-/g, '+').replace(/_/g, '/')), a = Uint8Array.from(b, c => c.charCodeAt(0)); let p = 0; const u = () => { if (p >= a.length) throw 0; return a[p++]; }, i8 = () => { const v = u(); return v > 127 ? v - 256 : v; }, tx = n => { if (p + n > a.length) throw 0; const t = new TextDecoder('utf-8', { fatal: true }).decode(a.subarray(p, p + n)); p += n; return t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ''); };
    if (u() !== 1) return null; const c = u(), car = u(); if (c >= COURSES.length || car >= CARS.length) return null; const look = {}; for (const k of LK) look[k] = u(); if (look.pi >= PAINTS.length) look.pi = 0; const t = (u() | u() << 8 | u() << 16) / 1000, step = u() / 20, N = u() | u() << 8, s0 = (u() | u() << 8) / 10, l0 = i8() * LQ; if (step < .1 || step > 2 || N < 8 || N > 4000 || t < 15 || t > 1200 || Math.abs((N - 2) * step - t) > step * 1.5) return null; const name = cut(tx(u()), 8), plate = cut(tx(u()), 9); look.plate = plate; if (a.length - p !== (N - 1) * 2) return null;
    const S = new Float32Array(N), L = new Float32Array(N), q = 110 * step / 255; S[0] = s0; L[0] = l0; for (let k = 1; k < N; k++) { S[k] = S[k - 1] + u() * q; L[k] = i8() * LQ; } return { c, car, look, name, t, step, S, L };
  } catch (e) { return null; }
}
/* ---------- 다시 달리기 ---------- */
const cr = (A, i, f) => { const n = A.length - 1, a = A[clamp(i - 1, 0, n)], b = A[clamp(i, 0, n)], c = A[clamp(i + 1, 0, n)], d = A[clamp(i + 2, 0, n)], m0 = (c - a) / 2, m1 = (d - b) / 2, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c + (f3 - f2) * m1; };
export function pos(g, t) { const x = clamp(t / g.step, 0, g.S.length - 1.001), i = Math.floor(x); return { s: cr(g.S, i, x - i), lat: cr(g.L, i, x - i) }; }
/* 고스트가 이 자리를 지난 때(초) */
export function timeAt(g, s) { const A = g.S; let a = 0, b = A.length - 1; if (s <= A[0]) return 0; if (s >= A[b]) return b * g.step; while (b - a > 1) { const m = a + b >> 1; A[m] <= s ? a = m : b = m; } return (a + (s - A[a]) / Math.max(.01, A[b] - A[a])) * g.step; }
export function clear(scene) { if (GH.q.m) { scene.remove(GH.q.m.g); GH.q.m = null; } GH.g = null; GH.q.on = false; }
export function play(scene, g) { clear(scene); if (!g) return; GH.g = g; const c = CARS[g.car], q = GH.q; q.m = makeCar(c.id, PAINTS[g.look.pi][1], null, g.look.plate || '서울03 0300', 0, { ghost: 1, look: g.look }); q.m.g.visible = false; scene.add(q.m.g); q.on = true; }
const o = {};
export function step(J, t, dt, P, place, cam) {
  const g = GH.g, q = GH.q; if (!g || !q.m) return; const a = pos(g, t), b = pos(g, t + .06), v = Math.max(0, (b.s - a.s) / .06), end = t > g.t + 1.2; at(J, a.s, o); q.s = a.s; q.lat = clamp(a.lat, -o.h + .9, o.h - .9); q.x = o.x - o.tz * q.lat; q.z = o.z + o.tx * q.lat; q.y = o.y; q.v = v; const th = Math.atan2(o.tx, -o.tz) + (v > 3 ? Math.atan2((b.lat - a.lat) / .06, v) : 0); q.th = th; q.sl = 0; q.br = 0;
  const d = Math.hypot(q.x - P.x, q.z - P.z), dc = Math.hypot(q.x - cam.x, q.z - cam.z), op = .62 * sst(1.6, 5.5, d) * sst(2.6, 6, dc) * (end ? 0 : 1); q.on = op > .02 && Math.abs(q.s - P.s) < 900; q.m.g.visible = q.on; if (!q.on) return; q.m.m.uniforms.uOp.value = op; place(q.m, q.x, q.y, q.z, th, 0, 0, 0, dt, q.lat, q.s, v, 0, 0);
}
