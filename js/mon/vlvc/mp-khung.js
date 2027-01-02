// Mô phỏng buổi 10 (zeolite, MOF) và buổi 11 (trộn perovskite halide). Phần tính là hàm thuần, kiểm bằng cong-cu/mp-khung.test.mjs.
import { h } from '../../dom.js';
import { s, tron, chon, doi, thanh, thay, dk, luu, mau, doThi, noiVe } from '../pho/khung.js';
import { svg, chu, hop, duong, so, chay } from '../hdc2/khung.js';
import { ION, dungNap, khopThang } from './tinh.js';

/* ---------- 1. Khung zeolite từ lồng sodalite ---------- */
// Lồng sodalite = bát diện cụt, 24 đỉnh là các hoán vị của (0, ±1, ±2), cạnh √2. Mỗi đỉnh là một nút T.
const R2 = Math.SQRT2, cong = (a, b) => a.map((v, i) => v + b[i]), xa = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), pm = [1, -1];
export const LONG = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]].flatMap(p => { const k = [0, 1, 2].filter(i => p[i]); return pm.flatMap(a => pm.map(b => { const q = [...p]; q[k[0]] *= a; q[k[1]] *= b; return q; })); });
const F = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]];
const aL = 4 + R2, aF = 4 * (2 + R2 / Math.sqrt(3)); // hai lồng cạnh nhau cách nhau: LTA 4 + √2 (qua vòng 4 kép), FAU 2√3 + √2 (qua vòng 6 kép)
const kc = F.flatMap(f => [f, f.map(v => v + .25)]); // các lồng của FAU nằm như nguyên tử C trong kim cương
const oct = a => pm.flatMap(x => pm.flatMap(y => pm.map(z => [x * a, y * a, z * a])));
function cumFau() { const ra = []; for (const q of kc) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const p = [q[0] + i - .5, q[1] + j - .5, q[2] + k - .5]; if (Math.hypot(...p) < .501) ra.push(p.map(v => v * aF)); } return ra; }
// a, tam: cạnh ô mạng và tâm các lồng trong một ô (đơn vị của mô hình); cum: các lồng được vẽ, gốc ở tâm hốc.
// aIZA, cau, lot, FD: cạnh ô (Å), đường kính khối cầu lớn nhất đặt vừa và khuếch tán được (Å), mật độ khung (T/1000 Å3) theo IZA.
export const KHUNG_ZEO = {
  LONG: { ten: 'Một lồng sodalite', cum: [[0, 0, 0]], vong: [4, 6], a: 4, aIZA: 8.9561 },
  SOD: { ten: 'SOD (sodalite)', a: 4, tam: [[0, 0, 0], [2, 2, 2]], cum: [[0, 0, 0], ...oct(2)], vong: [4, 6], aIZA: 8.9561, cau: 6.32, lot: 2.53, FD: 16.7 },
  LTA: { ten: 'LTA (zeolite A)', a: aL, tam: [[0, 0, 0]], cum: oct(aL / 2), vong: [4, 6, 8], aIZA: 11.919, cau: 11.05, lot: 4.21, FD: 14.2 },
  FAU: { ten: 'FAU (zeolite X, Y)', a: aF, tam: kc.map(p => p.map(v => v * aF)), cum: cumFau(), vong: [4, 6, 12], aIZA: 24.345, cau: 11.24, lot: 7.35, FD: 13.3 },
};
// Ghép các lồng: bỏ nút trùng, nối hai nút T cách nhau đúng một cạnh (√2).
export function lapCum(tam) {
  const nut = []; for (const t of tam) for (const p of LONG) { const q = cong(p, t); if (!nut.some(r => xa(r, q) < .05)) nut.push(q); }
  const ke = nut.map((p, i) => nut.flatMap((q, j) => j !== i && Math.abs(xa(p, q) - R2) < .02 ? [j] : []));
  return { nut, ke, canh: ke.flatMap((k, i) => k.filter(j => j > i).map(j => [i, j])) };
}
// Vòng không có đường tắt: khoảng cách (số cạnh) giữa hai nút bất kì đo trong khung bằng đúng khoảng cách đo dọc vòng. Đây là các vòng dùng để gọi tên cửa sổ.
export function doXa(ke) { const nho = []; return v => nho[v] ||= (() => { const d = new Int16Array(ke.length).fill(999); d[v] = 0; let lop = [v]; while (lop.length) { const moi = []; for (const x of lop) for (const y of ke[x]) if (d[y] === 999) { d[y] = d[x] + 1; moi.push(y); } lop = moi; } return d; })(); }
export function vongQua(ke, D, v, n, moi = false) {
  const ra = [], di = [v], buoc = () => { const i = di.length; if (i === n) { if (di[1] < di[n - 1] && ke[di[n - 1]].includes(v)) ra.push([...di]); return; }
    for (const w of ke[di[i - 1]]) { if (moi && w < v) continue; if (di.every((u, j) => D(u)[w] === Math.min(i - j, n - i + j))) { di.push(w); buoc(); di.pop(); } } };
  buoc(); return ra;
}
export const timVong = (ke, cho) => { const D = doXa(ke); return cho.flatMap(n => ke.flatMap((_, v) => vongQua(ke, D, v, n, true))); };
// Bỏ các vòng chạy quanh bụng một lồng (tâm vòng trùng tâm lồng): đó không phải cửa sổ.
const nhoCum = {};
export const cumZeo = k => nhoCum[k] ||= (() => { const K = KHUNG_ZEO[k], c = lapCum(K.cum), tam = r => [0, 1, 2].map(i => r.reduce((t, j) => t + c.nut[j][i], 0) / r.length); return { ...c, vong: timVong(c.ke, K.vong).filter(r => K.cum.every(p => xa(p, tam(r)) > 1)) }; })();

