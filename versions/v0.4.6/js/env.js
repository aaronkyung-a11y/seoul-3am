/* 시간대별 빛과 하늘 색. 한 곳에서 관리해 모든 재질이 같은 공기를 공유한다. */
import * as T from './three.min.js';
const v = (a, b, c) => new T.Vector3(a, b, c);
const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return v(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
export const TIMES = {
  // 새벽 세 시: 맑은 도심
  night: { wv: .55, sun: dir(215, 48), sunCol: v(.20, .27, .46), zen: v(.006, .011, .034), hor: v(.120, .082, .098), glow: v(.04, .045, .06), ambU: v(.040, .052, .096), ambD: v(.058, .045, .038), fog: 1.5e-4, fk: .0050, night: 1, cloud: .42, exp: 1.45, sat: 1.18, tint: v(1.0, 1.0, 1.03), tS: v(.86, .98, 1.18), tH: v(1.04, 1.0, .95), wet: .62, rain: 0 },
  // 비 오는 강남
  rain: { wv: .7, sun: dir(215, 48), sunCol: v(.10, .14, .24), zen: v(.012, .015, .030), hor: v(.125, .080, .120), glow: v(.02, .02, .03), ambU: v(.048, .054, .090), ambD: v(.055, .045, .050), fog: 4.6e-4, fk: .0060, night: 1, cloud: .7, exp: 1.5, sat: 1.22, tint: v(1.0, .99, 1.04), tS: v(.86, .97, 1.20), tH: v(1.03, .99, .98), wet: 1, rain: 1 },
  // 동트기 직전 남산
  pre: { wv: .55, sun: dir(118, 2.5), sunCol: v(.22, .20, .30), zen: v(.016, .036, .110), hor: v(.250, .150, .165), glow: v(.55, .26, .20), ambU: v(.070, .090, .165), ambD: v(.062, .050, .052), fog: 1.5e-4, fk: .0050, night: .92, cloud: .45, exp: 1.42, sat: 1.18, tint: v(1.0, 1.0, 1.03), tS: v(.86, .97, 1.2), tH: v(1.04, 1.0, .95), wet: .22, rain: 0 },
  // 눈 내리는 여의도
  snow: { wv: .5, sun: dir(215, 48), sunCol: v(.16, .19, .27), zen: v(.030, .034, .052), hor: v(.170, .135, .150), glow: v(.02, .02, .03), ambU: v(.085, .094, .135), ambD: v(.072, .062, .064), fog: 5.6e-4, fk: .0060, night: 1, cloud: .8, exp: 1.30, sat: 1.12, tint: v(1.0, 1.0, 1.03), tS: v(.88, .98, 1.16), tH: v(1.03, 1.0, .97), wet: .38, rain: 0, snow: 1 },
  // 해 질 녘 올림픽대로: 지는 해를 보고 달린다
  dusk: { wv: 0.62, sun: dir(252, 4.0), sunCol: v(3.3, 1.22, .42), zen: v(.050, .085, .270), hor: v(.92, .36, .235), glow: v(3.1, .95, .30), ambU: v(.175, .175, .315), ambD: v(.150, .092, .090), fog: 1.35e-4, fk: .0042, night: .62, cloud: .50, exp: 1.10, sat: 1.22, tint: v(1.03, .99, .99), tS: v(.88, .95, 1.20), tH: v(1.05, .99, .93), wet: .34, rain: 0 },
  // 강변북로 해돋이
  dawn: { wv: 0.72, sun: dir(104, 5.2), sunCol: v(3.6, 1.75, .74), zen: v(.085, .17, .40), hor: v(.86, .44, .27), glow: v(2.7, 1.12, .40), ambU: v(.25, .28, .42), ambD: v(.17, .12, .11), fog: 1.25e-4, fk: .0042, night: .42, cloud: .52, exp: 1.02, sat: 1.18, tint: v(1.03, 1.0, .97), tS: v(.88, .97, 1.16), tH: v(1.04, 1.0, .94), wet: .30, rain: 0 }
};
export const U = {
  uSunDir: { value: v(0, 1, 0) }, uSunCol: { value: v(1, 1, 1) }, uZen: { value: v(0, 0, 0) }, uHor: { value: v(0, 0, 0) }, uGlow: { value: v(0, 0, 0) }, uAmbU: { value: v(0, 0, 0) }, uAmbD: { value: v(0, 0, 0) }, uCam: { value: v(0, 0, 0) },
  uFogD: { value: 1e-4 }, uFogK: { value: .004 }, uNight: { value: 0 }, uTime: { value: 0 }, uCloud: { value: .5 },
  uSh0: { value: null }, uSh1: { value: null }, uShM0: { value: new T.Matrix4() }, uShM1: { value: new T.Matrix4() },
  uSnow: { value: 0 }, uPrev: { value: null }, uPrevD: { value: null }, uPVP: { value: new T.Matrix4() }, uPcam: { value: v(0, 0, 0) }, uPnf: { value: new T.Vector2(.3, 9000) }, uSsr: { value: 0 }, uWet: { value: .5 }, uCarP: { value: new T.Vector4(0, -1e5, 0, 0) }, uCarD: { value: v(0, 0, 1) }, uTail: { value: 0 },
  uGl: { value: null }, uPL: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -1e5, 0, 1)) }, uPC: { value: [0, 1, 2, 3].map(() => v(0, 0, 0)) }
};
export const cur = { wv: 1, exp: 1, sat: 1, tint: v(1, 1, 1), tS: v(1, 1, 1), tH: v(1, 1, 1), name: '' };
export function setTime(n) {
  const t = TIMES[n]; cur.name = n; U.uSunDir.value.copy(t.sun); U.uSunCol.value.copy(t.sunCol); U.uZen.value.copy(t.zen); U.uHor.value.copy(t.hor); U.uGlow.value.copy(t.glow); U.uAmbU.value.copy(t.ambU); U.uAmbD.value.copy(t.ambD);
  U.uFogD.value = t.fog; U.uFogK.value = t.fk; U.uNight.value = t.night; U.uCloud.value = t.cloud; U.uWet.value = t.wet; cur.rain = t.rain; U.uSnow.value = t.snow || 0; cur.exp = t.exp; cur.wv = t.wv; cur.sat = t.sat; cur.tint.copy(t.tint); cur.tS.copy(t.tS); cur.tH.copy(t.tH);
}
