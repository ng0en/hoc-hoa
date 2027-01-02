// Mô phỏng về men, thuỷ tinh, màu (buổi 8) và nung clinker (buổi 1) của Vật liệu vô cơ.
// Nửa đầu: hàm tính thuần, có kiểm thử ở cong-cu/mp-men.test.mjs. Nửa sau: giao diện.
import { h, s, thay, tron, thanh, chon, doi, dk, luu, bang, mau, noiVe, doThi, svg, chu, hop, duong, muiTen, so } from '../hdc2/khung.js';

// ---------- Men: đơn → Seger → giãn nở → ứng suất ----------
export const M = { SiO2: 60.08, Al2O3: 101.96, Fe2O3: 159.69, CaO: 56.08, MgO: 40.30, Na2O: 61.98, K2O: 94.20, B2O3: 69.62, H2O: 18.02, CO2: 44.01 };
const tuCT = ct => { const t = Object.entries(ct).reduce((a, [k, n]) => a + n * M[k], 0); return Object.fromEntries(Object.entries(ct).filter(([k]) => k !== 'H2O' && k !== 'CO2').map(([k, n]) => [k, n * M[k] / t * 100])); };
// % khối lượng oxide để lại sau nung
export const NGUYEN_LIEU = {
  thuyTinh: { ten: 'Bột thuỷ tinh', ox: { SiO2: 73, Na2O: 15, CaO: 12 } },
  borax: { ten: 'Borax', ox: tuCT({ Na2O: 1, B2O3: 2, H2O: 10 }) },
  caoLanh: { ten: 'Cao lanh', ox: tuCT({ Al2O3: 1, SiO2: 2, H2O: 2 }) },
  daVoi: { ten: 'Đá vôi', ox: tuCT({ CaO: 1, CO2: 1 }) },
  thachAnh: { ten: 'Thạch anh', ox: { SiO2: 100 } },
  troTrau: { ten: 'Tro trấu', ox: { SiO2: 90.75, Al2O3: 0.52, Fe2O3: 0.48, CaO: 1.04, MgO: 0.56, K2O: 1.34, Na2O: 0.67 } },
  troCui: { ten: 'Tro củi', ox: { SiO2: 7, CaO: 37, MgO: 11, K2O: 16, Na2O: 1 } },
  voiSong: { ten: 'Vôi sống', ox: { CaO: 100 } },
  datSet: { ten: 'Đất sét đỏ', ox: { SiO2: 62, Al2O3: 20, Fe2O3: 6, K2O: 2.5 } },
};
const BASE = ['Na2O', 'K2O', 'CaO', 'MgO'];
// don: { tên nguyên liệu: số phần khối lượng } → số gam, số mol, công thức Seger (tổng basic oxide = 1)
export function seger(don) {
  const g = {}; for (const [k, m] of Object.entries(don)) for (const [o, p] of Object.entries(NGUYEN_LIEU[k].ox)) g[o] = (g[o] || 0) + m * p / 100;
  const mol = Object.fromEntries(Object.entries(g).map(([o, x]) => [o, x / M[o]])), ro = BASE.reduce((a, o) => a + (mol[o] || 0), 0);
  return { g, mol, ro, s: ro > 1e-9 ? Object.fromEntries(Object.entries(mol).map(([o, x]) => [o, x / ro])) : null };
}
// Hệ số giãn nở dài (10⁻⁶ K⁻¹, khoảng 20–400 °C) theo mô hình cộng tính của Appen, thành phần % mol
export function appen(mol) {
  const t = Object.values(mol).reduce((a, b) => a + b, 0); if (!t) return NaN;
  const p = k => (mol[k] || 0) / t * 100, S = p('SiO2'), B = p('B2O3');
  const F = B ? (p('Na2O') + p('K2O') + .7 * p('CaO') + .3 * p('MgO') - p('Al2O3')) / B : 0;
  const he = { SiO2: S >= 67 ? 10.5 - .1 * S : 3.8, B2O3: -1.25 * Math.max(0, Math.min(4, F)), Al2O3: -3, Na2O: 39.5, K2O: p('Na2O') > 1 ? 46.5 : 42, CaO: 13, MgO: 6 };
  return Object.entries(he).reduce((a, [k, x]) => a + x * p(k) / 100, 0);
}
export const CO_HOC = { E: 69, nu: .23, ben: 69, dT: 475, bong: -150 }; // GPa, –, MPa, K, MPa (mốc bong là giả định)
export const ungSuat = (aMen, aXuong, c = CO_HOC) => c.E * 1e9 * (aMen - aXuong) * 1e-6 * c.dT / (1 - c.nu) / 1e6;
export const ketLuan = x => x > CO_HOC.ben ? 'ran' : x > 0 ? 'keo' : x >= CO_HOC.bong ? 'tot' : 'bong';