/* ---------- 2. MOF-5: toạ độ đo bằng nhiễu xạ tia X đơn tinh thể ở 160 K (Lock và cộng sự 2010, COD 1516294), nhóm Fm-3m ---------- */
export const MOF5 = { a: 25.8643, nt: [['Zn', .206555, .293445, .206555], ['O', .25, .25, .25], ['O', .21953, .28047, .1338], ['C', .25, .25, .11151], ['C', .25, .25, .05376], ['C', .21744, .28256, .02686], ['H', .1949, .3051, .0451]] };
const HV = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
// khoang 0 (rộng): tâm ở (0, 0, 0); khoang 1 (hẹp): tâm ở (½, ½, ½). Lấy 8 nút quanh khoang và 12 thanh nối.
export function mof5(khoang = 1) {
  const c = khoang ? .5 : 0, M = .25 + .14, nt = [], co = new Set();
  for (const [k, ...p] of MOF5.nt) for (const v of HV) for (const d of oct(1)) for (const f of F) {
    const q = v.map((i, j) => { let x = d[j] * p[i] + f[j] - c; return x - Math.round(x); });
    if (q.some(x => Math.abs(x) > M)) continue; const id = k + q.map(x => Math.round(x * 2000)); if (!co.has(id)) { co.add(id); nt.push([k, q.map(x => x * MOF5.a)]); }
  }
  const han = { ZnO: 2.1, CO: 1.4, CC: 1.6, CH: 1.1 }, lk = [];
  nt.forEach(([a, p], i) => { for (let j = i + 1; j < nt.length; j++) { const [b, q] = nt[j], m = han[a + b] || han[b + a]; if (m && Math.abs(p[0] - q[0]) < m && xa(p, q) < m) lk.push([i, j]); } });
  return { nt, lk };
}
const RW = { Zn: 1.39, O: 1.52, C: 1.7, H: 1.2 }; // bán kính van der Waals (Å), Bondi
export const duongKinhKhoang = m => 2 * Math.min(...m.nt.map(([k, p]) => Math.hypot(...p) - RW[k]));

/* ---------- 3. Rây phân tử: cửa sổ danh nghĩa và đường kính động học (nm) ---------- */
export const RAY = { '3A': [.3, 'K⁺'], '4A': [.4, 'Na⁺'], '5A': [.5, 'Ca²⁺'], XY: [.74, ''] };
export const PHAN_TU = { 'H₂O': [.265, 'manh'], 'NH₃': [.26, 'manh'], 'H₂': [.289, 'yeu'], 'CO₂': [.33, 'manh'], 'O₂': [.346, 'yeu'], 'N₂': [.364, 'vua'], 'CH₄': [.38, 'yeu'], 'C₂H₄': [.39, 'vua'], 'C₃H₈': [.43, 'yeu'], 'SF₆': [.55, 'yeu'], 'C₆H₆ (benzene)': [.585, 'vua'] };
export const lot = (d, w) => d < w;

/* ---------- 4. BET ---------- */
export const bet = (x, nm, C) => nm * C * x / ((1 - x) * (1 + (C - 1) * x));
export const M2_MMOL = 6.02214e20 * .162e-18; // m² phủ bởi 1 mmol N2
export const MAU_BET = {
  phang: { ten: 'Bột oxide không xốp', f: x => bet(x, 2.05, 100), x: .9 },
  silica: { ten: 'Silica gel, lỗ vài nm', f: x => { const w = 1 / (1 + (.55 / x) ** 14); return 22 * w + Math.min(22, bet(x, 8.2, 120)) * (1 - w); }, x: .9 },
  mof: { ten: 'MOF vi xốp', f: x => 14 * 900 * x / (1 + 900 * x) + bet(x, .25, 60), x: .9 },
};
export function khopBet(f, lo, hi, n = 12) {
  const d = Array.from({ length: n }, (_, i) => { const x = lo + (hi - lo) * i / (n - 1), q = f(x); return [x, x / (q * (1 - x)), q * (1 - x)]; }), k = khopThang(d.map(p => [p[0], p[1]]));
  const nm = 1 / (k.m + k.c); return { d, k, nm, C: 1 + k.m / k.c, S: nm * M2_MMOL, tang: d.every((p, i) => !i || p[2] >= d[i - 1][2]) };
}

