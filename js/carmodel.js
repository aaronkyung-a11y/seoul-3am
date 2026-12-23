/* 자동차: 옆선·폭·지붕선 곡선에서 차체 곡면을 뽑아낸다. 모두 이 게임을 위해 지은 가상의 차 */
import * as T from './three.min.js';
import { makeMat } from './world.js';
import { Build } from './solid.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// 단조 3차 보간
function curve(P) { const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]); return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; }
/* 앞이 -z. 단위 m */
export const SPEC = {
  // 낮고 넓은 미드십
  tora: { z0: -2.26, z1: 2.22, zf: -1.36, zr: 1.36, R: .335, tw: .30, top: [[-2.26, .52], [-1.9, .65], [-1.25, .755], [-.80, .815], [-.10, 1.105], [.25, 1.135], [.62, 1.10], [1.25, .985], [1.85, .935], [2.12, .955], [2.22, .94]], deck: [[-2.26, .52], [-1.25, .745], [-.6, .81], [.4, .86], [1.3, .925], [2.22, .94]], sh: [[-2.26, .49], [-1.85, .69], [-1.36, .795], [-.7, .765], [.2, .80], [.9, .875], [1.36, .915], [1.9, .90], [2.22, .87]], w: [[-2.26, .72], [-2.05, .87], [-1.6, .955], [-1.3, .965], [-.55, .915], [.2, .925], [.9, .985], [1.4, 1.0], [1.95, .97], [2.22, .915]], roof: .54, sill: .15, gl: [-.77, -.07, .52, 1.42], sg: [-.62, .92], tail: 0, wing: 'duck' },
  // 긴 보닛 GT
  geum: { z0: -2.38, z1: 2.26, zf: -1.46, zr: 1.40, R: .355, tw: .29, top: [[-2.38, .58], [-2.0, .72], [-1.2, .83], [-.55, .90], [.20, 1.235], [.55, 1.265], [.95, 1.23], [1.55, 1.06], [2.05, 1.0], [2.26, .985]], deck: [[-2.38, .58], [-1.2, .82], [-.4, .90], [.7, .93], [1.6, .965], [2.26, .985]], sh: [[-2.38, .56], [-1.95, .72], [-1.46, .83], [-.7, .81], [.3, .85], [1.0, .91], [1.40, .95], [1.95, .935], [2.26, .90]], w: [[-2.38, .72], [-2.18, .87], [-1.75, .945], [-1.4, .955], [-.5, .92], [.4, .925], [1.0, .975], [1.45, .985], [2.0, .95], [2.26, .89]], roof: .57, sill: .17, gl: [-.52, .23, .86, 1.62], sg: [-.36, 1.12], tail: 1, wing: 'lip' },
  // 순찰차(가상): 네 문짝 세단
  cop: { z0: -2.40, z1: 2.34, zf: -1.46, zr: 1.42, R: .35, tw: .27, top: [[-2.40, .64], [-2.05, .80], [-1.2, .90], [-.72, .97], [.02, 1.36], [.45, 1.41], [.95, 1.385], [1.60, 1.13], [2.1, 1.06], [2.34, 1.02]], deck: [[-2.40, .64], [-1.2, .89], [-.5, .96], [.7, .99], [1.7, 1.02], [2.34, 1.02]], sh: [[-2.40, .62], [-1.95, .80], [-1.46, .88], [-.6, .88], [.5, .91], [1.42, .96], [1.95, .955], [2.34, .93]], w: [[-2.40, .74], [-2.2, .87], [-1.75, .93], [-1.4, .94], [-.5, .92], [.5, .925], [1.42, .95], [2.0, .93], [2.34, .88]], roof: .60, sill: .19, gl: [-.69, .05, .92, 1.66], sg: [-.52, 1.22], tail: 1, wing: '', police: 1 },
  // 각진 전기 해치
  volt: { z0: -2.12, z1: 2.12, zf: -1.38, zr: 1.40, R: .36, tw: .28, top: [[-2.12, .66], [-1.85, .80], [-1.2, .90], [-.85, .96], [-.12, 1.375], [.35, 1.42], [1.1, 1.385], [1.62, 1.29], [1.98, 1.04], [2.12, .98]], deck: [[-2.12, .66], [-1.2, .89], [-.6, .95], [.8, .98], [1.7, 1.0], [2.12, .98]], sh: [[-2.12, .64], [-1.8, .80], [-1.38, .88], [-.6, .87], [.5, .91], [1.40, .96], [1.9, .95], [2.12, .92]], w: [[-2.12, .76], [-1.95, .88], [-1.6, .95], [-1.3, .955], [-.4, .925], [.5, .93], [1.4, .97], [1.9, .94], [2.12, .89]], roof: .61, sill: .18, gl: [-.83, -.10, 1.55, 1.98], sg: [-.66, 1.42], tail: 2, wing: 'roof' }
};
export function surface(S) {
  const top = curve(S.top), deck = curve(S.deck), sh = curve(S.sh), wd = curve(S.w), wy = S.R + .005;
  const arch = z => { let y = S.sill + .035 * sst(S.z1 - .9, S.z1, z) * 3 + .03 * sst(S.z0 + .8, S.z0, z) * 3; for (const c of [S.zf, S.zr]) { const d = z - c, r = S.R + .042; if (Math.abs(d) < r) y = Math.max(y, wy + Math.sqrt(r * r - d * d)); } return y; };
  const pts = z => {
    const t = top(z), dk = deck(z), ys = sh(z), w = wd(z), y0 = arch(z), c = clamp((t - dk) / .22, 0, 1), wr = S.roof * (1 - .10 * sst(S.gl[2], S.gl[3], z)) * c + w * .56 * (1 - c), wg = w * (.80 + .02 * c), by = Math.min(dk + .012, t - .004);
    const lo = Math.max(y0 + .015, Math.min(ys - .13, y0 + .20)), mid = Math.max(y0 + .02, (ys * .55 + lo * .45));
    return [[0, t], [wr * .5, t - .006 - .01 * (1 - c)], [wr * .86, t - .022 - .012 * (1 - c)], [wr, t - .060 * c - .022 * (1 - c)], [wr + (wg - wr) * .55, (t - .06 * c) + (by - t + .06 * c) * .52 + .012 * c], [wg, by], [w * .945, Math.min(ys, by + .02) + .002], [w * .995, Math.max(ys - .075, y0 + .025)], [w * .972, mid], [w * .992, lo], [w * .945, y0]];
  };
  const at = (z, u) => { const P = pts(z), n = P.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(u))), f = u - i, p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]], k = i === 5 || i === 6 ? .7 : .5, h = (a, b, c, d) => { const m0 = (c - a) * k, m1 = (d - b) * k, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c + (f3 - f2) * m1; }; let x = h(p[0][0], p[1][0], p[2][0], p[3][0]), y = h(p[0][1], p[1][1], p[2][1], p[3][1]); if (i === 0) x = Math.max(0, x); return [x, Math.max(y, Math.min(P[n][1], P[n - 1][1]) * .999), z]; };
  return { at, top, sh, wd, deck, arch };
}
/* 부위 번호(aK): 0 도장, 1 검은 플라스틱, 2 유리, 3 빨간 등, 4 흰 등, 5 고무, 6 휠, 7 금속, 8 번호판, 9 주황등 */
class Geo { constructor() { this.p = []; this.n = []; this.k = []; this.i = []; } v(p, n, k, a = 0, b = 0, c = 0) { this.p.push(...p); this.n.push(...n); this.k.push(k, a, b, c); return this.p.length / 3 - 1; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('aN', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(this.k), 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
  quad(a, b, c, d, k, x = [0, 0, 0]) { const u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); const o = [a, b, c, d].map(p => this.v(p, n, k, ...x)); this.i.push(o[0], o[1], o[2], o[0], o[2], o[3]); }
  box(x, y, z, w, h, d, k, tx = 1, tz = 1, e = [0, 0, 0]) { const a = w / 2, c = d / 2, A = a * tx, D = c * tz, p = [[x - a, y, z - c], [x + a, y, z - c], [x + a, y, z + c], [x - a, y, z + c], [x - A, y + h, z - D], [x + A, y + h, z - D], [x + A, y + h, z + D], [x - A, y + h, z + D]], f = (i, j, q, l) => this.quad(p[i], p[j], p[q], p[l], k, e); f(3, 2, 6, 7); f(1, 0, 4, 5); f(2, 1, 5, 6); f(0, 3, 7, 4); f(7, 6, 5, 4); f(0, 1, 2, 3); }
  strip(L, R, k, e = 0) { for (let i = 1; i < L.length; i++) this.quad(L[i - 1], R[i - 1], R[i], L[i], k, [e, 0, 0]); }
  lathe(cx, cy, cz, pr, seg, k, sx = 1) { const rows = pr.map(([r, x, kk], a) => { const b = pr[Math.max(0, a - 1)], c = pr[Math.min(pr.length - 1, a + 1)], dr = c[0] - b[0], dx = c[1] - b[1], l = Math.hypot(dr, dx) || 1, o = []; for (let s = 0; s <= seg; s++) { const t = s / seg * 6.28318, C = Math.cos(t), S = Math.sin(t); o.push(this.v([cx + x * sx, cy + r * S, cz + r * C], [dr / l * -sx, dx / l * S, dx / l * C], kk ?? k, t, r, 0)); } return o; }); for (let a = 0; a < rows.length - 1; a++) for (let s = 0; s < seg; s++) { const p = rows[a][s], q = rows[a][s + 1], r = rows[a + 1][s + 1], t = rows[a + 1][s]; sx > 0 ? this.i.push(p, r, q, p, t, r) : this.i.push(p, q, r, p, r, t); } }
}
export function hero(id) {
  const S = SPEC[id], F = surface(S), G = new Geo(), NZ = 74, NU = 34, U = []; for (let i = 0; i <= NU; i++) U.push(10 * i / NU);
  const Z = []; for (let i = 0; i <= NZ; i++) { const t = i / NZ; Z.push(S.z0 + (S.z1 - S.z0) * (t + .035 * Math.sin(t * 6.28318) * -1)); } for (const c of [S.zf, S.zr]) for (const d of [-1, 1]) { const r = S.R + .042; let b = 0, m = 9; Z.forEach((z, i) => { const e = Math.abs(z - (c + d * r)); if (e < m) { m = e; b = i; } }); Z[b] = c + d * r * .999; } Z.sort((a, b) => a - b);
  for (const sd of [1, -1]) { const id = []; for (const z of Z) for (const u of U) { const p = F.at(z, u), e = .012, a = F.at(Math.min(S.z1, z + e), u), b = F.at(Math.max(S.z0, z - e), u), c = F.at(z, Math.min(10, u + .12)), d = F.at(z, Math.max(0, u - .12)), A = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], B = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; let n = [B[1] * A[2] - B[2] * A[1], B[2] * A[0] - B[0] * A[2], B[0] * A[1] - B[1] * A[0]]; if (u < .01) n[0] = 0; let l = Math.hypot(...n) || 1; if (n[0] * p[0] + n[1] * .3 < 0 && u > .5 || u <= .5 && n[1] < 0) l = -l; n = n.map(q => q / l); id.push(G.v([p[0] * sd, p[1], z], [n[0] * sd, n[1], n[2]], 0, u, z, 1)); }
    const w = NU + 1; for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < NU; i++) { const a = id[j * w + i], b = id[j * w + i + 1], c = id[(j + 1) * w + i + 1], d = id[(j + 1) * w + i]; sd > 0 ? G.i.push(a, c, b, a, d, c) : G.i.push(a, b, c, a, c, d); } }
  const line = (u, zs, o = 0) => zs.map(z => { const p = F.at(z, u); return [p[0], p[1] + o, p[2]]; });
  // 앞뒤 마감면: 마지막 단면의 윤곽에서 안쪽으로 말아 넣는다
  const cap = (z, dir) => { const N = 20, K = 9, yB = S.sill + (dir > 0 ? .10 : .02), rows = []; for (let k = 0; k <= K; k++) { const v = k / K, r = []; for (let i = -N; i <= N; i++) { const q = Math.abs(i) / N, p = F.at(z, q * 7.1 + .02), y = p[1] + (yB - p[1]) * v, e = 1 - Math.pow(q, 7), b = (dir > 0 ? .062 : .11) * (1 - .55 * p[0] * p[0]) * Math.pow(Math.min(1, v * 5), .5) * (dir > 0 ? 1 : 1 - .25 * v * v) * e; r.push([(i ? p[0] : 0) * Math.sign(i || 1), y, z + dir * b]); } rows.push(r); } for (let k = 0; k < K; k++) for (let i = 0; i < 2 * N; i++) { const a = rows[k][i], b = rows[k][i + 1], c = rows[k + 1][i + 1], d = rows[k + 1][i]; dir > 0 ? G.quad(d, c, b, a, 0, [30, z, 0]) : G.quad(a, b, c, d, 0, [30, z, 0]); } };
  cap(S.z1, 1); cap(S.z0, -1);
  // 바닥, 휠하우스
  G.box(0, S.sill + .02, 0, 1.62, .06, S.z1 - S.z0 - .5, 1); for (const c of [S.zf, S.zr]) for (const sd of [1, -1]) { const w = F.wd(c), r = S.R + .042, L = [], R = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * i / 14, y = S.R + .005 + Math.sin(t) * r, z = c + Math.cos(t) * r; L.push([sd * (w * .955), y, z]); R.push([sd * (w - .42), y, z]); } sd > 0 ? G.strip(R, L, 1) : G.strip(L, R, 1); G.box(sd * (w - .44), S.sill, c, .04, Math.min(.60, F.top(c) - S.sill - .14), r * 2, 1); }
  // 뒤: 가로로 이어진 등, 디퓨저, 배기구, 번호판
  const zb = S.z1, yt = F.top(zb), bz = x => zb + .062 * (1 - .55 * x * x) , wT = F.wd(zb) * .93, row = (y, h, x0, x1, k, e, n = 16, dz = .012) => { const L = [], R = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; L.push([x, y + h, bz(x) + dz]); R.push([x, y, bz(x) + dz + .004]); } G.strip(L, R, k, e); };
  const yl = yt - .155; row(yl - .045, .115, -wT, wT, 1, 0, 24, .002);
  if (S.tail === 0) { row(yl, .020, -wT * .98, wT * .98, 3, 1, 26, .014); for (const s of [1, -1]) for (let i = 0; i < 4; i++) row(yl - .030, .062, s * (wT * .60 + i * .088), s * (wT * .60 + i * .088 + .058), 3, 1.0, 3, .012); }
  else if (S.tail === 1) { for (const s of [1, -1]) { row(yl + .036, .020, s * wT * .34, s * wT * .97, 3, 1, 10, .014); row(yl - .036, .020, s * wT * .34, s * wT * .97, 3, 1, 10, .014); row(yl - .036, .092, s * wT * .92, s * wT * .97, 3, 1, 2, .014); } row(yl + .001, .008, -wT * .34, wT * .34, 3, .5, 8, .014); }
  else { for (let i = -11; i <= 11; i++) row(yl - .012, .046, (i - .36) * wT / 11.6, (i + .36) * wT / 11.6, 3, 1, 2, .014); }
  row(yl - .215, .115, -.265, .265, 8, 0, 2, .016); // 번호판
  G.box(0, S.sill - .01, zb - .16, 1.56, .19, .44, 1, .96, .9); for (let i = -3; i <= 3; i++) G.box(i * .17, S.sill - .045, zb - .06, .018, .20, .34, 1); row(S.sill + .02, .022, -.12, .12, 3, .9, 3, .09);
  for (const s of [1, -1]) for (const q of S.tail === 2 ? [] : S.tail === 1 ? [0, .15] : [0]) { const x = s * (.50 + q); G.lathe(x, S.sill + .125, zb + .07, [[.062, 0], [.062, .0]], 14, 7); const n = 16, R1 = [], R2 = [], R3 = []; for (let i = 0; i <= n; i++) { const t = i / n * 6.28318, c = Math.cos(t), v = Math.sin(t); R1.push([x + c * .064, S.sill + .125 + v * .052, zb - .05]); R2.push([x + c * .064, S.sill + .125 + v * .052, zb + .085]); R3.push([x + c * .05, S.sill + .125 + v * .040, zb + .03]); } G.strip(R2, R1, 7); G.strip(R3, R2, 7); for (let i = 1; i <= n; i++) G.quad([x, S.sill + .125, zb + .028], R3[i - 1], R3[i], [x, S.sill + .125, zb + .028], 1); }
  // 앞등과 흡기구
  { const zf = S.z0, fz = x => zf - .11 * (1 - .55 * x * x), w = F.wd(zf) * .95, yf = F.top(zf), rw = (y, h, x0, x1, k, e, n = 8, dz = .012, sl = 0) => { const L = [], R = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, yy = y + sl * Math.abs(x); L.push([x, yy, fz(x) - dz]); R.push([x, yy + h, fz(x) - dz + .004]); } G.strip(L, R, k, e); };
    rw(S.sill + .06, (yf - S.sill) * .42, -w * .62, w * .62, 1, 0, 14, .004); for (const s of [1, -1]) { rw(yf - .085, .018, s * w * .42, s * w * .98, 4, 1, 8, .016, .03); rw(yf - .13, .034, s * w * .56, s * w * .93, 4, .8, 6, .014, .03); rw(S.sill + .05, .12, s * w * .70, s * w * .97, 1, 0, 5, .004); } G.box(0, S.sill - .02, zf + .07, 1.5, .03, .34, 1, .98, .96); }
  // 거울, 날개, 옆 치마
  for (const s of [1, -1]) { const zm = S.gl[0] + .20, p = F.at(zm, 5.2); G.box(s * (p[0] + .10), p[1] + .055, zm + .02, .15, .085, .10, 0, .85, .8, [30, 0, 0]); G.box(s * (p[0] + .02), p[1] + .045, zm + .02, .12, .02, .05, 1); G.box(s * (F.wd(.0) * .94), S.sill - .025, .02, .10, .05, S.zr - S.zf - 2 * S.R - .16, 1); }
  if (S.wing === 'duck') { const L = [], R = [], Q = []; for (let i = 0; i <= 14; i++) { const x = (i / 7 - 1) * F.wd(zb) * .90, k = 1 - .35 * Math.pow(Math.abs(i / 7 - 1), 3); L.push([x, yt - .004, zb - .20]); R.push([x, yt + .058 * k, zb + .055]); Q.push([x, yt - .02, zb + .045]); } G.strip(L, R, 1); G.strip(R, Q, 1); G.strip(R, L, 1); }
  if (S.wing === 'lip') { const L = [], R = [], Q = []; for (let i = 0; i <= 14; i++) { const x = (i / 7 - 1) * F.wd(zb) * .86; L.push([x, yt - .004, zb - .14]); R.push([x, yt + .032, zb + .03]); Q.push([x, yt - .02, zb + .03]); } G.strip(L, R, 0, 30); G.strip(R, Q, 0, 30); }
  if (S.wing === 'roof') { const z = S.gl[3] - .30, y = F.top(z), L = [], R = [], Q = []; for (let i = 0; i <= 10; i++) { const x = (i / 5 - 1) * .60; L.push([x, y - .03 * x * x, z]); R.push([x, y + .01 - .03 * x * x, z + .32]); Q.push([x, y - .03 - .03 * x * x, z + .29]); } G.strip(L, R, 1); G.strip(R, Q, 1); }
  if (S.police) { // 경광등과 글자
    const zt = .34, y = F.top(zt); for (const [x, e] of [[-.33, 0], [.33, 1]]) G.box(x, y + .015, zt, .52, .11, .27, 11, .94, .8, [e, 0, 0]); G.box(0, y + .012, zt, .15, .09, .25, 1); G.box(0, y - .004, zt, 1.2, .02, .30, 1);
    for (const sd of [1, -1]) for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const q = (a, b) => { const z = -.36 + a / 8 * .98, u = 6.15 + b / 4 * 2.6, p = F.at(z, u); return [[sd * (p[0] + .010), p[1], z], [sd > 0 ? 1 - a / 8 : a / 8, 1 - b / 4]]; }, A = q(i, j), B = q(i + 1, j), C2 = q(i + 1, j + 1), D2 = q(i, j + 1), n = [sd, .05, 0], id = [A, B, C2, D2].map(t => G.v(t[0], n, 10, t[1][0], t[1][1], 0)); G.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); }
  }
  // 바퀴(따로 돌린다)
  const WG = side => { const g = new Geo(), r = S.R, w = S.tw / 2; g.lathe(0, 0, 0, [[r * .74, -w * .9, 5], [r * .95, -w, 5], [r, -w * .72, 5], [r, w * .72, 5], [r * .95, w, 5], [r * .76, w * .96, 5]], 30, 5, side); g.lathe(0, 0, 0, [[r * .76, w * .96, 6], [r * .72, w * .80, 6], [r * .60, w * .52, 6], [r * .18, w * .46, 6], [.004, w * .56, 6]], 30, 6, side); return g.geo(); };
  return { S, F, body: G.geo(), wR: WG(1), wL: WG(-1), track: F.wd(S.zr) - S.tw / 2 - .015, trackF: F.wd(S.zf) - S.tw / 2 - .02, tail: [[wT * .80, yl, zb + .08], [-wT * .80, yl, zb + .08]], head: [[.72, F.top(S.z0) - .09, S.z0 - .06], [-.72, F.top(S.z0) - .09, S.z0 - .06]], ex: [[.5, S.sill + .125, zb + .1], [-.5, S.sill + .125, zb + .1]] };
}
/* 번호판 */
export function plateTex(t) { const c = document.createElement('canvas'); c.width = 512; c.height = 224; const g = c.getContext('2d'); g.fillStyle = '#e9ecec'; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#1b1d1f'; g.lineWidth = 5; g.strokeRect(5, 5, 502, 102); g.fillStyle = '#17191b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 84px "IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.fillText(t, 256, 62); g.fillStyle = '#fff'; g.font = '400 100px "Black Han Sans","IBM Plex Sans KR","Apple SD Gothic Neo",sans-serif'; g.fillText('경찰', 256, 172); const x = new T.CanvasTexture(c); x.generateMipmaps = true; x.minFilter = T.LinearMipmapLinearFilter; x.anisotropy = 4; x.colorSpace = T.NoColorSpace; return x; }
const FS = /* glsl */`
in vec3 vP;in vec3 vN;in vec3 vL;in vec4 vK;
uniform vec3 uPaint,uPaint2,uFw;uniform vec4 uRd,uRc;uniform float uBr,uSpin,uBlur,uLit,uKind,uNos;uniform sampler2D uPlate;uniform vec4 uCarP;uniform vec3 uCarD;uniform vec4 uGls,uGs; // uRd: s,lat,h,터널
float bx(float f,float a,float b,float w){return clamp((f-a)/w+.5,0.,1.)*clamp((b-f)/w+.5,0.,1.);}
// 가로등·터널등이 차체를 훑고 지나가는 반사
vec3 lampRef(vec3 r,vec3 p){
  float rt=dot(r,uFw),rn=dot(r,vec3(-uFw.z,0.,uFw.x)),pt=dot(p-uRc.xyz,uFw),pn=dot(p-uRc.xyz,vec3(-uFw.z,0.,uFw.x));vec3 c=vec3(0);
  if(uRd.w>.5){if(r.y>.02){float k=(6.6-(p.y-uRc.y))/r.y,a=uRd.x+pt+k*rt,b=(uRd.y+pn+k*rn)/uRd.z;float f=(fract(a/8.)-.5)*8.;c+=vec3(1.,1.02,1.08)*5.5*smoothstep(3.6,1.8,abs(f))*exp(-pow((abs(b)-.52)/.10,2.));}c+=vec3(.10,.105,.11);return c;}
  if(r.y>.03){float k=(9.1-(p.y-uRc.y))/r.y,a=uRd.x+pt+k*rt,b=uRd.y+pn+k*rn,f=(fract(a/34.)-.5)*34.;float w=1.+k*.05;c+=vec3(1.,.72,.42)*9.*exp(-f*f/(2.2*w*w))*(exp(-pow((b-(uRd.z-1.6))/(.75*w),2.))+exp(-pow((b+(uRd.z-1.6))/(.75*w),2.)))*exp(-k*.012);}
  // 길가 불빛이 옆면을 흐른다
  float q=uRd.x+pt+rt/max(abs(rn),.12)*15.;float h=r.y/max(abs(rn),.15);vec2 g=vec2(q*.16+sign(rn)*40.,h*2.6);float n=h21(floor(g*vec2(1.,3.)));float lit=step(.62,n)*smoothstep(.5,.35,abs(fract(g.x)-.5))*smoothstep(.95,.1,h)*step(-.04,r.y)*smoothstep(.12,.45,abs(rn));
  c+=mix(vec3(1.,.55,.22),mix(vec3(.35,.65,1.),vec3(1.,.2,.45),step(.86,n)),step(.76,n))*lit*1.5*uNight;return c;}
vec3 copPaint(float t){return t<.31?vec3(.006,.035,.20):t<.42?vec3(.72,.50,.02):vec3(.60,.61,.62);}
void main(){
  vec3 V=normalize(uCam-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;float k=floor(vK.x+.5);vec3 alb=vec3(.02),em=vec3(0);float rough=.5,metal=0.,coat=0.;
  if(k<.5){
    alb=uPaint;rough=.42;metal=.35;coat=1.;float u=vK.y,z=vL.z,fu=max(fwidth(u),.004),fz=max(fwidth(z),.002);
    if(u<20.){
      float g=0.; // 유리
      g=max(g,bx(u,-9.,2.72,fu)*bx(z,uGls.x+.05,uGls.y-.02,fz));g=max(g,bx(u,-9.,2.55,fu)*bx(z,uGls.z+.03,uGls.w-.03,fz));
      float sl=uGs.x+(5.-u)*.27,sr=uGs.y-(5.-u)*.22;float side=bx(u,3.22,4.80,fu)*bx(z,sl,sr,fz);side*=1.-bx(z,mix(uGs.x,uGs.y,.60)-.02,mix(uGs.x,uGs.y,.60)+.02,fz);g=max(g,side);
      float rim=max(bx(u,3.10,4.95,fu)*bx(z,sl-.03,sr+.04,fz),max(bx(u,-9.,2.95,fu)*bx(z,uGls.x+.02,uGls.y+.01,fz),bx(u,-9.,2.8,fu)*bx(z,uGls.z,uGls.w,fz)));
      if(rim>.5){alb=vec3(.012);metal=0.;rough=.3;}
      if(uKind>2.5&&g<.01&&rim<.5){float bd=smoothstep(7.92,7.98,u);alb=mix(vec3(.60,.61,.62),vec3(.006,.035,.20),bd*step(u,9.));alb=mix(alb,vec3(.72,.50,.02),bx(u,7.62,7.90,fu));metal=0.;}
      // 두 번째 색: 지붕과 옆 아래
      float bl=step(9.02,u);alb=mix(alb,vec3(.014),bl);if(bl>.5){metal=0.;coat=.3;}
      // 문틈, 보닛 선
      float d0=mix(uGs.x,uGs.y,.02),d1=mix(uGs.x,uGs.y,.66);float ln=bx(u,5.3,9.,fu)*(bx(z,d0-.004+(u-7.)*.012,d0+.004+(u-7.)*.012,fz)+bx(z,d1-.004-(u-7.)*.03,d1+.004-(u-7.)*.03,fz));ln+=bx(u,4.62,4.70,fu)*step(z,uGls.x-.05);alb*=1.-.8*clamp(ln,0.,1.);coat*=1.-.8*clamp(ln,0.,1.);
      // 뒤 휀더 흡기구
      if(uKind<.5){float q=length(vec2((z-.86)/.17,(u-7.55+(z-.86)*2.2)/.75));float a=smoothstep(1.,.9,q);alb=mix(alb,vec3(.008),a);coat*=1.-a;metal*=1.-a;float vt=bx(z,1.52,1.92,fz)*bx(abs(vL.x),.12,.34,fwidth(vL.x))*step(.5,fract((z-1.52)*10.))*step(u,3.);alb=mix(alb,vec3(.006),vt);coat*=1.-vt;}
      // 줄무늬
      float st=bx(abs(vL.x),.10,.24,fwidth(vL.x))*step(u,3.4)*step(.5,uPaint2.r+uPaint2.g+uPaint2.b);alb=mix(alb,uPaint2,st*(1.-g)*(1.-rim));
      if(g>.01){alb=mix(alb,vec3(.006,.008,.010),g);metal*=1.-g;rough=mix(rough,.08,g);coat=max(coat,g);}
    }else if(vL.z>0.){float yb=.46+.10*smoothstep(.42,.80,abs(vL.x));float bk=smoothstep(yb+.006,yb-.006,vL.y);float mesh=step(.35,fract(vL.x*34.+floor(vL.y*40.)*.5))*step(.3,fract(vL.y*40.));float gv=bx(abs(vL.x),.52,.86,.01)*bx(vL.y,yb+.03,yb+.085,.006);alb=mix(alb,vec3(.010+.014*mesh),max(bk,gv));metal*=1.-max(bk,gv);coat*=1.-.85*max(bk,gv);}
  }else if(k<1.5){alb=vec3(.016);rough=.55;coat=.12;}
  else if(k<2.5){alb=vec3(.008);rough=.06;coat=1.;}
  else if(k<3.5){float o=.9+uBr*1.7;alb=vec3(.10,.003,.003);em=vec3(1.,.028,.016)*vK.y*o*1.75+vec3(1.,.12,.05)*vK.y*uBr*.5;coat=.4;}
  else if(k<4.5){alb=vec3(.2);em=vec3(.86,.94,1.)*vK.y*uLit*7.;}
  else if(k<5.5){float a=vK.y,r=vK.z;alb=vec3(.022)*(.8+.4*step(.5,fract(a*18.))*(1.-uSpin));rough=.85;}
  else if(k<6.5){ // 휠: 살이 도는 만큼 흐려진다
    float a=vK.y/6.28318*5.,r=vK.z,rr=r/.27;float w=.13+.10*smoothstep(.9,.3,rr);float sp=smoothstep(w+.03,w,abs(abs(fract(a)-.5)-.13));sp=mix(sp,2.*w*1.15,uSpin);float lip=smoothstep(.88,.92,rr),hub=smoothstep(.30,.24,rr);sp=max(sp,max(lip,hub));
    float disc=smoothstep(.80,.78,rr)*smoothstep(.36,.40,rr);alb=mix(mix(vec3(.004),vec3(.10,.10,.105),disc*.8),vec3(.52,.53,.55),sp);float cal=step(.78,fract(vK.y/6.28318+.12))*disc*(1.-sp)*(1.-uSpin);alb=mix(alb,uPaint*.6,cal);em+=vec3(1.,.22,.03)*disc*(1.-sp*.8)*uBr*uSpin*.8;metal=.35*sp;rough=.3;coat=.6*sp;em+=vec3(.05,.045,.04)*sp*uNight;}
  else if(k<7.5){alb=vec3(.38,.37,.36);metal=1.;rough=.28;em+=vec3(1.,.42,.12)*uNos*.6;}
  else if(k<8.5){vec2 q=vec2((vL.x+.265)/.53,clamp((vL.y-uGs.z)/.115,0.,1.)*.49+.505);alb=texture(uPlate,q).rgb;alb*=alb*.8;em+=alb*.35;}
  else if(k<9.5)em=vec3(1.,.45,.05)*vK.y*2.;
  else if(k<10.5){float a=texture(uPlate,vec2(vK.y,vK.z*.48)).a;alb=mix(copPaint(vK.z),vec3(.004,.016,.09),a);rough=.4;coat=.8;metal=0.;if(abs(vK.z-.33)<.02)discard;}
  else{float f=fract(uTime*2.1+uGs.w),r=vK.y<.5?1.:0.;float on=r>.5?step(f,.5):step(.5,f);on*=step(.32,fract(f*8.));alb=r>.5?vec3(.25,.01,.01):vec3(.01,.03,.25);em=(r>.5?vec3(1.,.05,.03):vec3(.07,.20,1.))*(.35+on*11.);coat=.5;}
  float nv=max(dot(N,V),.02);vec3 R=reflect(-V,N);
  vec3 amb=mix(uAmbD,uAmbU,N.y*.5+.5);float q=(fract(uRd.x/34.)-.5)*34.;vec3 lp=uRd.w>.5?vec3(1.)*(.5+.4*N.y):vec3(1.,.72,.42)*uNight*(.10+.95*exp(-q*q*.012)*max(.15,N.y));
  vec3 L=amb*1.5+lp*1.15+uSunCol*max(dot(N,uSunDir),0.)/PI*1.6*(1.-uRd.w)+cityL(vP)*uNight*.35+plights(vP,N)*.34;
  // 뒤따르는 차에게는 플레이어의 전조등이 닿는다
  vec3 dd=vP-uCarP.xyz;float fa=dot(dd,uCarD);if(uKind>=0.&&fa>3.){float fb=dot(dd,vec3(-uCarD.z,0.,uCarD.x));L+=vec3(1.,.95,.86)*exp(-fa*.03)*exp(-pow(fb/(1.6+fa*.22),2.))*max(0.,-dot(N,uCarD))*2.2*uBlur;}
  vec3 f0=mix(vec3(.04),alb,metal);vec3 c=alb*(1.-metal*.75)*L;
  vec3 e0=envCity(normalize(mix(R,N,.35)),vP);vec3 lr=lampRef(R,vP);c+=f0*(e0+lampRef(normalize(mix(R,N,.18)),vP)*.35)*(1.-rough*.6)*metal*1.5;
  float fr=.045+.955*pow(1.-nv,5.);vec3 e=uRd.w>.5?vec3(.06):envCity(R,vP);c+=(e+lr)*fr*coat*1.25;c+=lr*coat*.030;
  c+=em;O=vec4(uRd.w>.5?c:aerial(c,vP),uBlur);}
`;
const VS = 'in vec3 aN;in vec4 aK;out vec3 vP;out vec3 vN;out vec3 vL;out vec4 vK;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*aN;vL=position;vK=aK;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
export function carMat(o) { const S = o.S; return makeMat({ side: T.DoubleSide, u: { uPaint: { value: new T.Vector3(...o.paint) }, uPaint2: { value: new T.Vector3(...(o.paint2 || [0, 0, 0])) }, uFw: { value: new T.Vector3(0, 0, -1) }, uRd: { value: new T.Vector4(0, 0, 10, 0) }, uRc: { value: new T.Vector4() }, uBr: { value: 0 }, uSpin: { value: 0 }, uBlur: { value: o.blur ?? 0 }, uLit: { value: 1 }, uNos: { value: 0 }, uKind: { value: o.kind }, uPlate: { value: o.plate }, uGls: { value: new T.Vector4(...S.gl) }, uGs: { value: new T.Vector4(...S.sg, o.py || 0, 0) } }, vs: VS, fs: FS }); }
const cache = {};
export function makeCar(id, paint, paint2, plate, blur) {
  const H = cache[id] || (cache[id] = hero(id)), zb = H.S.z1, yl = H.F.top(zb) - .155, m = carMat({ S: H.S, paint, paint2, plate: plateTex(plate), blur, kind: ['tora', 'geum', 'volt', 'cop'].indexOf(id), py: yl - .215 });
  const g = new T.Group(), body = new T.Group(); g.add(body); const b = new T.Mesh(H.body, m); b.renderOrder = -2; b.frustumCulled = false; body.add(b); const wh = [];
  for (const f of [1, 0]) for (const s of [1, -1]) { const p = new T.Group(), w = new T.Mesh(s > 0 ? H.wR : H.wL, m); w.renderOrder = -2; w.frustumCulled = false; p.position.set(s * (f ? H.trackF : H.track), H.S.R, f ? H.S.zf : H.S.zr); p.add(w); g.add(p); wh.push([p, w, f]); }
  return { g, body, m, wh, H, id, spin: 0 };
}
/* 교통 차량: 적은 면으로, 인스턴스로 그린다 */
export function trafficGeo(kind) {
  const G = new Geo(); const T_ = { // z0,z1, 옆선, 폭
    sedan: { z0: -2.4, z1: 2.4, L: [[-2.4, .62], [-2.2, .78], [-1.05, .95], [-.25, 1.40], [.75, 1.45], [1.45, 1.08], [2.2, 1.02], [2.4, .92]], D: [[-2.4, .62], [-1.05, .93], [1.45, 1.02], [2.4, .92]], w: .92, r: .64, zf: -1.45, zr: 1.42, R: .33 },
    suv: { z0: -2.35, z1: 2.35, L: [[-2.35, .82], [-2.2, .98], [-1.15, 1.12], [-.55, 1.66], [1.6, 1.68], [2.15, 1.18], [2.35, 1.05]], D: [[-2.35, .82], [-1.15, 1.08], [2.15, 1.14], [2.35, 1.05]], w: .95, r: .70, zf: -1.42, zr: 1.45, R: .37 },
    truck: { z0: -2.55, z1: 2.55, L: [[-2.55, .95], [-2.45, 1.25], [-2.15, 1.92], [-1.0, 1.95], [-.92, 1.90], [-.9, .95], [2.5, .95], [2.55, .9]], D: [[-2.55, .95], [-2.3, 1.18], [-1.0, 1.18], [-.9, .95], [2.55, .9]], w: .86, r: .78, zf: -1.75, zr: 1.35, R: .32 },
    bus: { z0: -5.5, z1: 5.5, L: [[-5.5, 1.1], [-5.42, 3.05], [5.42, 3.05], [5.5, 1.1]], D: [[-5.5, 1.1], [-5.42, 1.12], [5.42, 1.12], [5.5, 1.1]], w: 1.25, r: 1.18, zf: -2.9, zr: 2.7, R: .48 }
  }[kind === 'cop' ? 'sedan' : kind]; const police = kind === 'cop'; if (police) kind = 'sedan'; const lin = (P, z) => { let i = 0; while (i < P.length - 2 && z > P[i + 1][0]) i++; const f = clamp((z - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1); return P[i][1] + (P[i + 1][1] - P[i][1]) * f; };
  const Z = [...new Set(T_.L.map(p => p[0]).concat(T_.D.map(p => p[0]), kind === 'bus' ? [-4, -2, 0, 2, 4] : [-.0]))].sort((a, b) => a - b), sill = kind === 'bus' ? .32 : .26, sec = z => { const t = lin(T_.L, z), d = Math.min(t, lin(T_.D, z)), c = clamp((t - d) / .15, 0, 1), e = 1 - .10 * Math.pow(Math.abs(z / T_.z1), 6), w = T_.w * e; return [[0, t], [T_.r * c + w * .8 * (1 - c), t - .02], [w * .97, d], [w, d - .12], [w * .97, sill]]; };
  const K = (z0, z1, j) => { const zm = (z0 + z1) / 2, t = lin(T_.L, zm), d = lin(T_.D, zm), c = t - d; const sl = Math.abs(lin(T_.L, z1) - lin(T_.L, z0)) / (z1 - z0); if (kind === 'truck' && zm > -.9) return 1; if (kind === 'bus') return j === 1 ? 2 : 0; if (j === 1 && c > .10) return 2; if (j === 0 && sl > .28 && c > .05) return 2; return 0; };
  for (let i = 0; i < Z.length - 1; i++) for (const s of [1, -1]) { const A = sec(Z[i]), B = sec(Z[i + 1]); for (let j = 0; j < 4; j++) { const a = [A[j][0] * s, A[j][1], Z[i]], b = [A[j + 1][0] * s, A[j + 1][1], Z[i]], c = [B[j + 1][0] * s, B[j + 1][1], Z[i + 1]], d = [B[j][0] * s, B[j][1], Z[i + 1]]; const k = K(Z[i], Z[i + 1], j); s > 0 ? G.quad(a, d, c, b, k) : G.quad(a, b, c, d, k); } }
  for (const [z, dir] of [[T_.z0, -1], [T_.z1, 1]]) { const A = sec(z), t = A[0][1], w = A[3][0]; const p = [[-w, sill, z], [w, sill, z], [w, t, z], [-w, t, z]]; dir > 0 ? G.quad(p[0], p[1], p[2], p[3], 0) : G.quad(p[1], p[0], p[3], p[2], 0); }
  if (kind === 'bus') { const z = T_.z1 + .01, y = 1.9; G.quad([-1.05, y, z], [1.05, y, z], [1.05, 2.9, z], [-1.05, 2.9, z], 2); G.quad([1.1, 1.25, -z - .01], [-1.1, 1.25, -z - .01], [-1.1, 2.75, -z - .01], [1.1, 2.75, -z - .01], 2); G.quad([.8, 2.8, -z - .02], [-.8, 2.8, -z - .02], [-.8, 3.02, -z - .02], [.8, 3.02, -z - .02], 9, [1, 0, 0]); }
  if (kind === 'truck') { G.box(0, .95, .82, 1.72, .34, 3.4, 0); G.box(0, 1.29, .82, 1.62, .9, 3.2, 1, .98, .98); }
  const zb = T_.z1 + .015, zf = T_.z0 - .015, yb = kind === 'bus' ? 1.05 : lin(T_.L, T_.z1) - .17, w = sec(T_.z1)[3][0], yf = kind === 'bus' ? .85 : lin(T_.L, T_.z0) - .12, q = (x, y, hw, hh, z, k, e) => z > 0 ? G.quad([x - hw, y - hh, z], [x + hw, y - hh, z], [x + hw, y + hh, z], [x - hw, y + hh, z], k, [e, 0, 0]) : G.quad([x + hw, y - hh, z], [x - hw, y - hh, z], [x - hw, y + hh, z], [x + hw, y + hh, z], k, [e, 0, 0]);
  if (kind === 'sedan') { q(0, yb, w * .92, .035, zb, 1, 0); q(0, yb + .005, w * .90, .012, zb + .004, 3, .8); } for (const s of [1, -1]) { q(s * w * .78, yb, w * .20, kind === 'suv' ? .13 : kind === 'bus' ? .16 : .055, zb + .003, 3, 1); q(s * w * .74, yf, w * .22, .05, zf - .003, 4, 1); } q(0, yb - .26, .26, .058, zb + .004, 7, 0); q(0, .40, w * .9, .11, zb + .003, 1, 0); q(0, .42, w * .7, .12, zf - .003, 1, 0);
  for (const z of [T_.zf, T_.zr]) for (const s of [1, -1]) { G.lathe(s * (T_.w - .10), T_.R, z, [[T_.R * .96, -.11, 5], [T_.R, 0, 5], [T_.R * .95, .105, 5], [T_.R * .7, .11, 6], [.01, .08, 6]], 14, 5, s); }
  if (police) { const y = lin(T_.L, .3); G.box(-.30, y, .3, .5, .13, .28, 10, .94, .8); G.box(.30, y, .3, .5, .13, .28, 11, .94, .8); for (const s of [1, -1]) { const x = s * (T_.w + .006), f = (z0, z1, y0, y1, k) => s > 0 ? G.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], k) : G.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], k); f(-1.0, .98, .42, .68, 12); f(-1.0, .98, .69, .74, 13); } }
  return Object.assign(G.geo(), { userData: { L: T_.z1 - T_.z0, w: T_.w, tail: [w * .78, yb, zb], head: [w * .74, yf, zf], top: lin(T_.L, .3) } });
}
export function trafficMat() { return makeMat({ side: T.DoubleSide, vs: `in vec3 aN;in vec4 aK;in vec4 iA;in vec4 iB;out vec3 vP;out vec3 vN;out vec3 vL;flat out vec4 vA;flat out vec4 vB;out vec4 vK;void main(){vec4 w=instanceMatrix*vec4(position,1.);vP=(modelMatrix*w).xyz;vN=mat3(instanceMatrix)*aN;vL=position;vK=aK;vA=iA;vB=iB;gl_Position=projectionMatrix*modelViewMatrix*w;}`,
  fs: `in vec3 vP;in vec3 vN;in vec3 vL;flat in vec4 vA;flat in vec4 vB;in vec4 vK;uniform vec4 uCarP;uniform vec3 uCarD; // vA: 색, 흐림 / vB: 제동, 택시등, 터널, 깜빡이
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;float k=floor(vK.x+.5);vec3 alb=vA.rgb,em=vec3(0);float coat=1.;
  if(k>.5&&k<1.5){alb=vec3(.02);coat=.15;}else if(k>1.5&&k<2.5){alb=vec3(.010,.012,.014);}else if(k>2.5&&k<3.5){alb=vec3(.12,.004,.004);em=vec3(1.,.03,.015)*vK.y*(1.5+vB.x*3.);}else if(k>3.5&&k<4.5){alb=vec3(.3);em=vec3(1.,.95,.86)*vK.y*9.;}else if(k>4.5&&k<5.5){alb=vec3(.02);coat=0.;}else if(k>5.5&&k<6.5){alb=vec3(.16);}else if(k>6.5&&k<7.5){alb=vec3(.55);em=vec3(.16);coat=0.;}else if(k>8.5&&k<9.5){em=vec3(1.,.55,.10)*2.2;}else if(k>9.5&&k<11.5){float f=fract(uTime*2.1+vB.w),r=k<10.5?1.:0.;float on=r>.5?step(f,.5):step(.5,f);on*=step(.32,fract(f*8.));em=(r>.5?vec3(1.,.05,.03):vec3(.07,.20,1.))*(.35+on*11.);}else if(k>11.5&&k<12.5)alb=vec3(.006,.035,.20);else if(k>12.5)alb=vec3(.72,.50,.02);
  vec3 dd=vP-uCarP.xyz;float fa=dot(dd,uCarD),fb=dot(dd,vec3(-uCarD.z,0.,uCarD.x));float hl=smoothstep(1.,6.,fa)*exp(-fa*.024)*exp(-pow(fb/(1.6+fa*.24),2.))*max(0.,-dot(N,uCarD))*uCarP.w;
  float tn=vB.z;vec3 L=mix(uAmbD,uAmbU,N.y*.5+.5)*1.6*(1.-tn)+tn*vec3(.9)*(.35+.5*N.y)+cityL(vP)*uNight*(1.-tn)*(.9+.5*N.y)+uSunCol*max(dot(N,uSunDir),0.)*.5*(1.-tn)+vec3(1.,.96,.88)*hl*2.4+plights(vP,N)*.34;
  vec3 c=alb*L;float fr=.045+.955*pow(1.-max(dot(N,V),0.),5.);c+=(tn>.5?vec3(.12):envCity(reflect(-V,N),vP))*fr*coat*1.2;O=vec4(tn>.5?c+em:aerial(c+em,vP),vA.a);}` }); }