// ---------- Mạng thuỷ tinh: x% mol oxide biến tính, a% mol Al2O3, còn lại SiO2 ----------
export function mang(x, a = 0) {
  const T = (100 - x - a) + 2 * a, nbo = Math.max(0, 2 * (x - a)); // mỗi Al2O3 giữ một Na2O để bù điện tích cho 2 AlO4⁻
  return { nbo: nbo / T, cau: 4 - nbo / T, cat: nbo / 2 / (2 * T), alT: 2 * a / T };
}

// ---------- Độ nhớt: phương trình Vogel–Fulcher–Tammann, log10 η (Pa·s) ----------
export const THUY_TINH = {
  soda: { ten: 'Soda–vôi (chuẩn DGG 1)', A: -2.5835, B: 4331.63, T0: 247.639 },
  boro: { ten: 'Borosilicate (NIST 717a)', A: -2.5602, B: 4852.2, T0: 192.462 },
};
export const logNhot = (k, T) => { const v = THUY_TINH[k]; return v.A + v.B / (T - v.T0); };
export const nhietDoNhot = (k, lg) => { const v = THUY_TINH[k]; return v.T0 + v.B / (lg - v.A); };
export const MOC = [['Nóng chảy', 1], ['Làm việc', 3], ['Mềm', Math.log10(4e6)], ['Ủ', 12], ['Biến dạng', Math.log10(3e13)]];
// Mặt ngoài lớp men dày d (mm) trên vách đứng trượt xuống bao nhiêu mm sau t phút: ρgd²t/(2η)
export const truotMen = (lg, d, t, rho = 2500) => rho * 9.81 * (d / 1000) ** 2 * t * 60 / (2 * 10 ** lg) * 1000;

// ---------- Màu men: phổ hấp thụ mô hình → màu ----------
// Dải [tâm nm, độ rộng nm, độ hấp thụ ứng với 1% oxide]. Vị trí dải chính theo tài liệu; cường độ tương đối là giả định.
const DAI_ION = {
  Co2: [[538, 24, 2.3], [590, 24, 3.2], [645, 26, 2.9]],
  Cu2: [[800, 128, .80]], Cu2ct: [[385, 52, .42]], Cu0: [[562, 28, 1.1], [440, 65, .75]],
  Fe3: [[375, 48, .42], [440, 48, .20], [520, 75, .12]], Fe2: [[1000, 220, .40], [385, 50, .16]],
  Mn3: [[490, 62, .62], [620, 60, .22]], Mn2: [[420, 30, .06]],
  Cr3: [[440, 38, 1.5], [650, 48, 1.25]],
};
export const OXIDE_MAU = { CoO: ['CoO', 'Co²⁺', 'Co²⁺', 2], CuO: ['CuO', 'Cu²⁺', 'Cu⁺, Cu', 6], Fe2O3: ['Fe₂O₃', 'Fe³⁺', 'Fe²⁺', 8], MnO2: ['MnO₂', 'Mn³⁺', 'Mn²⁺', 8], Cr2O3: ['Cr₂O₃', 'Cr³⁺', 'Cr³⁺', 4] };
// ds: {CoO: %, …}; khu: 0 (oxihoá) … 1 (khử mạnh); kiem: men nền nhiều kiềm
export function hapThu(l, ds, khu = 0, kiem = false) {
  const d = (ion, c) => c <= 0 ? 0 : DAI_ION[ion].reduce((a, [m, r, e]) => a + e * c * Math.exp(-(((l - m) / r) ** 2) / 2), 0), ox = 1 - khu, c = k => ds[k] || 0;
  return d('Co2', c('CoO')) + d('Cu2', c('CuO') * ox) + d('Cu2ct', c('CuO') * ox * (kiem ? .12 : 1)) + d('Cu0', c('CuO') * khu * khu) + d('Fe3', c('Fe2O3') * ox) + d('Fe2', c('Fe2O3') * khu) + d('Mn3', c('MnO2') * ox) + d('Mn2', c('MnO2') * khu) + d('Cr3', c('Cr2O3'));
}
const gs = (l, m, a, b) => Math.exp(-(((l - m) / (l < m ? a : b)) ** 2) / 2);
const CMF = l => [1.056 * gs(l, 599.8, 37.9, 31) + .362 * gs(l, 442, 16, 26.7) - .065 * gs(l, 501.1, 20.4, 26.2), .821 * gs(l, 568.8, 46.9, 40.5) + .286 * gs(l, 530.9, 16.3, 31.1), 1.217 * gs(l, 437, 11.8, 36) + .681 * gs(l, 459, 26, 13.8)];
export function mauMen(ds, khu, kiem) {
  const X = [0, 0, 0], W = [0, 0, 0];
  for (let l = 390; l <= 710; l += 5) { const c = CMF(l), t = .95 * 10 ** -hapThu(l, ds, khu, kiem) + .03; for (let i = 0; i < 3; i++) { X[i] += c[i] * t; W[i] += c[i]; } }
  const [x, y, z] = X.map((v, i) => v / W[i] * [.9505, 1, 1.089][i]);
  return [3.2406 * x - 1.5372 * y - .4986 * z, -.9689 * x + 1.8758 * y + .0415 * z, .0557 * x - .204 * y + 1.057 * z].map(v => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)); });
}