/* ---------- 5. Nước: lượng hấp phụ (kg/kg) theo độ ẩm tương đối x ---------- */
const bac = (x, a, x0, n, b) => x <= 0 ? 0 : a / (1 + (x0 / x) ** n) + b * x;
// MOF-801, MOF-841, UiO-66: hàm bậc thang khớp qua ba điểm đo ở x = 0,1; 0,3; 0,9 (Furukawa 2014). Hai chất còn lại: dạng đường giả định.
export const NUOC = {
  m801: { ten: 'MOF-801', f: x => bac(x, .278, .075, 4.34, .09), do: [[.1, 280], [.3, 380], [.9, 450]] },
  m841: { ten: 'MOF-841', f: x => bac(x, .43, .24, 14, .095), do: [[.1, 10], [.3, 550], [.9, 640]] },
  uio: { ten: 'UiO-66', f: x => bac(x, .33, .36, 8, .11), do: [[.1, 20], [.3, 125], [.9, 535]] },
  zeo: { ten: 'Zeolite giàu aluminium (giả định)', f: x => x <= 0 ? 0 : .26 * x / (.004 + x) + .04 * x },
  gel: { ten: 'Silica gel (giả định)', f: x => .36 * x },
};
export const KG_MOI_CM3 = 18.015 / 22414; // 1 cm³ hơi (0 °C, 1 atm) mỗi gam → g nước mỗi gam
export const hoiBaoHoa = t => .61094 * Math.exp(17.625 * t / (t + 243.04)); // kPa, công thức Magnus
export function chuTrinh(f, { dem, tNong, tNgung }) { const x1 = dem, x2 = Math.min(1, hoiBaoHoa(tNgung) / hoiBaoHoa(tNong)), q1 = f(x1), q2 = Math.min(q1, f(x2)); return { x1, x2, q1, q2, thu: q1 - q2 }; }

/* ---------- 6. Trộn perovskite halide chì. Eg hai đầu: số đo; ở giữa: nội suy ---------- */
export const EG = { FA: [1.48, 2.23, 0], MA: [1.57, 2.29, .33], Cs: [1.73, 2.36, 0] }; // [iodide, bromide, hệ số cong b]
const RA = { FA: ION.A['CH(NH₂)₂⁺'][1], MA: ION.A['CH₃NH₃⁺'][1], Cs: ION.A['Cs⁺'][1] }, RX = k => ION.X[k][1];
export const noiSuy = ([a, b, c], x) => a + (b - a - c) * x + c * x * x;
export function tronHalide({ fa = 0, ma = 0, x = 0, cap = 'IBr' }) {
  const cs = Math.max(0, 1 - fa - ma), ibr = cap === 'IBr', Eg = ibr ? fa * noiSuy(EG.FA, x) + ma * noiSuy(EG.MA, x) + cs * noiSuy(EG.Cs, x) : 2.36 + (3 - 2.36) * x;
  const rA = ibr ? fa * RA.FA + ma * RA.MA + cs * RA.Cs : RA.Cs, rX = ibr ? RX('I⁻') * (1 - x) + RX('Br⁻') * x : RX('Br⁻') * (1 - x) + RX('Cl⁻') * x;
  return { cs, Eg, lam: 1239.84 / Eg, rA, rX, t: dungNap(rA, ION.B['Pb²⁺'][1], rX) };
}
// Màu của bột phản xạ mọi bước sóng dài hơn bờ: tích phân với hàm màu CIE 1931 (dạng gần đúng của Wyman và cộng sự), ánh sáng tới coi như trắng đều. Chân bờ thoải: bột dày còn hấp thụ quá bờ chừng 20 nm (giả định).
const gau = (l, m, a, b) => Math.exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2);
export function mauBot(lam) {
  let X = 0, Y = 0, Z = 0, x0 = 0, y0 = 0, z0 = 0;
  for (let l = 380; l <= 780; l += 4) { const x = 1.056 * gau(l, 599.8, 37.9, 31) + .362 * gau(l, 442, 16, 26.7) - .065 * gau(l, 501.1, 20.4, 26.2), y = .821 * gau(l, 568.8, 46.9, 40.5) + .286 * gau(l, 530.9, 16.3, 31.1), z = 1.217 * gau(l, 437, 11.8, 36) + .681 * gau(l, 459, 26, 13.8), R = .04 + .9 / (1 + Math.exp(-(l - lam - 22) / 9)); X += x * R; Y += y * R; Z += z * R; x0 += x; y0 += y; z0 += z; }
  X *= .9505 / x0; Y /= y0; Z *= 1.089 / z0; // trắng của nguồn ứng với trắng của màn hình
  const g = c => Math.round(255 * Math.min(1, Math.max(0, c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)));
  return [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(g);
}

/* ================= Giao diện ================= */
const mo = cho => { cho.classList.add('pho-do'); return cho; };
const cham = (m, t) => h('span', {}, h('i', { class: 'pd-cham', style: `background:${m}` }), t);
const ghi = (...c) => h('div', { class: 'pd-chu' }, c);
const doc = () => h('div', { 'aria-live': 'polite' });

// Trình xem 3D nhỏ vẽ bằng canvas. lay() → { R, nut: [{p, r, mau}], canh: [{a, b, mau, day}], mat: [{p: [...], mau, mo}], cau: {r, mau} }; toạ độ quanh gốc, màu là biến CSS.
function xem3D(ten, lay, cao = 330) {
  const cv = h('canvas', { tabindex: 0, role: 'img', style: `height:${cao}px;max-width:none;touch-action:pan-y;cursor:grab` }), c = cv.getContext('2d'); let g1 = .42, g2 = .3, raf = 0, rong = 0;
  const ve = () => {
    raf = 0; if (!rong || !cv.isConnected && raf) return; const d = lay(), W = rong, H = cao, r = Math.min(devicePixelRatio || 1, 2), st = getComputedStyle(cv), mauCu = {}, M = m => mauCu[m] ||= st.getPropertyValue(m).trim() || '#888';
    cv.setAttribute('aria-label', ten() + '. Kéo để xoay, hoặc dùng phím mũi tên.'); cv.width = Math.round(W * r); cv.height = Math.round(H * r); c.setTransform(r, 0, 0, r, 0, 0);
    const a = Math.cos(g1), b = Math.sin(g1), e = Math.cos(g2), f = Math.sin(g2), k = Math.min(W, H) / 2 / d.R * .93;
    const q = ([x, y, z]) => { const X = x * a - y * b, Y = x * b + y * a, sau = -Y * e + z * f, u = k / (1 - sau / d.R * .16); return [W / 2 + X * u, H / 2 - (z * e + Y * f) * u, sau, u]; };
    const mot = z => .28 + .72 * Math.min(1, Math.max(0, (z / d.R + 1) / 1.7)), vat = [];
    for (const t of d.canh || []) { const A = q(t.a), B = q(t.b); vat.push([(A[2] + B[2]) / 2, () => { c.globalAlpha = mot((A[2] + B[2]) / 2); c.strokeStyle = M(t.mau); c.lineWidth = Math.max(.8, t.day * (A[3] + B[3]) / 2); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }]); }
    for (const t of d.nut || []) { const A = q(t.p); vat.push([A[2] + .01 * d.R, () => { c.globalAlpha = mot(A[2]); c.fillStyle = M(t.mau); c.beginPath(); c.arc(A[0], A[1], Math.max(1.2, t.r * A[3]), 0, 7); c.fill(); if (t.r * A[3] > 4) { c.lineWidth = 1; c.strokeStyle = M('--mat'); c.stroke(); } }]); }
    for (const t of d.mat || []) { const P = t.p.map(q), z = P.reduce((x, p) => x + p[2], 0) / P.length; vat.push([z - .01 * d.R, () => { c.globalAlpha = t.mo * mot(z); c.fillStyle = M(t.mau); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.globalAlpha = Math.min(1, t.mo * 2) * mot(z); c.strokeStyle = M(t.mau); c.lineWidth = 1.6; c.stroke(); }]); }
    if (d.cau) { const A = q([0, 0, 0]); vat.push([0, () => { c.globalAlpha = .42; c.fillStyle = M(d.cau.mau); c.beginPath(); c.arc(A[0], A[1], d.cau.r * A[3], 0, 7); c.fill(); }]); }
    c.lineJoin = 'round'; vat.sort((x, y) => x[0] - y[0]).forEach(v => v[1]()); c.globalAlpha = 1;
  };
  const lai = () => { raf ||= requestAnimationFrame(ve); };
  const o = noiVe(W => { rong = W; lai(); return cv.isConnected ? null : cv; }); o.lai = lai;
  let keo = null; const xoay = (x, y) => { g1 += x; g2 = Math.max(-1.55, Math.min(1.55, g2 + y)); lai(); };
  cv.addEventListener('pointerdown', e => { keo = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!keo) return; xoay((e.clientX - keo[0]) / 110, (e.clientY - keo[1]) / 110); keo = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { keo = null; }));
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key]; if (k) { e.preventDefault(); xoay(...k); } });
  const toi = matchMedia('(prefers-color-scheme:dark)'), dm = () => o.isConnected ? lai() : toi.removeEventListener('change', dm); toi.addEventListener('change', dm);
  o.nhin = (x, y) => { g1 = x; g2 = y; lai(); }; return o;
}

