/* 소리: 합성 엔진(점화 펄스 → 배기관 공명), 바람, 스쳐 가는 기둥과 차, 터널 울림, 음악 */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const mulberry32 = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const A = { ctx: null, on: true, mv: .75, sv: .9, buf: {}, L: {}, eng: [], want: null, mus: null };
const ENG = {
  i4:     { ph: [0, .25, .5, .75], amp: [1, .90, .96, .86], width: .070, jit: .012, comb: 5.2, fb: .42, f1: 180, g1: 5, f2: 520, g2: 4, lp0: 600, lp1: 5200, drive: 2.6, whine: .25, wf: 1, sub: .10 },
  i4hi:   { ph: [0, .25, .5, .75], amp: [1, .93, .97, .90], width: .055, jit: .010, comb: 4.3, fb: .38, f1: 220, g1: 4, f2: 760, g2: 6, lp0: 700, lp1: 7200, drive: 3.0, whine: .50, wf: 2, sub: .07 },
  i6:     { ph: [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6], amp: [1, .95, .98, .94, .99, .93], width: .075, jit: .008, comb: 6.4, fb: .46, f1: 150, g1: 5, f2: 430, g2: 3, lp0: 550, lp1: 4800, drive: 2.4, whine: .30, wf: 1, sub: .12 },
  rotary: { ph: [0, .25, .5, .75], amp: [1, .80, 1, .80], width: .042, jit: .020, comb: 3.6, fb: .50, f1: 260, g1: 4, f2: 980, g2: 7, lp0: 900, lp1: 8200, drive: 3.6, whine: .65, wf: 2, sub: .05 },
  boxer4: { ph: [0, .20, .5, .70], amp: [1, .62, 1, .62], width: .075, jit: .014, comb: 7.4, fb: .44, f1: 110, g1: 7, f2: 340, g2: 3, lp0: 480, lp1: 4200, drive: 2.8, whine: .15, wf: 1, sub: .16 },
  v6:     { ph: [0, .19, .333, .52, .667, .85], amp: [1, .85, .95, .80, 1, .88], width: .060, jit: .012, comb: 4.8, fb: .40, f1: 200, g1: 5, f2: 640, g2: 5, lp0: 650, lp1: 6600, drive: 3.0, whine: .45, wf: 1, sub: .09 }
};
const BASE_RPM = 3000, MUS = 1.0;
const pulseCache = {};
function pulseBuffer(ctx, key) {
  const ck = key + '@' + ctx.sampleRate; if (pulseCache[ck]) return pulseCache[ck];
  const cfg = ENG[key], sr = ctx.sampleRate, cyc = 2 * 60 / BASE_RPM * sr, nC = 36, len = Math.round(cyc * nC);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), rnd = mulberry32(key.length * 97 + 13);
  const W = cfg.width * cyc, atk = W * 0.14;
  for (let c = 0; c < nC; c++) for (let k = 0; k < cfg.ph.length; k++) {
    const t0 = (c + cfg.ph[k] + (rnd() - 0.5) * cfg.jit) * cyc, amp = cfg.amp[k] * (1 + (rnd() - 0.5) * 0.16);
    const n = Math.round(W * 3.2), i0 = Math.round(t0);
    for (let i = 0; i < n; i++) {
      const tau = i;
      const up = tau < atk ? 0.5 - 0.5 * Math.cos(Math.PI * tau / atk) : 1;
      let v = up * Math.exp(-Math.max(0, tau - atk) / (W * 0.26));
      const t2 = (tau - W * 0.42) / 1.7; if (t2 > 0) { const u2 = t2 < atk ? 0.5 - 0.5 * Math.cos(Math.PI * t2 / atk) : 1; v -= 0.48 * u2 * Math.exp(-Math.max(0, t2 - atk) / (W * 0.30)); }
      v += (rnd() - 0.5) * 0.30 * up * Math.exp(-tau / (W * 0.5));                          // combustion noise riding each pulse
      let j = (i0 + i) % len; if (j < 0) j += len; d[j] += v * amp;
    }
  }
  let mean = 0; for (let i = 0; i < len; i++) mean += d[i]; mean /= len;
  let pk = 0; for (let i = 0; i < len; i++) { d[i] -= mean; pk = Math.max(pk, Math.abs(d[i])); }
  for (let i = 0; i < len; i++) d[i] *= 0.9 / pk;
  return (pulseCache[ck] = buf);
}
const noiseCache = {};
function noiseBuffer(ctx, pink) {
  const ck = (pink ? 'p' : 'w') + ctx.sampleRate; if (noiseCache[ck]) return noiseCache[ck];
  const sr = ctx.sampleRate, len = sr * 2, buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), rnd = mulberry32(pink ? 5 : 9);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = rnd() * 2 - 1;
    if (pink) { b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22; } else d[i] = w;
  }
  return (noiseCache[ck] = buf);
}
function shaperCurve(k) { const n = 1024, c = new Float32Array(n), nk = Math.tanh(k); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(k * x) / nk; } return c; }
const P = (param, v, t, tau) => { try { param.setTargetAtTime(v, t, tau); } catch (e) { param.value = v; } };

