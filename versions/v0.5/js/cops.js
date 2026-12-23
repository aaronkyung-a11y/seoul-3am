/* 경찰 추격: 순찰차의 움직임, 몸싸움, 바리케이드, 수배 단계. 길을 막아 답답하게 하지 않고 옆에서 붙어 위협한다 */
import { U } from './env.js';
import { at, RUN } from './course.js';
import { makeCar, mend } from './carmodel.js';
import * as AU from './audio.js';
import { S, P, tr, camS, fx, place, launch, boom, dentP, dentC, takedown } from './game.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mod = (a, n) => ((a % n) + n) % n, ex = (k, dt) => 1 - Math.exp(-k * dt), wrap = a => mod(a + Math.PI, 6.283185307) - Math.PI, rnd = (a, b) => a + Math.random() * (b - a), srnd = a => (Math.random() * 2 - 1) * a;
export const cops = [], K = { heat: 1, hx: 1, hp: 1, kills: 0, sp: 0, blk: null, nb: 0, quiet: 0, out: 0, hit: 0, last: 0, bust: false, near: 1e9, fl: [0, 0] }; const pool = []; let scene, o1 = {}, o2 = {}, o3 = {};
const MAX = [0, 2, 2, 3, 4, 4], XT = [-1, 0, 0, 1], L4 = 4.35, W2 = 1.92, pop = (t, n, c) => S.hooks.pop && S.hooks.pop(t, n, c), say = (a, b) => S.hooks.say && S.hooks.say(a, b);
export const goalOf = J => J.loop ? J.len + J.start : J.len - RUN;
export function init(sc) { scene = sc; }
export function reset() { for (const c of pool) { c.on = false; c.m.g.visible = false; } cops.length = 0; for (let i = 0; i < 4; i++) { U.uPL.value[i].set(0, -1e5, 0, 1); U.uPC.value[i].set(0, 0, 0); } Object.assign(K, { heat: 1, hx: 1, hp: 1, kills: 0, sp: 1.6, blk: null, nb: S.J.start + 1500, quiet: 0, out: 0, hit: 0, last: 0, bust: false, near: 1e9, n: 0, tight: 0, fl: [0, 0] }); }
/* 차체: 0이 되면 잡힌다 */
export function hurt(a, why) { if (!S.chase || S.st !== 'race') return; K.hp -= a * (P.spec.hpk || 1) * S.L.dm * (.58 + .11 * K.heat) * Math.min(1, Math.pow(10500 / S.J.len, .6)); K.quiet = 0; K.hit = 1; if (K.hp <= 0) { K.hp = 0; K.bust = true; S.hooks.bust && S.hooks.bust(why); } }
/* ---------- 나타나기 ---------- */
function spawn(kind) {
  const J = S.J; let c = pool.find(q => !q.on); if (!c) { if (pool.length > 5) return; const m = makeCar('cop', [.6, .61, .62], null, '서울' + (pool.length + 1) + '0 ' + (1120 + pool.length * 7), .1); scene.add(m.g); pool.push(c = { m }); }
  let s, v, lat, st; if (kind === 'wait') { s = P.s + rnd(430, 540); at(J, s, o1); if (o1.k === 3 || o1.jd < 6 || !J.loop && s > J.len - RUN - 200 || K.blk && Math.abs(K.blk.s - s) < 160) return; lat = o1.h - 1.35; v = 0; st = 'wait'; } else { s = P.s - rnd(70, 105); if (!J.loop && s < 8) return; at(J, s, o1); lat = J.two ? o1.h * .5 : 0; v = P.v + 12; st = 'chase'; }
  Object.assign(c, { on: true, s, v, lat, vl: 0, st, hp: .85 + .13 * K.heat + (S.hard ? .2 : 0), fly: null, ph: rnd(0, 9), role: 'ram', rt: rnd(3, 5), sd: Math.random() < .5 ? 1 : -1, slam: 0, wd: 0, cool: rnd(.8, 1.6), ht: 0, sl: 0, th: 0, br: 0, far: 0, off: srnd(1), eye: Math.random(), pw: 0, x: 0, y: 0, z: 0 }); c.m.g.visible = true; mend(c.m); cops.push(c); if (!K.n++) { say('순찰차가 붙었다', '차체가 다 깎이면 잡힌다'); } else pop('순찰차 합류'); return c;
}
/* 바리케이드: 순찰차를 가로로 세우고 한 곳만 비워 둔다 */
function block() {
  const J = S.J, end = goalOf(J) - 320; for (let s = Math.max(K.nb, P.s + 660); s < P.s + 1150; s += 20) { if (s > end) { K.nb = 1e9; return; } let ok = true; for (let q = -150; q <= 60 && ok; q += 10) { at(J, s + q, o1); if (Math.abs(o1.kap) > .0042 || o1.k === 3 || Math.abs(q) < 40 && o1.jd < 14) ok = false; } if (!ok) continue;
    at(J, s, o1); const h = o1.h, gw = K.heat > 3 ? 6.0 : 6.8, lo = J.two ? -h * .35 : -h + gw / 2 + .6, g = rnd(lo, h - gw / 2 - .6), B = { s, gap: g, gw, h, done: 0, cars: [] };
    for (let i = tr.length - 1; i >= 0; i--) { const c = tr[i]; if (!c.pk && c.s > s - 260 && c.s < s + 320) tr.splice(i, 1); }
    for (const [a, b] of [[-h + .3, g - gw / 2], [g + gw / 2, h - .3]]) { const w = b - a; if (w < 1.9) continue; const n = Math.max(1, Math.round(w / 5.1)); for (let i = 0; i < n; i++) { const m = a + w * (i + .5) / n, up = w / n < 3.8; const c = { s: s + srnd(1), lat: m, dir: 1, k: 'cop', col: [.6, .61, .62], v: 0, i: S.copT, ds: s - P.s, fly: null, br: 0, li: 0, pk: 1, an: up ? srnd(.2) : (Math.random() < .5 ? 1 : -1) * rnd(1.25, 1.5), bk: B, up }; tr.push(c); B.cars.push(c); } }
    K.blk = B; K.nb = s + rnd(1700, 2400) - K.heat * 110; say('앞에 바리케이드', '틈으로 빠지거나 니트로로 날려버린다'); return; }
  K.nb = P.s + 760;
}
export const noSpawn = s => K.blk && s > K.blk.s - 170 && s < K.blk.s + 60;
/* ---------- 한 순간 ---------- */
export function step(dt) {
  const J = S.J, on = S.st === 'race'; K.hit = Math.max(0, K.hit - dt * 2.5); K.quiet += dt; if (on && K.quiet > 4) K.hp = Math.min(1, K.hp + dt * .012);
  if (on) { // 수배 단계: 갈수록, 부술수록 오른다
    const f = clamp((P.s - J.start) / (goalOf(J) - J.start), 0, 1), h = clamp(1 + f * 3.2 + K.kills * .14 + (S.hard ? .5 : 0), 1, 5); if (Math.floor(h) > K.heat) { K.heat = Math.floor(h); pop('수배 ' + K.heat + '단계'); AU.sfx('clank', .5, .7); } K.hx = h;
    K.sp -= dt; if (K.sp < 0 && cops.filter(c => !c.fly).length < (K.hx < 1.35 ? 1 : MAX[K.heat] + XT[S.lv])) { spawn(Math.random() < .42 && K.n ? 'wait' : 'back'); K.sp = (rnd(1.8, 4) - K.heat * .25) * [1.4, 1, .75, .55][S.lv]; }
    if (K.heat >= 2 && !K.blk && P.s > K.nb - 900) block();
  }
  if (K.blk) { const B = K.blk; if (!B.done && P.s > B.s + 1) { B.done = 1; if (!B.hit) { P.nosT = Math.min(1, P.nosT + .3); pop('바리케이드 통과'); AU.sfx('whoosh', 1, 1); } } if (P.s > B.s + 110) K.blk = null; }
  // 둘러싸여 멈추면 바로 위험하다
  let cl = 0; for (const c of cops) if (!c.fly && Math.abs(c.s - P.s) < 16) cl++; K.tight = cl && P.v < 9 && on && S.t > 5 ? K.tight + dt : 0; if (K.tight > .8) hurt(dt * .16, '포위');
  for (let i = cops.length - 1; i >= 0; i--) { const c = cops[i]; if (c.fly) fly(c, dt); else drive(c, dt); if (!c.on) { c.m.g.visible = false; cops.splice(i, 1); } }
  lights();
}
function drive(c, dt) {
  const J = S.J; at(J, c.s, o1); const gap = c.s - P.s, i = Math.floor(mod(c.s + c.v * .12, J.len) / J.ds) % J.n, L = o1.h - 1.02, on = S.st === 'race'; c.ph += dt; c.ht -= dt; c.cool -= dt; c.rt -= dt; if (!dt) return;
  if (c.st === 'wait') { if (gap < 60 + P.v * 1.1) { c.st = 'chase'; c.v = 6; c.role = 'side'; c.rt = 6; } if (gap < -20) c.st = 'chase'; }
  let tg = -16, tl = 0, mx = 9 + K.heat * 1.6 + (S.hard ? 3 : 0);
  if (c.st !== 'wait') {
    if (c.rt < 0) { const r = Math.random(); c.role = K.heat >= 3 && r < .22 ? 'front' : r < .62 ? 'side' : 'ram'; c.rt = rnd(4.5, 7.5); c.slam = c.wd = 0; at(J, P.s, o2); const room = q => q > 0 ? o2.h - P.lat : P.lat + o2.h; c.sd = room(c.sd) > 3.6 ? c.sd : -c.sd; for (const e of cops) if (e !== c && !e.fly && e.role === 'side' && c.role === 'side' && e.sd === c.sd) c.sd = -c.sd; }
    const dl = c.lat - P.lat, rm = c.sd > 0 ? o1.h - P.lat : P.lat + o1.h; if (c.role === 'side' && rm < 3.1 && c.cool > 0) c.sd = -c.sd;
    if (!on) { tg = K.bust ? -9 - cops.indexOf(c) * 5 : -40; tl = K.bust ? P.lat + c.sd * 2.6 : c.off * 3; }
    else if (c.role === 'side') { tg = .2 + c.off * .5; tl = P.lat + c.sd * 2.85; if (c.slam > 0) { c.slam -= dt; tl = P.lat - c.sd * 1.5; if (c.slam <= 0) c.cool = rnd(1.5, 2.9) - K.heat * .16; } else if (c.wd > 0) { c.wd -= dt; tl = P.lat + c.sd * 3.5; if (c.wd <= 0) c.slam = .62; } else if (c.cool < 0 && Math.abs(gap) < 2.6 && Math.abs(dl) < 3.9) c.wd = .34; }
    else if (c.role === 'ram') { tg = c.cool < 0 ? -2 : -15 - c.off * 4; tl = P.lat + c.off * .5; if (c.cool < 0 && gap > -16) mx += 7; }
    else { tg = c.cool < 0 ? 5 : 19; tl = P.lat * .7 + c.off; if (c.cool < -1.6) c.cool = rnd(2, 3.4); }
    if (gap < -24) mx += sst(-24, -130, gap) * 20;
  } else tl = c.lat;
  // 앞길: 일반 차와 바리케이드를 피한다(가끔은 못 보고 받는다)
  if (c.st !== 'wait') for (const t of tr) { if (t.fly) continue; const ds = t.s - c.s, cv = c.v - t.v * t.dir; if (t.pk) { if (ds > -3 && ds < Math.max(60, c.v * 1.6)) { const w = t.bk.gw / 2 - 1.3; tl = clamp(tl, t.bk.gap - w, t.bk.gap + w); } } else if (ds > -4 && ds < Math.max(22, cv * (c.eye < .3 ? .55 : 1.5)) && Math.abs(t.lat - tl) < 2.5) { const a = t.lat - 3, b = t.lat + 3; tl = b > L || Math.abs(a - c.lat) < Math.abs(b - c.lat) && a > -L ? a : b; } }
  for (const e of cops) { if (e === c || e.fly) continue; const ds = e.s - c.s; if (Math.abs(ds) < 5.5 && Math.abs(e.lat - c.lat) < 2.3) { tl = e.lat + (c.lat >= e.lat ? 2.6 : -2.6); if (ds > 0 && Math.abs(e.lat - c.lat) < 1.5) mx = Math.min(mx, 0); } }
  // 속도
  let vt = 0; if (c.st !== 'wait') { const k = 1.02 + .02 * K.heat + S.lv * .025, rb = 1 + .34 * sst(12, 150, -gap), cap = Math.min(J.v[i] * (.36 + .86 * k) * rb, (85 + K.heat * 1.8) * S.rk * rb); vt = clamp(P.v + clamp((tg - gap) * .9, -13, mx), 0, cap); if (on && gap < -14) vt = Math.max(vt, Math.min(cap, 22)); }
  const a = clamp((vt - c.v) * 3.2, -19, 14.5 + sst(30, 0, c.v) * 6); c.br = a < -4 ? 1 : 0; c.v = Math.max(0, c.v + a * dt);
  tl = clamp(tl, -L, L); const vl = clamp((tl - c.lat) * (c.slam > 0 ? 6 : 2.1), c.slam > 0 ? -8.5 : -6.5, c.slam > 0 ? 8.5 : 6.5) * sst(1, 14, c.v); c.vl += (vl - c.vl) * ex(c.pw > 0 ? 1.4 : c.slam > 0 ? 9 : 5, dt); c.pw -= dt; c.lat += c.vl * dt;
  if (Math.abs(c.lat) > L) { const q = Math.sign(c.lat), im = c.vl * q; c.lat = q * L; if (im > 4 && c.pw > -.2) { c.hp -= .30 + im * .05; fx.spark(c.x - o1.tz * q, c.y + .5, c.z + o1.tx * q, c, 22, -q); AU.sfx('crash', near(gap) * .8, 1.1, clamp(q, -.7, .7), .1); if (c.hp <= 0) return kill(c, q * -6, true); } c.vl = -im * q * .25; }
  c.s += c.v * dt / Math.max(.6, 1 - c.lat * o1.kap); if (!J.loop) c.s = clamp(c.s, 6, J.len - 10);
  if (dt && c.st !== 'wait') { c.far = gap < -260 ? c.far + dt : 0; if (c.far > 5 || gap < -430) { c.on = false; return; } } else if (gap < -90) { c.on = false; return; }
  // 일반 차·바리케이드와 부딪힌다
  for (const t of tr) { if (t.fly) continue; const ds = t.s - c.s, dl = t.lat - c.lat, pk = t.pk && !t.up; if (Math.abs(ds) < (pk ? 3 : t.i.L / 2 + 2) && Math.abs(dl) < (pk ? 2.9 : t.i.w + .85)) { launch(t, (c.v - t.v * t.dir) * .45, (Math.sign(dl) || 1) * rnd(6, 11), .8); if (t.bk) t.bk.hit = t.bk.hit || 0; c.hp -= .55; c.v *= .72; c.vl -= Math.sign(dl) * 4; fx.spark(c.x + Math.sin(c.th) * 2, c.y + .6, c.z - Math.cos(c.th) * 2, c, 20, 0); AU.sfx('crash', near(gap) * .8, 1, 0, .1); if (c.hp <= 0) return kill(c, -Math.sign(dl) * 5, Math.abs(gap) < 170); } }
  if (on || K.bust) touch(c, dt);
  if (c.hp < .5 && Math.random() < dt * 26) fx.puff(c.x + Math.sin(c.th) * 1.7, c.y + .9, c.z - Math.cos(c.th) * 1.7, 1, { vx: Math.sin(c.th) * c.v * .6, vz: -Math.cos(c.th) * c.v * .6, vy: 1.6, s: .5, e: 2.6, a: .26, l: .8 });
  at(J, c.s, o1); c.x = o1.x - o1.tz * c.lat; c.z = o1.z + o1.tx * c.lat; c.y = o1.y; c.th = Math.atan2(o1.tx, -o1.tz) + (c.v > 3 ? Math.atan2(c.vl, c.v) : 0) + (c.st === 'wait' ? .12 : 0); const sl = clamp(o1.kap * c.v * c.v / 24, -1, 1); c.sl += ((Math.abs(sl) > .7 ? sl * .28 : sl * .04) + (c.pw > 0 ? Math.sin(c.pw * 16) * .22 : 0) - c.sl) * ex(5, dt);
  place(c.m, c.x, c.y, c.z, c.th, c.sl, clamp(-o1.kap * c.v * c.v * .0022 - c.vl * .008, -.08, .08), clamp(a * .0014, -.03, .02), dt, c.lat, c.s, c.v, c.br, clamp(o1.kap * 5 + c.vl * .02, -.3, .3)); c.m.m.uniforms.uBlur.value = clamp(Math.abs(P.v - c.v) / Math.max(20, P.v), .04, .7);
}
const near = g => 1 - sst(10, 160, Math.abs(g));
/* 플레이어와 맞닿음: 옆으로 더 세게 미는 쪽이 이긴다 */
function touch(c, dt) {
  const J = S.J, ds = c.s - P.s, dl = c.lat - P.lat; if (Math.abs(ds) > L4 || Math.abs(dl) > W2) return; at(J, P.s, o2); const sd = Math.sign(dl) || 1, pl = W2 - Math.abs(dl), rx = -o2.tz * sd, rz = o2.tx * sd, on = S.st === 'race';
  if (P.ram > 0 && on && ds > -2.6) { kill(c, sd * rnd(5, 11), true, 1); return; }
  if (Math.abs(ds) < 3.5) {
    const vp = P.v * Math.sin(wrap(P.th - Math.atan2(o2.tx, -o2.tz))) * sd, vc = -c.vl * sd, toward = P.st * sd; P.lat -= sd * pl * .5; c.lat += sd * pl * .5; P.x = o2.x - o2.tz * P.lat; P.z = o2.z + o2.tx * P.lat; if (c.ht > 0 || !on) return; c.ht = .42;
    const pw = Math.max(0, vp) + (toward > .25 ? 2.2 + toward * 4 : 0) + (P.nos && (toward > .1 || vp > .8) ? 3.5 : 0) + (P.dr && toward > 0 ? 4 : 0);
    fx.spark(P.x + rx, P.y + .5, P.z + rz, P, 16, -sd); dentP(sd, 0, .08); dentC(c, -sd, 0, .12); camS.k = Math.min(.9, camS.k + .20); AU.sfx('crash', .55, 1.15, sd * .6, .1); AU.thump(100, 45, .16, .5);
    if (pw > 2.4 && pw > vc * .55) { c.hp -= .20 + pw * .062; c.vl = sd * (4.5 + pw * .85); c.pw = .9; c.slam = c.wd = 0; c.cool = rnd(1.4, 2.4); P.nosT = Math.min(1, P.nosT + .05); if (c.hp <= 0) kill(c, sd * (6 + pw * .6), true); }
    else { hurt(.062 + Math.min(.035, vc * .005), '몸싸움'); P.th -= sd * .030; P.lat -= sd * .25; P.v *= .988; c.vl = sd * 2.5; c.slam = 0; c.cool = rnd(1.7, 3) - K.heat * .15; }
  } else if (ds < 0) { const d = c.v - P.v; if (d > 0) { P.v += d * .22; c.v = P.v - 3; if (c.ht <= 0 && on) { c.ht = .8; c.cool = rnd(2, 3.4) - K.heat * .15; hurt(.045, '추돌'); dentP(dl * .4, 1, .11); dentC(c, -dl * .4, -1, .1); camS.k = Math.min(.9, camS.k + .30); P.th += srnd(.03); AU.sfx('crash', .6, 1, 0, .1); AU.thump(95, 40, .2, .6); fx.spark(P.x - Math.sin(P.th) * 2.2, P.y + .5, P.z + Math.cos(P.th) * 2.2, P, 12, 0); } } }
  else { const d = P.v - c.v; if (d > 0) { if (d > 12 || P.nos && d > 4) { P.v = Math.max(P.v * .95, c.v); hurt(.02, '추돌'); kill(c, srnd(8), true); } else { P.v -= d * .30; c.v += d * .75; dentP(dl * .4, -1, .02); dentC(c, 0, 1, .03); if (c.ht <= 0) { c.ht = .5; c.hp -= .12 + d * .035; AU.sfx('crash2', .7, 1, 0, .1); camS.k = Math.min(.8, camS.k + .14); fx.spark(P.x + Math.sin(P.th) * 2.2, P.y + .5, P.z - Math.cos(P.th) * 2.2, P, 8, 0); if (c.hp <= 0) kill(c, srnd(6), true); } } } }
}
/* 날아가던 차에 맞은 순찰차 */
export function bowl(f) { for (const c of cops) if (!c.fly && c.st !== 'wait' && Math.hypot(c.x - f.x, c.z - f.z) < 3.7 && Math.abs(f.y - c.y) < 1.9) { kill(c, srnd(9), true); return; } }
function kill(c, side, mine, nb) {
  dentC(c, srnd(.8), -1, .6); dentC(c, srnd(.8), 1, .5); dentC(c, Math.sign(side) || 1, 0, .6); if (nb) { dentP(srnd(.4), -1, .04, .82); } at(S.J, c.s, o3); const big = rnd(.8, 1.25); c.fly = { t: 0, x: c.x, y: c.y, z: c.z, th: c.th + c.sl, r: 0, p: 0, vx: o3.tx * c.v * .82 - o3.tz * side, vz: o3.tz * c.v * .82 + o3.tx * side, vy: 3.8 * big, wy: srnd(3.4), wr: (Math.sign(side) || 1) * rnd(3, 6.5) * big, wp: srnd(1.4), n: 0 }; if (nb) { const f = c.fly, V = P.v * rnd(1, 1.14); f.vx = o3.tx * V - o3.tz * side; f.vz = o3.tz * V + o3.tx * side; f.vy = rnd(6.5, 10.5); f.wr = (Math.sign(side) || 1) * rnd(4.5, 9); f.wp = srnd(4); f.b = 1; boom(c.x, c.y, c.z, 0, [.6, .61, .62]); takedown(c, '순찰차'); } fx.spark(c.x, c.y + .6, c.z, c, 34, 0); AU.sfx('crash', near(c.s - P.s), .85); AU.sfx('clank', near(c.s - P.s) * .8, .9); AU.thump(75, 28, .42, near(c.s - P.s));
  if (mine) { K.kills++; P.nosT = Math.min(1, P.nosT + (nb ? .12 : .34)); K.hp = Math.min(1, K.hp + .13); S.slow = nb ? .12 : .30; pop('순찰차 격파', K.kills, nb); if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { } } K.sp = Math.max(K.sp, 1.3);
}
export function fly(c, dt) {
  const J = S.J, f = c.fly; f.t += dt; f.vy -= 14 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; const V = Math.hypot(f.vx, f.vz); at(J, c.s, o2); c.s += (f.vx * o2.tx + f.vz * o2.tz) * dt; at(J, c.s, o2); let lat = (f.x - o2.x) * -o2.tz + (f.z - o2.z) * o2.tx; const lim = o2.h - .95; if (Math.abs(lat) > lim) { const q = Math.sign(lat), vn = (f.vx * -o2.tz + f.vz * o2.tx) * q; f.x -= -o2.tz * (lat - q * lim); f.z -= o2.tx * (lat - q * lim); if (vn > 0) { f.vx += o2.tz * q * vn * 1.35; f.vz -= o2.tx * q * vn * 1.35; if (vn > 3) fx.spark(f.x, f.y + .5, f.z, { th: f.th, v: V }, 14, -q); } lat = q * lim; } c.lat = lat;
  if (f.y <= o2.y) { f.y = o2.y; if (f.vy < -3) { fx.spark(f.x, f.y + .2, f.z, { th: Math.atan2(f.vx, -f.vz), v: V }, 14, 0); AU.sfx('crash2', near(c.s - P.s) * .6, .9, 0, .12); } f.vy = Math.abs(f.vy) * .26; const k = Math.exp(-dt * 1.5); f.vx *= k; f.vz *= k; f.wr *= Math.exp(-dt * 5); f.wp *= Math.exp(-dt * 6); f.wy *= Math.exp(-dt * 1.4); if (V > 6 && Math.random() < dt * 40) fx.spark(f.x, f.y + .15, f.z, { th: Math.atan2(f.vx, -f.vz), v: V * .7 }, 2, 0); }
  f.th += f.wy * dt; f.r += f.wr * dt; f.p += f.wp * dt; const k = f.y <= o2.y + .02 ? ex(3.5, dt) : 0; const Q = c.rv ? 6.283185 : Math.PI; f.r += (Math.round(f.r / Q) * Q - f.r) * k; if (c.rv && f.t > 1.3) f.th += wrap(Math.atan2(o2.tx, -o2.tz) - f.th) * ex(4, dt); f.p += -f.p * k * 1.5; const up = Math.abs(Math.sin(f.r)) * .95 + (Math.cos(f.r) < 0 ? 1.45 * -Math.cos(f.r) : 0); c.x = f.x; c.y = f.y; c.z = f.z; c.th = f.th; c.v = V; place(c.m, f.x, f.y + up, f.z, f.th, 0, 0, 0, dt, lat, c.s, V * .3, 1, 0); c.m.g.rotation.set(f.p, -f.th, f.r); c.m.m.uniforms.uBlur.value = clamp(Math.abs(P.v - V) / Math.max(20, P.v), .1, 1);
  if (f.t > .1 && f.t < 2.6 && Math.random() < dt * 30) fx.puff(f.x, f.y + .8, f.z, 1, { vx: f.vx * .5, vz: f.vz * .5, vy: 1.8, s: .8, e: 3.6, a: .30, l: 1.1 }); if (f.t > 4.5 || c.s < P.s - 60) c.on = false;
}
/* ---------- 불빛과 사이렌 ---------- */
function lights() {
  const t = U.uTime.value * 2.1, L = [], q = (x, y, z, d) => L.push([x, y, z, d]); for (const c of cops) if (!c.fly || c.fly.t < 1.4) q(c.x, c.y + 1.7, c.z, Math.hypot(c.x - P.x, c.z - P.z)); let nd = 1e9, pan = 0; for (const c of cops) { if (c.fly) continue; const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < nd) { nd = d; pan = clamp((c.lat - P.lat) / 6, -.8, .8); } }
  if (K.blk) for (const c of K.blk.cars) if (!c.fly && c.x !== undefined) { const d = Math.hypot(c.x - P.x, c.z - P.z); q(c.x, c.y + 1.8, c.z, d); if (d < 260 && d * 1.6 < nd) { nd = d * 1.6; pan = 0; } }
  L.sort((a, b) => a[3] - b[3]); const w = Math.sin(t * 6.283), r = sst(-.35, .35, w), b = 1 - r; for (let i = 0; i < 4; i++) { const e = L[i], p = U.uPL.value[i], c = U.uPC.value[i]; if (!e || e[3] > 240) { p.set(0, -1e5, 0, 1); c.set(0, 0, 0); continue; } const o = i & 1; p.set(e[0], e[1] + .8, e[2], 21); const R = o ? b : r, B = o ? r : b; c.set(2.3 * R + .04 * B, .06 * R + .32 * B, .04 * R + 2.9 * B); }
  K.near = nd; const a = sst(46, 5, nd) * (S.st === 'race' || K.bust ? 1 : 0); K.fl[0] = r * a; K.fl[1] = b * a; AU.siren(S.mute ? 0 : .055 * (1 - sst(6, 190, nd)) * (S.st === 'grid' ? 0 : 1), pan, K.heat >= 4 ? 1 : 0);
}
export function off() { for (const c of pool) { c.on = false; c.m.g.visible = false; } cops.length = 0; K.blk = null; K.fl[0] = K.fl[1] = 0; for (let i = 0; i < 4; i++) { U.uPL.value[i].set(0, -1e5, 0, 1); U.uPC.value[i].set(0, 0, 0); } AU.siren(0, 0, 0); }