const MAU_VONG = { 4: '--pd4', 6: '--pd3', 8: '--pd2', 12: '--pd7' };
function zeolite(cho) {
  let k = 'LONG', v = 4, cau = false; const ra = doc(), nutVong = h('div');
  const o3 = xem3D(() => `Khung ${KHUNG_ZEO[k].ten}, tô vòng ${v} cạnh`, () => {
    const c = cumZeo(k), K = KHUNG_ZEO[k], R = Math.max(...c.nut.map(p => Math.hypot(...p))) + .5, sang = c.vong.filter(x => x.length === v);
    return { R, nut: c.nut.map(p => ({ p, r: k === 'LONG' ? .16 : .15, mau: '--pd1' })), canh: c.canh.map(([a, b]) => ({ a: c.nut[a], b: c.nut[b], mau: '--mo', day: .07 })), mat: sang.map(x => ({ p: x.map(i => c.nut[i]), mau: MAU_VONG[v], mo: k === 'LONG' ? .5 : .42 })), cau: cau && K.cau ? { r: K.cau / 2 * K.a / K.aIZA, mau: '--pd5' } : null };
  });
  const veRa = () => { const c = cumZeo(k), K = KHUNG_ZEO[k], n = c.vong.filter(x => x.length === v).length;
    thay(ra, so(`Nút T trong hình: ${c.nut.length}`, `Vòng ${v} cạnh: ${n}`, K.FD && `Cạnh ô mạng: ${tron(K.aIZA / 10 + 1e-9, 3)} nm`, K.cau && `Hốc chứa khối cầu: ${tron(K.cau / 10 + 1e-9, 2)} nm`, K.lot && `Cửa cho lọt: ${tron(K.lot / 10 + 1e-9, 2)} nm`),
      h('p', {}, { LONG: 'Mỗi nút T trong lồng mới có 3 cạnh. Cạnh thứ tư dành để nối ra ngoài.', SOD: 'Các lồng dùng chung mặt. Lối ra rộng nhất chỉ là vòng 6 cạnh.', LTA: 'Tám lồng nối qua vòng 4 cạnh kép. Hốc lớn ở giữa mở ra sáu cửa sổ 8 cạnh.', FAU: 'Mười lồng nối qua vòng 6 cạnh kép. Hốc lớn ở giữa mở ra bốn cửa sổ 12 cạnh.' }[k])); };
  const veVong = () => { const ds = KHUNG_ZEO[k].vong; if (!ds.includes(v)) v = ds.at(-1); thay(nutVong, doi('Tô vòng', ds.map(x => [x, `Vòng ${x}`]), v, x => { v = x; veRa(); o3.lai(); })); };
  const c = doi('Khối cầu trong hốc', [[false, 'Ẩn khối cầu'], [true, 'Hiện khối cầu']], cau, x => { cau = x; o3.lai(); }); c.hidden = true;
  thay(mo(cho), dk(chon('Khung', Object.entries(KHUNG_ZEO).map(([a, b]) => [a, b.ten]), k, x => { k = x; v = KHUNG_ZEO[k].vong.at(-1); c.hidden = k === 'LONG'; veVong(); veRa(); o3.lai(); })), ghi(nutVong, c), o3, ra,
    luu('Mỗi chấm là một nút T (Si hoặc Al), mỗi cạnh là một cầu T–O–T. Mô hình dựng từ hình học các lồng đều; cạnh ô mạng và các đường kính theo IZA.')); veVong(); veRa();
}