// ---------- Thôi nhiễm chì: giới hạn của QCVN 12-4:2015/BYT cho gốm, sứ (mg/L) ----------
export function gioiHan(loai, V) { if (loai === 'coc') return { Pb: .5, Cd: .25 }; if (loai === 'nau') return { Pb: .5, Cd: .05 }; return V < 1100 ? { Pb: 2, Cd: .5 } : V < 3000 ? { Pb: 1, Cd: .25 } : { Pb: .5, Cd: .25 }; }

// ---------- Lò clinker: gam mỗi chất cho 100 g clinker (S 21,8; A 5,4; F 3,4) ----------
const buoc = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const PL = { S: 21.8, A: 5.4, F: 3.4 };
export function loClinker(T, KH = .9) {
  const { S, A, F } = PL, CaO = KH * 2.8 * S + 1.65 * A + .351 * F;
  const d = buoc(650, 1050, T), b = buoc(700, 1200, T), f = buoc(800, 1250, T), l = buoc(1300, 1400, T), a = buoc(1300, 1450, T);
  const cA = 1.65 * A + .351 * F, af = (2.65 * A - 1.692 * F + 3.043 * F) * f, duMax = CaO - cA - 1.867 * S, C3S = a * Math.min(4.071 * duMax, 2.867 * S / .7544);
  const C2S = 2.867 * S * b - .7544 * C3S, H2O = 36.04 / 101.96 * A * (1 - buoc(400, 600, T));
  return { CaCO3: CaO * (1 - d) * 100.09 / 56.08, set: (S * (1 - b) + (A + F) * (1 - f)) + H2O, CaO: Math.max(0, CaO * d - 1.867 * S * b - cA * f - C3S / 4.071), C2S, af: af * (1 - l), long: af * l, C3S };
}

// ---------- Quy tắc đòn bẩy CaO–SiO2, 60–90% mol CaO, 1000–1450 °C ----------
const PHA = { C3S2: [60, 288.4 / 5], C2S: [200 / 3, 172.24 / 3], C3S: [75, 228.32 / 4], CaO: [100, 56.08] };
export function donBay(x, T) {
  const ds = T >= 1250 ? ['C3S2', 'C2S', 'C3S', 'CaO'] : ['C3S2', 'C2S', 'CaO'];
  let i = ds.findIndex((k, j) => j < ds.length - 1 && x <= PHA[ds[j + 1]][0] + 1e-9); if (i < 0) i = ds.length - 2;
  const [p, q] = [ds[i], ds[i + 1]], [a, ma] = PHA[p], [b, mb] = PHA[q], f = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return { p, q, a, b, molQ: f, molP: 1 - f, gQ: f * mb / (f * mb + (1 - f) * ma), gP: (1 - f) * ma / (f * mb + (1 - f) * ma) };
}

// ==================== Giao diện ====================
const ct = k => k.replace(/\d/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]);
const kq0 = () => h('div', { 'aria-live': 'polite' });
const NHAN = { ran: 'Men bị kéo quá độ bền: rạn men.', keo: 'Men bị kéo: có thể rạn về sau.', tot: 'Men chịu nén nhẹ: tốt.', bong: 'Men bị nén mạnh: có thể bong ở mép.' };