/* ---------- engine voice ---------- */
function Engine(ctx, dest, spec, level) {
  const cfg = ENG[spec.eng] || ENG.i4; this.cfg = cfg; this.ctx = ctx; this.spec = spec; this.level = level === undefined ? 1 : level;
  const firePerRev = cfg.ph.length / 2;
  this.fireMul = firePerRev / 60;
  const src = ctx.createBufferSource(); src.buffer = pulseBuffer(ctx, spec.eng in ENG ? spec.eng : 'i4'); src.loop = true;
  const pre = ctx.createGain(); pre.gain.value = 0.9;
  const dly = ctx.createDelay(0.05); dly.delayTime.value = cfg.comb / 1000; const fb = ctx.createGain(); fb.gain.value = cfg.fb;
  const fbLp = ctx.createBiquadFilter(); fbLp.type = 'lowpass'; fbLp.frequency.value = 2600;
  const mix = ctx.createGain();
  const e1 = ctx.createBiquadFilter(); e1.type = 'peaking'; e1.frequency.value = cfg.f1; e1.Q.value = 1.4; e1.gain.value = cfg.g1;
  const e2 = ctx.createBiquadFilter(); e2.type = 'peaking'; e2.frequency.value = cfg.f2; e2.Q.value = 1.6; e2.gain.value = cfg.g2 + 1.5;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cfg.lp0; lp.Q.value = 0.9;
  const drv = ctx.createGain(); drv.gain.value = 1;
  const sh = ctx.createWaveShaper(); sh.curve = shaperCurve(cfg.drive);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; hp.Q.value = 0.7;
  const pres = ctx.createBiquadFilter(); pres.type = 'highshelf'; pres.frequency.value = 950; pres.gain.value = 4.5;
  const out = ctx.createGain(); out.gain.value = 0;
  src.connect(pre); pre.connect(mix); pre.connect(dly); dly.connect(fbLp); fbLp.connect(fb); fb.connect(dly); dly.connect(mix);
  mix.connect(e1); e1.connect(e2); e2.connect(lp); lp.connect(drv); drv.connect(sh); sh.connect(hp); hp.connect(pres); pres.connect(out);
  // intake / mechanical noise, gated by the firing pulses
  const ns = ctx.createBufferSource(); ns.buffer = noiseBuffer(ctx, false); ns.loop = true;
  const nbp = ctx.createBiquadFilter(); nbp.type = 'bandpass'; nbp.frequency.value = 1400; nbp.Q.value = 0.7;
  const nv = ctx.createGain(); nv.gain.value = 0; const am = ctx.createGain(); am.gain.value = 0;
  ns.connect(nbp); nbp.connect(nv); nv.connect(out); src.connect(am); am.connect(nv.gain);
  // order whine (gives the top-end scream), sub for weight
  const wo = ctx.createOscillator(); wo.type = 'sawtooth'; const wbp = ctx.createBiquadFilter(); wbp.type = 'bandpass'; wbp.frequency.value = 1600; wbp.Q.value = 1.1; const wg = ctx.createGain(); wg.gain.value = 0;
  wo.connect(wbp); wbp.connect(wg); wg.connect(out);
  const so = ctx.createOscillator(); so.type = 'triangle'; const sg = ctx.createGain(); sg.gain.value = 0; so.connect(sg); sg.connect(out);
  // turbo
  let to = null, tg = null, tn = null, tng = null;
  if (spec.turbo) {
    to = ctx.createOscillator(); to.type = 'sine'; tg = ctx.createGain(); tg.gain.value = 0; to.connect(tg); tg.connect(out);
    tn = ctx.createBufferSource(); tn.buffer = noiseBuffer(ctx, false); tn.loop = true; const tb = ctx.createBiquadFilter(); tb.type = 'bandpass'; tb.frequency.value = 5200; tb.Q.value = 1.2; tng = ctx.createGain(); tng.gain.value = 0;
    tn.connect(tb); tb.connect(tng); tng.connect(out);
  }
  let pan = null;
  if (ctx.createStereoPanner) { pan = ctx.createStereoPanner(); out.connect(pan); pan.connect(dest); } else out.connect(dest);
  const t0 = ctx.currentTime; src.start(t0); ns.start(t0, 0.3); wo.start(t0); so.start(t0); if (to) { to.start(t0); tn.start(t0, 0.9); }
  this.n = { src, lp, drv, out, nbp, nv, am, wo, wbp, wg, so, sg, to, tg, tng, pan, ns, tn };
  this.dipUntil = 0;
}
Engine.prototype.update = function (rpm, thr, boost, gain, pan, t) {
  const n = this.n, cfg = this.cfg, sp = this.spec, ctx = this.ctx; if (t === undefined) t = ctx.currentTime;
  const x = clamp(rpm / sp.redline, 0.05, 1.05), fire = rpm * this.fireMul;
  const idle = 1 - smoothstep(0.12, 0.3, x), jit = 1 + (Math.random() - 0.5) * 0.035 * idle;
  P(n.src.playbackRate, rpm / BASE_RPM * jit, t, 0.018);
  const open = clamp(0.12 + 0.88 * thr, 0, 1);
  P(n.lp.frequency, cfg.lp0 + (cfg.lp1 - cfg.lp0) * (0.22 * x + 0.78 * open * (0.35 + 0.65 * x)), t, 0.03);
  P(n.drv.gain, 0.55 + 0.95 * open, t, 0.03);
  const dip = t < this.dipUntil ? 0.35 : 1;
  const lvl = (0.30 + 0.70 * Math.pow(open, 0.7)) * (0.50 + 0.50 * x) * this.level * (gain === undefined ? 1 : gain) * dip;
  P(n.out.gain, lvl * 0.40, t, 0.02);
  P(n.nbp.frequency, 800 + 2800 * x, t, 0.05); P(n.nv.gain, (0.012 + 0.07 * open) * x, t, 0.03); P(n.am.gain, (0.05 + 0.32 * open) * x, t, 0.03);
  P(n.wo.frequency, Math.max(20, fire * cfg.wf), t, 0.018); P(n.wbp.frequency, clamp(fire * cfg.wf * 2.5, 500, 5200), t, 0.03);
  P(n.wg.gain, cfg.whine * x * x * (0.25 + 0.75 * open) * 0.34, t, 0.03);
  P(n.so.frequency, Math.max(18, fire * 0.5), t, 0.018); P(n.sg.gain, cfg.sub * (0.4 + 0.6 * open) * (1.1 - 0.6 * x), t, 0.03);
  if (n.to) { const b = clamp(boost || 0, 0, 1); P(n.to.frequency, 2400 + 6200 * b + 900 * x, t, 0.06); P(n.tg.gain, 0.022 * b * b, t, 0.05); P(n.tng.gain, 0.05 * b * b, t, 0.05); }
  if (n.pan && pan !== undefined) P(n.pan.pan, clamp(pan, -1, 1), t, 0.05);
};
Engine.prototype.dip = function (dur) { this.dipUntil = this.ctx.currentTime + (dur || 0.12); };
Engine.prototype.stop = function () {
  const n = this.n, t = this.ctx.currentTime; try { n.out.gain.cancelScheduledValues(t); n.out.gain.setTargetAtTime(0, t, 0.04); } catch (e) {}
  const kill = () => { for (const k of ['src', 'ns', 'wo', 'so', 'to', 'tn']) if (n[k]) { try { n[k].stop(); } catch (e) {} try { n[k].disconnect(); } catch (e) {} } try { n.out.disconnect(); } catch (e) {} };
  if (this.ctx.constructor && /Offline/.test(this.ctx.constructor.name)) kill(); else setTimeout(kill, 260);
};