const MAU_NT = { Zn: '--pd7', O: '--pd2', C: '--mo', H: '--vien' }, R_NT = { Zn: .62, O: .42, C: .36, H: .22 };
function mof(cho) {
  let kh = 0, kieu = 'nt', cau = true; const m = [mof5(0), mof5(1)], D = m.map(duongKinhKhoang), ra = doc();
  const tu = m.map(x => { const ke = x.nt.map(() => []); x.lk.forEach(([a, b]) => { ke[a].push(b); ke[b].push(a); }); return x.nt.flatMap(([k], i) => { if (k !== 'Zn' || ke[i].length < 4) return []; const o = ke[i].map(j => x.nt[j][1]); return [0, 1, 2, 3].map(t => ({ p: o.filter((_, j) => j !== t), mau: '--pd7', mo: .34 })); }); });
  const o3 = xem3D(() => 'Tám nút và mười hai thanh nối của MOF-5', () => { const x = m[kh], nt = kieu === 'nt';
    return { R: 13.6, nut: x.nt.filter(([k]) => nt || k === 'C').map(([k, p]) => ({ p, r: nt ? R_NT[k] : .2, mau: MAU_NT[k] })), canh: x.lk.map(([a, b]) => ({ a: x.nt[a][1], b: x.nt[b][1], mau: '--mo', day: nt ? .2 : .26 })).filter((_, i) => nt || x.lk[i].every(j => x.nt[j][0] === 'C')), mat: nt ? [] : tu[kh], cau: cau ? { r: D[kh] / 2, mau: '--pd4' } : null }; }, 340);
  const veRa = () => thay(ra, so(`Khoảng cách hai nút: ${tron(MOF5.a / 20, 2)} nm`, `Khoang đang xem: ${tron(D[kh] / 10, 2)} nm`), h('p', {}, !kh ? 'Mặt phẳng của các vòng benzene quay vào khoang này. Khoang rộng hơn.' : 'Cạnh C–H của các vòng benzene chĩa vào khoang này. Khoang hẹp hơn.'));
  thay(mo(cho), ghi(doi('Cách vẽ', [['nt', 'Nguyên tử'], ['khoi', 'Khối ZnO₄']], kieu, v => { kieu = v; o3.lai(); }), doi('Khoang', [[0, 'Khoang rộng'], [1, 'Khoang hẹp']], kh, v => { kh = v; veRa(); o3.lai(); }), doi('Khối cầu', [[true, 'Hiện khối cầu'], [false, 'Ẩn khối cầu']], cau, v => { cau = v; o3.lai(); })), o3,
    ghi(cham('var(--pd7)', 'Zn'), cham('var(--pd2)', 'O'), cham('var(--mo)', 'C'), cham('var(--vien)', 'H'), cham('var(--pd4)', 'phần rỗng')), ra, luu('Toạ độ nguyên tử từ nhiễu xạ tia X ở 160 K. Khối cầu là khối lớn nhất không chạm nguyên tử nào, tính với bán kính van der Waals.')); veRa();
}