// Mặt cắt men trên xương: vết rạn dày theo ứng suất kéo
function matCat(W, x) {
  const H = 150, L = 24, R = W - 24, kl = ketLuan(x), g = svg(W, H, NHAN[kl], hop(L, 62, R - L, 58, 'fill:#c98f68'), hop(L, 42, kl === 'bong' ? R - L - 46 : R - L, 20, 'fill:#9cc8e6'), chu(W / 2, 96, 'xương', 'middle'));
  g.lastChild.setAttribute('style', 'fill:#241a12;stroke:none'); // chữ trên nền nâu cố định
  if (kl === 'bong') g.append(s('path', { d: `M${R - 46} 42L${R - 4} 22l5 19L${R - 46} 62Z`, style: 'fill:#9cc8e6' }));
  const n = kl === 'ran' ? Math.min(40, Math.round(3 + (x - CO_HOC.ben) / 8)) : 0;
  for (let i = 1; i <= n; i++) { const a = L + (R - L) * i / (n + 1) + Math.sin(i * 7.3) * 3; g.append(s('path', { d: `M${a} 42l2 7l-3 6l2 7`, style: 'fill:none;stroke:#18213a;stroke-width:1.3' })); }
  const c = mau(x > 0 ? 2 : 1), dai = Math.min(60, 12 + Math.abs(x) / 4), m = W / 2;
  if (Math.abs(x) > 1) g.append(x > 0 ? muiTen(m - 14, 30, m - 14 - dai, 30, c) : muiTen(m - 14 - dai, 30, m - 14, 30, c), x > 0 ? muiTen(m + 14, 30, m + 14 + dai, 30, c) : muiTen(m + 14 + dai, 30, m + 14, 30, c));
  g.append(chu(m, 16, x > 1 ? 'men bị kéo' : x < -1 ? 'men bị nén' : 'men không chịu lực', 'middle'), chu(L, 140, 'Bề dày men vẽ phóng to')); return g;
}
function donMen(o, cac, aX, ghi) {
  const m = Object.fromEntries(cac.map(([k, v]) => [k, v])); let xuong = aX; const kq = kq0(); let sg = 0;
  const hinh = noiVe(W => matCat(W, sg));
  const ve = () => {
    const r = seger(m), t = Object.values(m).reduce((a, b) => a + b, 0);
    if (!r.s || !(r.mol.SiO2 > 0)) { sg = 0; hinh.ve(); thay(kq, h('p', { class: 'loi' }, 'Cần có cả chất trợ chảy và SiO₂.')); return; }
    const tra = Object.fromEntries(Object.entries(r.mol).filter(([k]) => k !== 'Fe2O3')), a = appen(tra); sg = ungSuat(a, xuong); hinh.ve(); const c = (...k) => k.filter(x => r.s[x] > .0005).map(x => `${tron(r.s[x], 3)} ${ct(x)}`).join(' · ') || '–';
    thay(kq, h('p', {}, h('b', {}, NHAN[ketLuan(sg)])), so(`α men: ${tron(a, 1)} × 10⁻⁶ K⁻¹`, `α xương: ${tron(xuong, 1)} × 10⁻⁶ K⁻¹`, `σ: ${sg > 0 ? '+' : ''}${tron(sg)} MPa`),
      bang(['Basic oxide', 'Trung tính', 'Acidic oxide'], [[c(...BASE), c('Al2O3', 'B2O3', 'Fe2O3'), c('SiO2')]]), h('p', { class: 'pd-luu' }, `Tổng số phần đã cân: ${tron(t)}.`));
  };
  thay(o, dk(cac.map(([k, v, max]) => thanh(NGUYEN_LIEU[k].ten, 0, max || 100, 1, v, '', x => { m[k] = x; ve(); }))), dk(thanh('α của xương', 3, 12, .1, xuong, ' × 10⁻⁶ K⁻¹', x => { xuong = x; ve(); }, 1)), hinh, kq, luu(ghi)); ve();
}
const menSeger = o => donMen(o, [['thuyTinh', 55], ['borax', 35], ['caoLanh', 10, 60], ['thachAnh', 0, 60], ['daVoi', 0, 60]], 7, 'Mô hình. α men cộng theo hệ số Appen (20–400 °C). E = 69 GPa, ν = 0,23, độ bền 69 MPa, nguội 475 °C. Mốc bong −150 MPa là số giả định.');
const menTro = o => donMen(o, [['troTrau', 35], ['troCui', 10], ['voiSong', 20], ['datSet', 35]], 6, 'Mô hình. Tro trấu: số đo ở Việt Nam. Tro củi: trung bình 6 loại tro, bỏ qua P₂O₅. Đất sét đỏ và α xương: số giả định. Fe₂O₃ không tính vào α.');

