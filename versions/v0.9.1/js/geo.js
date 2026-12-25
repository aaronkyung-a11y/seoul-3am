/* 서울 도시 데이터 해독 + 지형 높이 함수. 메인 스레드와 워커가 함께 쓴다(클래식 스크립트). */
(function (G) {
  const X0 = -11500, Z0 = -7500, X1 = 13500, Z1 = 7500;      // 본도시 범위(m)
  const FX0 = -22000, FZ0 = -22000, FX1 = 22000, FZ1 = 19000; // 먼 산세 범위(m)
  const NW = 801, NH = 481, NS = 31.25, FW = 353, FH = 329, FS = 125;
  const TX = 50, TZ = 30, TS = 500;

  function decode(buf) {
    const dv = new DataView(buf), hl = dv.getUint32(0, true);
    const hdr = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
    const base = 4 + hl;
    const raw = k => new Uint8Array(buf, base + hdr[k][0], hdr[k][1]);
    const as = (k, T) => { const r = raw(k); return new T(r.slice().buffer); };
    const lohi = (k, T) => { const r = raw(k), n = r.length >> 1, o = new T(n); for (let i = 0; i < n; i++) o[i] = r[i] | (r[n + i] << 8); return o; };
    const height = (k, w, h) => {
      const d = lohi(k, Int16Array), o = new Float32Array(w * h), q = new Int32Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const p = j * w + i; q[p] = d[p] + (i ? q[p - 1] : j ? q[p - w] : 0); o[p] = q[p] / 10;
      }
      return o;
    };
    const D = { near: height('terr_near', NW, NH), far: height('terr_far', FW, FH) };
    // 건물
    const cnt = as('b_cnt', Uint16Array), st = raw('b_st').slice(), nv = raw('b_nv').slice();
    D.b = { cnt, st, nv, h: lohi('b_h', Uint16Array), m: lohi('b_m', Uint16Array), x: lohi('b_x', Int16Array), z: lohi('b_z', Int16Array), dx: lohi('b_dx', Int16Array), dz: lohi('b_dz', Int16Array) };
    const o0 = new Uint32Array(TX * TZ + 1); for (let i = 0; i < TX * TZ; i++) o0[i + 1] = o0[i] + cnt[i];
    const v0 = new Uint32Array(nv.length + 1); for (let i = 0; i < nv.length; i++) v0[i + 1] = v0[i] + nv[i] - 1;
    D.b.o0 = o0; D.b.v0 = v0;
    // 도로
    const rc = as('r_cnt', Uint16Array), cl = raw('r_cl').slice(), rn = raw('r_nv').slice();
    D.r = { cnt: rc, cl, nv: rn, x: lohi('r_x', Int16Array), z: lohi('r_z', Int16Array), dx: lohi('r_dx', Int16Array), dz: lohi('r_dz', Int16Array), h: lohi('r_h', Uint16Array) };
    const r0 = new Uint32Array(TX * TZ + 1); for (let i = 0; i < TX * TZ; i++) r0[i + 1] = r0[i] + rc[i];
    const rv = new Uint32Array(rn.length + 1), rh = new Uint32Array(rn.length + 1);
    for (let i = 0; i < rn.length; i++) { rv[i + 1] = rv[i] + rn[i] - 1; rh[i + 1] = rh[i] + (cl[i] & 16 ? rn[i] : 0); }
    D.r.o0 = r0; D.r.v0 = rv; D.r.h0 = rh;
    // 물·호안·나무·성곽
    D.water = { v: as('water_v', Int32Array), h: as('water_h', Uint16Array), i: as('water_i', Uint32Array), shore: as('shore', Uint32Array), sv: as('shore_v', Int32Array) };
    D.trees = as('trees', Int16Array); D.wallN = as('wall_n', Uint16Array); D.wallV = as('wall_v', Int16Array);
    D.hAt = (x, z) => hAt(D, x, z); D.c = null;
    return D;
  }
  // 지형 메시의 삼각형 분할과 똑같이 보간한다
  function tri(a, w, h, fx, fz) {
    fx = Math.min(Math.max(fx, 0), w - 1.001); fz = Math.min(Math.max(fz, 0), h - 1.001);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, p = j * w + i;
    const A = a[p], B = a[p + 1], C = a[p + w], E = a[p + w + 1];
    return u + v <= 1 ? A + (B - A) * u + (C - A) * v : E + (C - E) * (1 - u) + (B - E) * (1 - v);
  }
  // 경주 코스 둘레는 도로 높이에 맞춰 땅을 고른다(물 위와 터널 위는 그대로)
  const CW = 58, CC = 8;
  function setCourse(D, C) {
    D.c = null; if (!C) return; const n = C.x.length, L = C.loop; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < n; i++) { a = Math.min(a, C.x[i]); c = Math.max(c, C.x[i]); b = Math.min(b, C.z[i]); d = Math.max(d, C.z[i]); }
    a -= CW + 24; b -= CW + 24; const w = Math.ceil((c + CW + 24 - a) / CC), h = Math.ceil((d + CW + 24 - b) / CC), g = new Int16Array(w * h).fill(-1), e = new Float32Array(w * h).fill(1e9), R = Math.ceil((CW + 16) / CC);
    for (let i = 0; i < n; i++) { const u = Math.floor((C.x[i] - a) / CC), v = Math.floor((C.z[i] - b) / CC); for (let q = Math.max(0, v - R); q <= Math.min(h - 1, v + R); q++) for (let p = Math.max(0, u - R); p <= Math.min(w - 1, u + R); p++) { const f = Math.hypot(a + (p + .5) * CC - C.x[i], b + (q + .5) * CC - C.z[i]) - (C.r ? C.h[i] : 0), k = q * w + p; if (f < e[k]) { e[k] = f; g[k] = i; } } }
    D.c = { C, a, b, w, h, g, n, L };
  }
  const cr = { i: 0, t: 0, lat: 0, e: 0, y: 0, h: 0, k: 0, al: 0 };
  function corr(D, x, z) { // 가장 가까운 코스 지점: lat 진행 방향 오른쪽(+), e 도로 끝에서 바깥 거리
    const c = D.c; if (!c) return null; const u = Math.floor((x - c.a) / CC), v = Math.floor((z - c.b) / CC); if (u < 0 || v < 0 || u >= c.w || v >= c.h) return null; const i0 = c.g[v * c.w + u]; if (i0 < 0) return null;
    const C = c.C, n = c.n; let bd = 1e9, bi = 0, bt = 0; for (let q = -3; q < 3; q++) { let i = i0 + q, j = i + 1; if (c.L) { i = (i + n) % n; j = (j + n) % n; } else if (i < 0 || j >= n || C.r && (C.r[i] !== C.r[j] || C.r[i] !== C.r[i0])) continue; const ax = C.x[i], az = C.z[i], dx = C.x[j] - ax, dz = C.z[j] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < bd) { bd = d; bi = i; bt = t; } }
    if (bd > 1e8) return null; const i = bi, j = (i + 1) % n, dx = C.x[j] - C.x[i], dz = C.z[j] - C.z[i], l = Math.hypot(dx, dz) || 1, px = x - C.x[i] - dx * bt, pz = z - C.z[i] - dz * bt, sd = -px * dz + pz * dx > 0 ? 1 : -1;
    cr.i = i; cr.t = bt; cr.lat = sd * bd; cr.al = px * dx / l + pz * dz / l; cr.y = C.y[i] + (C.y[j] - C.y[i]) * bt; cr.h = C.h[i] + (C.h[j] - C.h[i]) * bt; cr.k = C.k[i]; cr.e = bd - cr.h; cr.w = sd > 0 ? C.wr[i] : C.wl[i]; return cr;
  }
  function hAt(D, x, z) {
    const b = hBase(D, x, z); if (!D.c) return b; const c = corr(D, x, z); if (!c || c.e > 48) return b; if (c.k === 3) { const t = c.e < 2 ? 1 : 0; return t ? Math.max(b, c.y + 9.5) : b; }
    if (c.k === 2) return c.e < 8 ? Math.min(b, c.y - 2.6) : b;
    const m = c.w + 2.5, t = Math.max(0, Math.min(1, (c.e - m) / (46 - m))), s = t * t * (3 - 2 * t); return (c.y - .45) * (1 - s) + b * s;
  }
  function hBase(D, x, z) {
    if (x >= X0 && x <= X1 && z >= Z0 && z <= Z1) return tri(D.near, NW, NH, (x - X0) / NS, (z - Z0) / NS);
    return tri(D.far, FW, FH, (x - FX0) / FS, (z - FZ0) / FS);
  }
  // 건물 한 동의 꼭짓점을 세계 좌표로
  function bVerts(D, i, t) {
    const b = D.b, n = b.nv[i], ox = X0 + (t % TX) * TS, oz = Z0 + ((t / TX) | 0) * TS, o = new Float32Array(n * 2);
    let x = b.x[i], z = b.z[i], k = b.v0[i]; o[0] = ox + x / 4; o[1] = oz + z / 4;
    for (let j = 1; j < n; j++, k++) { x += b.dx[k]; z += b.dz[k]; o[j * 2] = ox + x / 4; o[j * 2 + 1] = oz + z / 4; }
    return o;
  }
  function rVerts(D, i, t) {
    const r = D.r, n = r.nv[i], ox = X0 + (t % TX) * TS, oz = Z0 + ((t / TX) | 0) * TS, o = new Float32Array(n * 3), br = r.cl[i] & 16;
    let x = r.x[i], z = r.z[i], k = r.v0[i];
    for (let j = 0; j < n; j++) { if (j) { x += r.dx[k]; z += r.dz[k]; k++; } o[j * 3] = ox + x / 4; o[j * 3 + 1] = br ? r.h[r.h0[i] + j] / 10 : -1; o[j * 3 + 2] = oz + z / 4; }
    return o;
  }
  G.SeoulGeo = { X0, Z0, X1, Z1, FX0, FZ0, FX1, FZ1, NW, NH, NS, FW, FH, FS, TX, TZ, TS, decode, hAt, hBase, setCourse, corr, bVerts, rVerts };
})(typeof self !== 'undefined' ? self : globalThis);