function ray(cho) {
  const ten = Object.keys(PHAN_TU), TR = { '3A': 'Rây 3A (K⁺)', '4A': 'Rây 4A (Na⁺)', '5A': 'Rây 5A (Ca²⁺)', XY: 'Zeolite X, Y' }; let r = '4A', a = 'H₂O', b = 'C₂H₄', p = 1, dung = () => {}; const ra = doc();
  const o = noiVe(W => { const H = 236, tl = Math.min(118, W / 3.2), xT = W * .5, day = 20, w = RAY[r][0] * tl, g = svg(W, H, `${TR[r]}: ${a} và ${b} đi tới cửa sổ`);
    g.append(hop(xT + day, 24, W - xT - day, H - 48, `fill:${mau(1)};fill-opacity:.1`), chu(8, 15, 'ngoài'), chu(W - 8, 15, 'trong hốc', 'end'));
    [a, b].forEach((t, i) => { const y = 76 + i * 92, d = PHAN_TU[t][0] * tl, R = d / 2, qua = lot(PHAN_TU[t][0], RAY[r][0]), dau = R + 10, cuoi = qua ? Math.min(W - R - 8, xT + day + (W - xT - day) / 2) : xT - Math.sqrt(Math.max(0, R * R - w * w / 4)), x = dau + (cuoi - dau) * p;
      g.append(hop(xT, i ? y - 46 : 24, day, 46 - w / 2 + (i ? 0 : 6), 'fill:var(--mo)'), hop(xT, y + w / 2, day, (i ? H - 24 : y + 46) - y - w / 2, 'fill:var(--mo)'));
      if (RAY[r][1]) g.append(chu(xT + day + 4, y - w / 2 - 6, RAY[r][1]));
      g.append(s('circle', { cx: x, cy: y, r: R, style: `fill:${mau(qua ? 3 : 2)};fill-opacity:.75;stroke:var(--muc);stroke-width:1.2` }), chu(Math.max(38, Math.min(W - 40, x)), y + R + 15, t.split(' ')[0], 'middle')); });
    g.append(duong(12, H - 8, 12 + tl * .5, H - 8, 'stroke:var(--muc);stroke-width:2'), chu(18 + tl * .5, H - 4, '0,5 nm')); return g; });
  const KET = { manh: 'bị cation giữ mạnh', vua: 'bị cation giữ vừa', yeu: 'bị giữ yếu' };
  const ve = () => { dung(); const w = RAY[r][0], q = [a, b].map(t => lot(PHAN_TU[t][0], w)), sat = [...new Set([a, b])].filter(t => Math.abs(PHAN_TU[t][0] - w) < .035);
    thay(ra, so(`Cửa sổ: ${tron(w, 2)} nm`, `${a}: ${tron(PHAN_TU[a][0], 3)} nm`, a !== b && `${b}: ${tron(PHAN_TU[b][0], 3)} nm`), h('ul', {}, [a, b].filter((t, i) => !i || t !== a).map(t => h('li', {}, `${t}: ${lot(PHAN_TU[t][0], w) ? `lọt, ${KET[PHAN_TU[t][1]]}.` : 'không lọt.'}`)),
      a !== b && h('li', {}, q[0] !== q[1] ? 'Tách được nhờ kích thước.' : q[0] ? 'Cả hai đều lọt: chỉ tách được nếu lực giữ khác nhau.' : 'Cả hai đều bị chặn.')), sat.length ? h('p', {}, `Chênh dưới 0,035 nm: ${sat.join(', ')}. Khung dao động theo nhiệt độ nên kết luận này chỉ gần đúng.`) : null);
    dung = chay(o, 1100, x => { p = x; o.ve(); }); };
  thay(mo(cho), dk(chon('Rây', Object.entries(TR), r, v => { r = v; ve(); }), chon('Phân tử thứ nhất', ten, a, v => { a = v; ve(); }), chon('Phân tử thứ hai', ten, b, v => { b = v; ve(); })), o, ra, luu('Cửa sổ là giá trị danh nghĩa. Chỉ so kích thước, không tính tốc độ khuếch tán. Mức giữ là so sánh định tính.')); ve();
}

function betMP(cho) {
  let k = 'phang', lo = .05, hi = .3; const ra = doc(), K = () => khopBet(MAU_BET[k].f, lo, hi);
  const o1 = noiVe(W => { const M = MAU_BET[k], r = K(), cao = M.f(M.x) * 1.12; return doThi(W, { cao: 230, x: [0, 1], y: [0, cao], tenX: 'p/p₀', tenY: 'N₂ hấp phụ (mmol/g)', ten: 'Đường đẳng nhiệt hấp phụ nitrogen ở 77 K', vung: [{ p: [[lo, 0], [hi, 0], [hi, cao], [lo, cao]], mau: mau(3), mo: .16 }], duong: [{ p: Array.from({ length: 181 }, (_, i) => { const x = (i / 180) ** 2 * M.x; return [x, x ? M.f(x) : 0]; }), mau: mau(1) }, r.nm > 0 && { p: [[0, r.nm], [1, r.nm]], mau: mau(2), dut: '5 4', day: 1.4 }].filter(Boolean) }); });
  const o2 = noiVe(W => { const r = K(), y = r.d.map(p => p[1]), cao = Math.max(...y) * 1.15, n = Math.min(0, r.k.c * 1.3); return doThi(W, { cao: 220, trai: 58, x: [0, hi * 1.08], y: [n, cao], tenX: 'p/p₀', tenY: 'x : [n(1 − x)]', ten: 'Đồ thị BET', duong: [{ p: [[0, r.k.c], [hi * 1.08, r.k.c + r.k.m * hi * 1.08]], mau: mau(2) }], diem: r.d.map(p => ({ x: p[0], y: p[1], mau: mau(1), r: 3.5 })) }); });
  const ve = () => { o1.ve(); o2.ve(); const r = K(), tot = r.C > 0 && r.tang && r.k.r2 > .999;
    thay(ra, so(`nₘ = ${tron(r.nm, 2)} mmol/g`, `C = ${tron(r.C, 0)}`, `S = ${tron(r.S, 0)} m²/g`, `R² = ${tron(r.k.r2, 4)}`), h('ul', {}, h('li', {}, r.C > 0 ? 'C dương: đạt.' : 'C âm: không có nghĩa vật lí.'), h('li', {}, r.tang ? 'n(1 − x) tăng suốt đoạn: đạt.' : 'n(1 − x) có chỗ giảm: đoạn đã chọn quá rộng về bên phải.'), h('li', {}, r.k.r2 > .999 ? 'Các điểm thẳng hàng: đạt.' : 'Các điểm chưa thẳng hàng.')), h('p', {}, tot ? 'Dùng được diện tích này.' : 'Hãy dời đoạn tính rồi xem lại.')); };
  const t1 = thanh('Mép trái', .002, .2, .002, lo, '', v => { lo = v; if (hi < lo + .02) { hi = lo + .02; t2.dat(hi); } ve(); }, 3), t2 = thanh('Mép phải', .02, .5, .005, hi, '', v => { hi = v; if (lo > hi - .018) { lo = Math.max(.002, hi - .018); t1.dat(lo); } ve(); }, 3);
  thay(mo(cho), dk(chon('Mẫu', Object.entries(MAU_BET).map(([a, b]) => [a, b.ten]), k, v => { k = v; ve(); })), dk(t1, t2), h('div', { class: 'mp-ba' }, o1, o2), ra, luu('Ba đường đẳng nhiệt là số giả định. x = p/p₀; n là lượng N₂ hấp phụ. Nét đứt: lượng đơn lớp nₘ.')); ve();
}