// Mạng thuỷ tinh hai chiều
function mangThuyTinh(o) {
  let x = 15, a = 0, loai = 'Na'; const kq = kq0();
  const nn = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const hinh = noiVe(W => {
    const r = mang(x, a), e = 24, w = Math.sqrt(3) * e, cot = Math.max(3, Math.floor((W - 30) / w - .5)), hang = 5, D = [], K = new Map(), C = new Map();
    const lay = (px, py) => { const k = `${Math.round(px)}_${Math.round(py)}`; if (!K.has(k)) { K.set(k, D.length); D.push({ x: px, y: py }); } return K.get(k); }, le = (W - (cot + .5) * w) / 2;
    for (let j = 0; j < hang; j++) for (let i = 0; i < cot; i++) { const cx = le + w / 2 + (i + (j % 2) / 2) * w, cy = 34 + j * 1.5 * e, g = [0, 1, 2, 3, 4, 5].map(k => lay(cx + e * Math.cos(Math.PI / 6 + k * Math.PI / 3), cy + e * Math.sin(Math.PI / 6 + k * Math.PI / 3))); g.forEach((p, k) => { const q = g[(k + 1) % 6]; C.set(p < q ? `${p}-${q}` : `${q}-${p}`, [p, q].sort((u, v) => u - v)); }); }
    D.forEach((d, i) => { d.x += (nn(i, 1) - .5) * 9; d.y += (nn(i, 2) - .5) * 9; });
    const canh = [...C.values()], thu = canh.map((_, i) => i).sort((p, q) => nn(p, 5) - nn(q, 5)), cat = new Set(thu.slice(0, Math.round(r.cat * canh.length))), al = new Set(D.map((_, i) => i).sort((p, q) => nn(p, 7) - nn(q, 7)).slice(0, Math.round(r.alT * D.length)));
    const G = svg(W, 34 + 1.5 * e * 4 + e + 14, `Mạng thuỷ tinh, mỗi tứ diện còn ${tron(r.cau, 2)} oxygen cầu nối`), net = 'stroke:var(--mo);stroke-width:1.6', cham = (px, py, rr, f) => s('circle', { cx: px, cy: py, r: rr, style: `fill:${f};stroke:var(--mat);stroke-width:1` }), tren = [];
    canh.forEach(([p, q], i) => { const P = D[p], Q = D[q], mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2, L = Math.hypot(Q.x - P.x, Q.y - P.y), nx = -(Q.y - P.y) / L, ny = (Q.x - P.x) / L;
      if (!cat.has(i)) { G.append(duong(P.x, P.y, Q.x, Q.y, net)); tren.push(cham(mx, my, 4.4, mau(1))); return; }
      for (const [U, V] of [[P, Q], [Q, P]]) { const ux = U.x + .3 * (V.x - U.x), uy = U.y + .3 * (V.y - U.y); G.append(duong(U.x, U.y, ux, uy, net)); tren.push(cham(ux, uy, 4.4, mau(2))); }
      tren.push(...(loai === 'Na' ? [cham(mx + nx * 11, my + ny * 11, 5.6, mau(7)), cham(mx - nx * 11, my - ny * 11, 5.6, mau(7))] : [cham(mx + nx * 9, my + ny * 9, 7, mau(3))])); });
    D.forEach((d, i) => { G.append(cham(d.x, d.y, al.has(i) ? 5 : 3.4, al.has(i) ? mau(4) : 'var(--muc)')); if (al.has(i) && (loai === 'Na' || i % 2)) tren.push(cham(d.x + 9, d.y + 9, loai === 'Na' ? 5.6 : 7, mau(loai === 'Na' ? 7 : 3))); }); G.append(...tren); return G;
  });
  const o1 = (m, t) => h('span', {}, h('span', { style: `display:inline-block;width:11px;height:11px;border-radius:50%;background:${m};margin-right:6px` }), t);
  const ve = () => { hinh.ve(); const r = mang(x, a); thay(kq, so(`O không cầu nối cho 1 tứ diện: ${tron(r.nbo, 2)}`, `O cầu nối cho 1 tứ diện: ${tron(r.cau, 2)}`, `SiO₂: ${tron(100 - x - a)}% mol`), h('p', {}, x < a ? 'Thiếu cation bù điện tích cho AlO₄⁻: mô hình không còn đúng.' : r.cau > 3.9 ? 'Mạng gần như nguyên vẹn: rất nhớt.' : r.cau > 3 ? 'Mạng còn nối theo ba chiều nhưng đã lỏng.' : 'Mạng bị cắt nhiều: dễ chảy, kém bền nước.')); };
  thay(o, doi('Oxide biến tính', [['Na', 'Na₂O'], ['Ca', 'CaO']], loai, v => { loai = v; ve(); }), dk(thanh('Oxide biến tính', 0, 40, 1, x, '% mol', v => { x = v; ve(); }), thanh('Al₂O₃', 0, 12, 1, a, '% mol', v => { a = v; ve(); })), hinh,
    h('div', { class: 'mp-so' }, o1('var(--muc)', 'Si'), o1(mau(4), 'Al'), o1(mau(1), 'O cầu nối'), o1(mau(2), 'O không cầu nối'), o1(mau(7), 'Na⁺'), o1(mau(3), 'Ca²⁺')), kq, luu('Hình phẳng: mỗi Si chỉ vẽ 3 trong 4 O. Tỉ lệ cầu bị cắt tính đúng theo thành phần; vị trí chỗ cắt chọn ngẫu nhiên.')); ve();
}