ENG.v10 = { ph: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9], amp: [1, .9, .97, .88, .95, .92, .98, .9, .94, .87], width: .052, jit: .007, comb: 3.9, fb: .44, f1: 240, g1: 5, f2: 860, g2: 7, lp0: 800, lp1: 8600, drive: 3.2, whine: .55, wf: 1, sub: .10 };
/* 전기차: 모터·인버터 고음을 겹친다 */
function EV(ctx, dest, lv) { const o = ctx.createGain(); o.gain.value = 0; o.connect(dest); this.o = o; this.ctx = ctx; this.lv = lv; this.v = [[1, .30, 'sawtooth'], [2.02, .16, 'triangle'], [5.1, .10, 'sine'], [.5, .34, 'triangle']].map(([m, g, t]) => { const s = ctx.createOscillator(), G = ctx.createGain(); s.type = t; G.gain.value = g; s.connect(G).connect(o); s.start(); return [s, m]; }); }
EV.prototype.update = function (rpm, thr, b, gain) { const t = this.ctx.currentTime, f = 60 + rpm * .085; for (const [s, m] of this.v) P(s.frequency, f * m, t, .03); P(this.o.gain, (.10 + .22 * thr) * this.lv * (gain ?? 1), t, .05); }; EV.prototype.dip = () => { }; EV.prototype.stop = function () { P(this.o.gain, 0, this.ctx.currentTime, .05); setTimeout(() => this.v.forEach(([s]) => { try { s.stop(); } catch (e) { } }), 300); };
const S = ['wind', 'whoosh', 'clank', 'screech', 'scrape', 'crash', 'crash2', 'blowoff', 'bf0', 'bf1', 'bf2'], V = ['finish', 'win', 'record'], raw = {};
export function preload() { return Promise.all([...S.map(n => ['s_' + n, n]), ...V.map(n => ['v_' + n, 'v_' + n])].map(async ([f, n]) => { try { raw[n] = await (await fetch('data/' + f + '.mp3')).arrayBuffer(); } catch (e) { } })); }
let mg, sg, dry, rev, lp, comp;
export async function unlock() {
  if (A.ctx) { if (A.ctx.state !== 'running') A.ctx.resume(); return; } const C = self.AudioContext || self.webkitAudioContext; if (!C) return; const c = A.ctx = self.S3AC || new C({ latencyHint: 'interactive' });
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = .002; lim.release.value = .12; lim.connect(c.destination); comp = c.createDynamicsCompressor(); comp.threshold.value = -15; comp.ratio.value = 4.5; comp.attack.value = .004; comp.release.value = .2; comp.connect(lim);
  sg = c.createGain(); mg = c.createGain(); lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; mg.connect(lp).connect(lim); dry = c.createGain(); sg.connect(dry).connect(comp);
  // 터널 울림
  const n = c.sampleRate * 1.7 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k), r = mulberry32(k * 7 + 3); let y = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; y += ((r() * 2 - 1) - y) * .45; d[i] = y * Math.exp(-t * 3.4) * (i < 400 ? i / 400 : 1); } } const cv = c.createConvolver(); cv.buffer = ir; rev = c.createGain(); rev.gain.value = 0; sg.connect(cv).connect(rev).connect(comp); A.sfx = sg; vol(); if (c.state !== 'running') c.resume();
  await Promise.all(Object.keys(raw).map(async k => { try { A.buf[k] = await c.decodeAudioData(raw[k].slice(0)); } catch (e) { } }));
  const lps = { wind: [.08, 5.925], screech: [.15, 2.23], scrape: [.15, 1.85] }; for (const k in lps) { if (!A.buf[k]) continue; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 16000; s.buffer = A.buf[k]; s.loop = true; s.loopStart = lps[k][0]; s.loopEnd = lps[k][1]; g.gain.value = 0; s.connect(f).connect(g).connect(sg); s.start(); A.L[k] = { s, g, f }; }
  { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuffer(c, true); s.loop = true; f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0; s.connect(f).connect(g).connect(sg); s.start(); A.L.road = { s, g, f }; const s2 = c.createBufferSource(), f2 = c.createBiquadFilter(), g2 = c.createGain(); s2.buffer = noiseBuffer(c, false); s2.loop = true; f2.type = 'bandpass'; f2.Q.value = .5; f2.frequency.value = 900; g2.gain.value = 0; s2.connect(f2).connect(g2).connect(sg); s2.start(); A.L.nos = { s: s2, g: g2, f: f2 }; } if (A.want) music(...A.want);
}
export function vol() { if (!A.ctx) return; const t = A.ctx.currentTime; P(mg.gain, A.mv * .62, t, .05); P(sg.gain, A.sv, t, .05); }
const mb = {}; export async function music(n, muf) { A.want = n ? [n, muf] : null; const c = A.ctx; if (!c) return; P(lp.frequency, muf ? 1500 : 20000, c.currentTime, .25); if (A.mus?.n === n) return; if (A.mus) { const o = A.mus; P(o.g.gain, 0, c.currentTime, .3); setTimeout(() => { try { o.s.stop(); } catch (e) { } }, 1500); A.mus = null; } if (!n) return; if (!mb[n]) { try { mb[n] = await c.decodeAudioData(await (await fetch('data/' + n + '.mp3')).arrayBuffer()); } catch (e) { return; } } if (!A.want || A.want[0] !== n || A.mus) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = mb[n]; s.loop = true; g.gain.value = 0; P(g.gain, { m0: 1, m1: .95, m2: 1.36 }[n] || 1, c.currentTime, .3); s.connect(g).connect(mg); s.start(); A.mus = { n, s, g }; }
const last = {}; export function sfx(n, v = 1, r = 1, pan = 0, gap = 0) { const c = A.ctx; if (!c) return; const t = c.currentTime; if (gap && t - (last[n] || 0) < gap) return; last[n] = t; const b = A.buf[n]; if (!b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r * (.95 + Math.random() * .1); g.gain.value = v; s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p).connect(sg); } else g.connect(sg); s.start(); }
/* 짧은 바람 조각: 가로등·기둥·차가 옆을 스칠 때 */
export function swish(pan, v, f) { const c = A.ctx; if (!c || v < .01) return; const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), d = .10; s.buffer = noiseBuffer(c, false); b.type = 'bandpass'; b.Q.value = 1.1; b.frequency.setValueAtTime(f * 1.5, t); b.frequency.exponentialRampToValueAtTime(f * .55, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .35); g.gain.exponentialRampToValueAtTime(.0004, t + d); let e = g; s.connect(b).connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); e = p; } e.connect(sg); s.start(t, Math.random() * 1.6); s.stop(t + d + .02); }
export function thump(f0, f1, dur, gain) { const c = A.ctx; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(sg); o.start(t); o.stop(t + dur + .02); }
/* 뒤에서 온다: 짧고 높은 경고음 세 번 */
export function alarm() { const c = A.ctx; if (!c) return; for (let i = 0; i < 3; i++) { const t = c.currentTime + i * .13, o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = 1480; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.11, t + .006); g.gain.setValueAtTime(.11, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .085); o.connect(g).connect(sg); o.start(t); o.stop(t + .1); } }
export function beep(fin) { const c = A.ctx; if (!c) return; const t = c.currentTime, d = fin ? .55 : .16; for (const [f, q] of fin ? [[1318.5, .16], [1976, .07], [659.3, .10]] : [[659.3, .16], [1318.5, .05]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(q, t + .008); g.gain.setValueAtTime(q, t + d * .6); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(sg); o.start(t); o.stop(t + d + .02); } }
export function engines(specs) { A.eng.forEach(e => e && e.stop()); A.eng = []; if (!A.ctx) return; A.eng = specs.map(s => s.eng === 'ev' ? new EV(A.ctx, sg, s.lv) : new Engine(A.ctx, sg, s, s.lv)); }
const set = (k, g, r, f, tau = .08) => { const l = A.L[k]; if (!l) return; const t = A.ctx.currentTime; P(l.g.gain, g, t, tau); if (r) P(l.s.playbackRate, r, t, .08); if (f) P(l.f.frequency, f, t, .08); };
export function beds(v, dr, scr, nos, tun, wet) { if (!A.ctx) return; const k = clamp(v / 85, 0, 1.25); set('wind', .55 * k * k, .75 + .75 * k, 900 + 9000 * k); set('road', .10 + .42 * k * (1 + wet * .35), .7 + .8 * k, 180 + 900 * k + wet * 1600 * k); set('screech', dr * .42, .86 + .22 * k, 0); set('scrape', scr * .6, .9 + .3 * k, 0, .03); set('nos', nos * .30, 1, 700 + 900 * nos, .06); P(rev.gain, tun * .85, A.ctx.currentTime, .12); }
/* 사이렌: 두 대의 음높이가 오르내린다. 가까울수록 크다 */
let sir = null; export function siren(g, pan, md) { const c = A.ctx; if (!c) return; if (!sir) { if (g < .003) return; const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), G = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null; o.type = 'sawtooth'; o2.type = 'square'; const g2 = c.createGain(); g2.gain.value = .35; f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = .9; G.gain.value = 0; o.connect(f); o2.connect(g2).connect(f); f.connect(G); if (p) { G.connect(p); p.connect(sg); } else G.connect(sg); o.start(); o2.start(); sir = { o, o2, G, p }; } const t = c.currentTime, w = md > .5 ? (t * 3.2 % 1 < .5 ? 1180 : 840) : 640 + 720 * (.5 - .5 * Math.cos(t * 1.55)); P(sir.o.frequency, w, t, .02); P(sir.o2.frequency, w * 1.006, t, .02); P(sir.G.gain, g, t, .08); if (sir.p) P(sir.p.pan, clamp(pan, -1, 1), t, .1); }
export function quiet() { siren(0, 0, 0); if (!A.ctx) return; for (const k in A.L) set(k, 0, 0, 0, .05); P(rev.gain, 0, A.ctx.currentTime, .1); }