function nuoc(cho) {
  let k = 'm801', dem = .35, tDem = 20, tNong = 75, tNgung = 30; const ra = doc(), T = () => chuTrinh(NUOC[k].f, { dem, tNong, tNgung });
  const o = noiVe(W => { const N = NUOC[k], r = T(), gan = Math.abs(r.x1 - r.x2) < .45 && Math.abs(r.q1 - r.q2) < .1, xa = (tren, q) => tren ? -22 : q < .06 ? -7 : 18; return doThi(W, { cao: 270, x: [0, 1], y: [0, .6], tenX: 'độ ẩm tương đối', tenY: 'nước (kg cho mỗi kg vật liệu)', soX: x => tron(x * 100) + '%', ten: 'Đường hấp phụ nước', vung: [{ p: [[0, r.q2], [1, r.q2], [1, r.q1], [0, r.q1]], mau: mau(3), mo: .18 }], duong: [{ f: N.f, mau: mau(1) }],
    diem: [...(N.do || []).map(([x, v]) => ({ x, y: v * KG_MOI_CM3, mau: 'var(--mo)', r: 4 })), { x: r.x1, y: r.q1, mau: mau(7), r: 6.5, nhan: 'ban đêm', neo: r.x1 < .2 ? 'middle' : 'end', dx: r.x1 < .2 ? 0 : -8, dy: gan ? xa(r.q1 >= r.q2, r.q1) : r.x1 < .2 ? -10 : -5 }, { x: r.x2, y: r.q2, mau: mau(2), r: 6.5, nhan: 'ban ngày', neo: r.x2 > .75 ? 'end' : 'start', dx: r.x2 > .75 ? -9 : 9, dy: gan ? xa(r.q2 > r.q1, r.q2) : r.q2 < .06 ? -7 : 15 }] }); });
  const ve = () => { o.ve(); const r = T(), hoi = dem * hoiBaoHoa(tDem) * 1e3 * 18.015 / (8.314 * (tDem + 273.15));
    thay(ra, so(`Đêm: ${tron(r.q1, 2)} kg/kg`, `Ngày: ${tron(r.q2, 2)} kg/kg`, `Thu được: ${tron(r.thu, 2)} L cho mỗi kg`, `Độ ẩm trong hộp ban ngày: ${tron(r.x2 * 100, 1)}%`, `Hơi nước trong không khí đêm: ${tron(hoi, 1)} g/m³`),
      h('p', {}, r.q1 < .1 ? 'Ban đêm vật liệu hút quá ít: độ ẩm chưa tới bậc thang.' : r.thu < .25 * r.q1 ? 'Vật liệu hút được nhưng giữ quá chặt: cần nóng hơn hoặc bộ ngưng mát hơn.' : r.q2 > .25 * r.q1 ? 'Mới nhả được một phần nước.' : 'Bậc thang nằm giữa hai độ ẩm: gần như toàn bộ nước được nhả ra.')); };
  thay(mo(cho), dk(chon('Vật liệu', Object.entries(NUOC).map(([a, b]) => [a, b.ten]), k, v => { k = v; ve(); }), thanh('Độ ẩm ban đêm', .05, .95, .01, dem, '', v => { dem = v; ve(); }, v => tron(v * 100) + '%'), thanh('Nhiệt độ ban đêm', 5, 30, 1, tDem, ' °C', v => { tDem = v; ve(); })),
    dk(thanh('Vật liệu được nắng nung tới', 35, 120, 1, tNong, ' °C', v => { tNong = v; ve(); }), thanh('Nhiệt độ bộ ngưng tụ', 10, 45, 1, tNgung, ' °C', v => { tNgung = v; ve(); })), o, ra,
    luu('Chấm xám: số đo ở 25 °C. Mô hình: một chu trình mỗi ngày, hấp phụ tới cân bằng, đường cong theo độ ẩm tương đối coi như không đổi theo nhiệt độ.')); ve();
}