// Độ nhớt theo nhiệt độ
function doNhot(o) {
  let k = 'soda', T = 800, d = .5, t = 20; const kq = kq0();
  const hinh = noiVe(W => doThi(W, { x: [450, 1500], y: [0, 16], tenX: 'nhiệt độ (°C)', tenY: 'log η (Pa·s)', cao: 300, duong: [...Object.keys(THUY_TINH).map((z, i) => ({ p: Array.from({ length: 106 }, (_, j) => [450 + j * 10, logNhot(z, 450 + j * 10)]), mau: mau(i + 1), day: z === k ? 3 : 1.4, mo: z === k ? null : .5 })), ...MOC.map(([, v]) => ({ p: [[450, v], [1500, v]], mau: 'var(--mo)', dut: true, day: 1 }))], diem: [{ x: T, y: logNhot(k, T), mau: mau(k === 'soda' ? 1 : 2), r: 7 }], them: (X, Y, g) => MOC.forEach(([ten, v]) => g.append(chu(X(1490), Y(v) + (ten === 'Ủ' ? 14 : -5), ten, 'end'))) }));
  const ve = () => { hinh.ve(); const lg = logNhot(k, T), tr = truotMen(lg, d, t), mu = Math.floor(lg + 1e-9);
    thay(kq, so(`η = ${tron(10 ** (lg - mu), 1)} × 10${String(mu).replace(/./g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])} Pa·s`, `Men trượt xuống: ${tr < .001 ? 'dưới 0,001' : tr > 100 ? 'trên 100' : tron(tr, tr < .1 ? 3 : tr < 10 ? 2 : 0)} mm`), h('p', {}, lg > MOC[4][1] ? 'Chất rắn giòn: ứng suất không tự mất.' : lg > 9 ? 'Gần như rắn: ứng suất mất dần.' : tr < .1 ? 'Mềm nhưng chưa chảy phẳng.' : tr < 5 ? 'Men dàn phẳng và còn bám trên vách đứng.' : 'Men chảy tuột xuống chân sản phẩm.'),
      bang(['Mốc', 'log η', 'Nhiệt độ (°C)'], MOC.map(([ten, v]) => [ten, tron(v, 1), tron(nhietDoNhot(k, v))]))); };
  thay(o, dk(chon('Thuỷ tinh', Object.entries(THUY_TINH).map(([z, v]) => [z, v.ten]), k, v => { k = v; ve(); }), thanh('Nhiệt độ', 460, 1500, 10, T, ' °C', v => { T = v; ve(); }), thanh('Bề dày men', .1, 2, .1, d, ' mm', v => { d = v; ve(); }, 1), thanh('Thời gian giữ', 5, 120, 5, t, ' phút', v => { t = v; ve(); })), hinh, kq, luu('Độ nhớt theo phương trình VFT của hai thuỷ tinh chuẩn. Độ trượt là mô hình màng lỏng trên vách đứng: ρgd²t/(2η), ρ = 2500 kg/m³.')); ve();
}

// Chiếc bình có màu tính từ phổ
const binh = (x, y, k, rgb, ten) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, s('title', {}, ten), s('path', { d: 'M34 0H66L62 20C84 34 92 54 86 78C82 96 72 106 66 112H34C28 106 18 96 14 78C8 54 16 34 38 20Z', style: `fill:rgb(${rgb});stroke:var(--mo);stroke-width:1.5` }), s('path', { d: 'M30 44C22 56 22 72 28 84', style: 'fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:5;stroke-linecap:round' }));
const dtPho = (W, f, rgb) => { const H = 232, rong = W < 460 ? 88 : 150, g = doThi(W - rong, { x: [380, 740], y: [0, 2], tenX: 'bước sóng (nm)', tenY: 'độ hấp thụ', cao: H, dai: 'nm', duong: [{ f, mau: 'var(--muc)', day: 2.4 }] }); return svg(W, H, 'Phổ hấp thụ của men và màu nhìn thấy', g, binh(W - rong + 4, 50, (rong - 10) / 100, rgb, 'Màu men')); };
function mauSac(o) {
  let k = 'CuO', c = 3, r = 0, kiem = 'it'; const kq = kq0(), cho = h('div'), rgb = () => mauMen({ [k]: c }, r, kiem === 'nhieu');
  const hinh = noiVe(W => dtPho(W, l => hapThu(l, { [k]: c }, r, kiem === 'nhieu'), rgb()));
  const ve = () => { hinh.ve(); const [ten, a, b] = OXIDE_MAU[k]; thay(kq, so(`${ten}: ${tron(c, 1)}%`, a === b ? `Ion tạo màu: ${a}` : `${a}: ${tron((1 - r) * 100)}%`, a === b ? null : `${b}: ${tron(r * 100)}%`)); };
  const dung = () => { const mx = OXIDE_MAU[k][3]; c = mx / 2; thay(cho, dk(thanh('Lượng oxide màu', 0, mx, .1, c, '%', v => { c = v; ve(); }, 1), thanh('Mức khử của lò', 0, 100, 5, r * 100, '%', v => { r = v / 100; ve(); }))); ve(); };
  thay(o, dk(chon('Oxide màu', Object.entries(OXIDE_MAU).map(([a, x]) => [a, x[0]]), k, v => { k = v; dung(); }), chon('Men nền', [['it', 'Ít kiềm'], ['nhieu', 'Nhiều kiềm']], kiem, v => { kiem = v; ve(); })), cho, hinh, kq, luu('Mô hình. Vị trí dải hấp thụ theo tài liệu, cường độ và tỉ lệ ion theo mức khử là giả định. Màu tính từ phổ, màn hình khác nhau có thể lệch.')); dung();
}
// Bột màu lam: cobalt lẫn manganese và sắt
function menLam(o) {
  let c = .5, mn = .2, fe = 1; const kq = kq0(), ds = () => ({ CoO: c, MnO2: c * mn, Fe2O3: c * fe });
  const hinh = noiVe(W => dtPho(W, l => hapThu(l, ds(), 0, false), mauMen(ds(), 0, false)));
  const ve = () => { hinh.ve(); const d = ds(); thay(kq, so(`CoO ${tron(d.CoO, 2)}%`, `MnO₂ ${tron(d.MnO2, 2)}%`, `Fe₂O₃ ${tron(d.Fe2O3, 2)}%`), h('p', {}, mn < 1 ? 'Ít manganese: kiểu cobalt tinh chế hoặc quặng giàu sắt.' : 'Giàu manganese: kiểu quặng asbolan.')); };
  thay(o, dk(thanh('CoO trong nét vẽ', .1, 1.5, .1, c, '%', v => { c = v; ve(); }, 1), thanh('Tỉ lệ MnO₂ : CoO', 0, 8, .1, mn, '', v => { mn = v; ve(); }, 1), thanh('Tỉ lệ Fe₂O₃ : CoO', 0, 6, .1, fe, '', v => { fe = v; ve(); }, 1)), hinh, kq, luu('Mô hình, nung oxihoá, mọi manganese coi là Mn³⁺. Tỉ lệ theo khối lượng. Cường độ dải là giả định nên chỉ so sánh sắc độ, không dùng để định lượng.')); ve();
}