function tronMP(cho) {
  let cap = 'IBr', fa = .8, ma = .15, x = .15; const ra = doc(), T = () => tronHalide({ fa, ma, x, cap });
  const o = noiVe(W => { const r = T(), ds = Array.from({ length: 41 }, (_, i) => [i / 40, tronHalide({ fa, ma, x: i / 40, cap }).Eg]); return doThi(W, { cao: 230, x: [0, 1], y: [1.4, 3.1], tenX: cap === 'IBr' ? 'phần Br trong halogen' : 'phần Cl trong halogen', tenY: 'Eg (eV)', ten: 'Năng lượng vùng cấm theo thành phần', duong: [{ p: ds, mau: mau(1), dut: 1 }], diem: [{ x: 0, y: ds[0][1], mau: 'var(--mo)', r: 4 }, { x: 1, y: ds[40][1], mau: 'var(--mo)', r: 4 }, { x, y: r.Eg, mau: mau(2), r: 7 }] }); });
  const pho = noiVe(W => { const r = T(), g = svg(W, 74, `Bờ hấp thụ ở ${tron(r.lam)} nm`), X = l => 10 + (l - 380) / 470 * (W - 20), id = 'pq' + Math.random().toString(36).slice(2, 8), m = [[380, '#6a3fa8'], [450, '#3f6fd8'], [490, '#3a9e5c'], [570, '#efd24a'], [600, '#e88c2e'], [650, '#d0323f'], [750, '#7a1f2b']], e = Math.max(380, Math.min(850, r.lam));
    g.append(s('defs', {}, s('linearGradient', { id }, m.map(([l, c]) => s('stop', { offset: (l - 380) / 370, 'stop-color': c })))), hop(X(380), 22, X(750) - X(380), 24, `fill:url(#${id})`), hop(X(380), 22, X(e) - X(380), 24, 'fill:#000;fill-opacity:.62'), duong(X(e), 16, X(e), 52, 'stroke:var(--muc);stroke-width:2.5'), chu(Math.max(60, Math.min(W - 64, X(e))), 12, `bờ ${tron(r.lam)} nm`, 'middle'), chu(X(380), 64, '380'), chu(X(750), 64, '750 nm', 'middle')); return g; });
  const ve = () => { o.ve(); pho.ve(); const r = T(), c = mauBot(r.lam), ibr = cap === 'IBr'; tF.hidden = tM.hidden = !ibr;
    thay(ra, h('p', { style: 'display:flex;align-items:center;gap:10px' }, h('span', { role: 'img', 'aria-label': 'Màu dự đoán của bột', style: `display:inline-block;width:64px;height:40px;border-radius:8px;border:1px solid var(--vien);background:rgb(${c})` }), 'màu dự đoán của bột'),
      so(`Cs ${tron(ibr ? r.cs : 1, 2)}`, ibr && `FA ${tron(fa, 2)}`, ibr && `MA ${tron(ma, 2)}`, `Eg ≈ ${tron(r.Eg, 2)} eV`, `bờ ≈ ${tron(r.lam)} nm`, `t = ${tron(r.t, 3)}`, `r(A) = ${tron(r.rA, 0)} pm`),
      h('ul', {}, h('li', {}, r.t < .9 ? 't dưới 0,9: bát diện nghiêng, kém bền (CsPbI₃ dễ chuyển sang pha vàng).' : r.t <= 1 ? 't trong khoảng 0,9–1,0: thuận lợi cho perovskite.' : 't trên 1,0: cation A quá lớn.'), h('li', {}, r.lam > 780 ? 'Hấp thụ toàn bộ vùng khả kiến.' : r.lam > 720 ? 'Hấp thụ gần hết vùng khả kiến.' : r.lam > 600 ? 'Chỉ để lại ánh sáng đỏ.' : r.lam > 480 ? 'Hấp thụ tím, lam và một phần lục.' : 'Chỉ hấp thụ một phần tím.'), h('li', {}, [0, 1].includes(x) && (!ibr || [fa, ma, r.cs].some(v => v > .999)) ? 'Chất đầu dãy: Eg là số đo.' : 'Hỗn hợp: Eg là số nội suy, không phải số đo.'))); };
  const tF = thanh('Phần FA', 0, 1, .05, fa, '', v => { fa = v; if (fa + ma > 1) { ma = Math.round((1 - fa) * 100) / 100; tM.dat(ma); } ve(); }, 2), tM = thanh('Phần MA', 0, 1, .05, ma, '', v => { ma = v; if (fa + ma > 1) { fa = Math.round((1 - ma) * 100) / 100; tF.dat(fa); } ve(); }, 2);
  thay(mo(cho), dk(chon('Cặp halogen', [['IBr', 'I và Br'], ['BrCl', 'Br và Cl (chỉ với Cs)']], cap, v => { cap = v; ve(); }), thanh('Phần halogen nhẹ hơn', 0, 1, .05, x, '', v => { x = v; ve(); }, 2)), dk(tF, tM), pho, o, ra,
    luu('FA = CH(NH₂)₂⁺, MA = CH₃NH₃⁺; phần còn lại là Cs⁺. Eg ở hai đầu dãy (chấm xám) là số đo khi chỉ có một cation; mọi giá trị khác là nội suy. Màu tính từ bờ hấp thụ, chỉ để hình dung.')); ve();
}

export const CO = { 'vlvc-khung-zeolite': zeolite, 'vlvc-khung-mof5': mof, 'vlvc-khung-ray': ray, 'vlvc-khung-bet': betMP, 'vlvc-khung-nuoc': nuoc, 'vlvc-khung-tron': tronMP };