// Kiểm tra thôi nhiễm
function thoiNhiem(o) {
  let loai = 'sau', V = 300, C = 1, n = 2; const kq = kq0();
  const hinh = noiVe(W => { const g = gioiHan(loai, V).Pb, mx = Math.max(4, C * 1.1), X = v => 12 + v / mx * (W - 24), H = 92; return svg(W, H, 'So nồng độ chì với giới hạn', hop(12, 34, W - 24, 24, 'fill:var(--vien)', 4), hop(12, 34, X(C) - 12, 24, `fill:${mau(C > g ? 2 : 3)}`, 4), duong(X(g), 24, X(g), 68, 'stroke:var(--muc);stroke-width:2.5'), chu(Math.max(60, Math.min(W - 60, X(g))), 17, `giới hạn ${tron(g, 1)}`, 'middle'), chu(12, 84, `đo được ${tron(C, 1)} mg/L`)); });
  const ve = () => { hinh.ve(); const g = gioiHan(loai, V).Pb; thay(kq, h('p', {}, h('b', {}, C > g ? 'Không đạt.' : 'Đạt giới hạn chì.')), so(`Chì ra mỗi lần ngâm: ${tron(C * V / 1000, 2)} mg`, `${tron(n)} lần mỗi ngày: ${tron(C * V / 1000 * n, 2)} mg`)); };
  thay(o, dk(chon('Loại đồ gốm', [['sau', 'Bát, bình (lòng sâu)'], ['coc', 'Cốc, chén'], ['nau', 'Nồi đun nấu']], loai, v => { loai = v; ve(); }), thanh('Dung tích', 100, 4000, 100, V, ' mL', v => { V = v; ve(); }), thanh('Chì trong dịch ngâm', 0, 8, .1, C, ' mg/L', v => { C = v; ve(); }, 1), thanh('Số lần dùng mỗi ngày', 1, 6, 1, n, '', v => { n = v; ve(); })), hinh, kq, luu('Giới hạn: QCVN 12-4:2015/BYT. Lượng chì mỗi ngày là trường hợp xấu: coi mỗi lần dùng chì ra nhiều như một lần ngâm thử 24 giờ với acetic acid 4%.')); ve();
}

// Lò nung clinker
const LO = [['CaCO3', 'CaCO₃', '#8b93a7'], ['set', 'Sét, cát, quặng sắt', '#b98a5e'], ['CaO', 'CaO tự do', '#e0b93a'], ['C2S', 'C2S', '#eb6834'], ['af', 'C3A + C4AF rắn', '#1baf7a'], ['long', 'C3A + C4AF đã chảy lỏng', '#7a5cd6'], ['C3S', 'C3S', '#2a78d6']];
function lo(o) {
  let T = 900, KH = .9; const kq = kq0();
  const hinh = noiVe(W => { const n = 97, ds = Array.from({ length: n }, (_, i) => { const t = 300 + i * 12.5; return [t, loClinker(t, KH)]; }), cong = ds.map(() => 0), vung = [];
    for (const [k, , m] of LO) { const duoi = ds.map(([t], i) => [t, cong[i]]); ds.forEach(([, v], i) => { cong[i] += v[k]; }); vung.push({ p: [...ds.map(([t], i) => [t, cong[i]]), ...duoi.reverse()], mau: m, mo: .85 }); }
    return doThi(W, { x: [300, 1500], y: [0, 170], tenX: 'nhiệt độ vật liệu (°C)', tenY: 'gam', cao: 290, vung, doc: [{ x: T, nhan: `${T} °C` }] }); });
  const loi = t => t < 400 ? 'Phối liệu khô, chưa phản ứng.' : t < 650 ? 'Kaolinite mất nước cấu trúc.' : t < 1050 ? 'Đá vôi phân huỷ, C2S bắt đầu hình thành.' : t < 1300 ? 'Hết CaCO₃. CaO còn lại chờ phản ứng.' : t < 1400 ? 'Pha lỏng xuất hiện. C2S + CaO → C3S.' : 'Vùng kết khối: C3S tăng, CaO tự do giảm.';
  const ve = () => { hinh.ve(); const v = loClinker(T, KH), tg = Object.values(v).reduce((a, b) => a + b, 0), m0 = Object.values(loClinker(100, KH)).reduce((a, b) => a + b, 0);
    thay(kq, h('p', {}, h('b', {}, loi(T))), so(`Khối lượng còn: ${tron(tg)} g`, `Đã mất: ${tron(m0 - tg)} g`), h('div', { class: 'bang' }, h('table', {}, h('tbody', {}, LO.map(([k, ten, m]) => h('tr', {}, h('td', {}, h('span', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;background:${m};margin-right:8px` }), ten), h('td', {}, tron(v[k], 1) + ' g')))))) ); };
  thay(o, dk(thanh('Nhiệt độ', 300, 1500, 10, T, ' °C', v => { T = v; ve(); }), thanh('Hệ số bão hoà vôi KH', .7, 1.1, .01, KH, '', v => { KH = v; ve(); }, 2)), hinh, kq, luu('Mô hình cho 100 g clinker có SiO₂ 21,8%; Al₂O₃ 5,4%; Fe₂O₃ 3,4%. Lượng chất theo cân bằng khối lượng; khoảng nhiệt độ theo Hình 8; dạng đường cong là giả định. Pha lỏng thật còn hoà tan thêm CaO và SiO₂.')); ve();
}
// Đòn bẩy
function donBayMP(o) {
  let x = 70, T = 1400; const kq = kq0(), MAU = { C3S2: mau(5), C2S: mau(2), C3S: mau(1), CaO: mau(4) };
  const hinh = noiVe(W => { const r = donBay(x, T), H = 200, L = 44, R = W - 44, X = v => L + (v - r.a) / (r.b - r.a) * (R - L), y = 120, px = X(x), c = Math.sqrt, a = 62 * c(r.molP), b = 62 * c(r.molQ);
    const g = svg(W, H, `Đòn bẩy giữa ${r.p} và ${r.q}`, hop(L - a / 2, y - a, a, a, `fill:${MAU[r.p]}`, 3), hop(R - b / 2, y - b, b, b, `fill:${MAU[r.q]}`, 3), duong(L - 8, y, R + 8, y, 'stroke:var(--muc);stroke-width:4'), s('path', { d: `M${px} ${y + 2}l12 20h-24Z`, style: 'fill:var(--muc)' }), chu(L, y + 20, r.p, 'middle'), chu(R, y + 20, r.q, 'middle'), chu(L, y + 36, tron(r.a, 1) + '%', 'middle'), chu(R, y + 36, tron(r.b, 1) + '%', 'middle'));
    if (px - L > 80) g.append(chu(px - 8 - (px - L) / 2, y - 8, tron(x - r.a, 1), 'middle')); if (R - px > 80) g.append(chu(px + 8 + (R - px) / 2, y - 8, tron(r.b - x, 1), 'middle'));
    g.append(chu(Math.max(70, Math.min(W - 70, px)), y + 60, `hỗn hợp: ${tron(x, 1)}% CaO`, 'middle')); return g; });
  const ve = () => { hinh.ve(); const r = donBay(x, T); thay(kq, bang(['Pha', 'Phần theo mol oxide', 'Phần theo khối lượng'], [[r.p, tron(r.molP * 100, 1) + '%', tron(r.gP * 100, 1) + '%'], [r.q, tron(r.molQ * 100, 1) + '%', tron(r.gQ * 100, 1) + '%']]), h('p', {}, T < 1250 && x > 200 / 3 ? 'Dưới 1250 °C: C3S không bền, cân bằng là C2S + CaO.' : x > 75 ? 'Dư vôi: còn CaO tự do dù đã cân bằng.' : 'Hệ ở cân bằng gồm hai pha trên.')); };
  thay(o, dk(thanh('Thành phần', 60, 90, .5, x, '% mol CaO', v => { x = v; ve(); }, 1), thanh('Nhiệt độ', 1000, 1450, 10, T, ' °C', v => { T = v; ve(); })), hinh, kq, luu('Tính theo giản đồ ở Hình 5. Diện tích ô vuông tỉ lệ với lượng pha (theo mol oxide). Số trên đòn là khoảng cách từ điểm tựa đến mỗi pha.')); ve();
}

const boc = f => o => { const d = h('div', { class: 'pho-do' }); o.replaceChildren(d); f(d); };
export const CO = Object.fromEntries(Object.entries({ seger: menSeger, tro: menTro, mang: mangThuyTinh, 'do-nhot': doNhot, mau: mauSac, lam: menLam, 'thoi-chi': thoiNhiem, 'lo-clinker': lo, 'don-bay': donBayMP }).map(([k, f]) => ['vlvc-men-' + k, boc(f)]));
