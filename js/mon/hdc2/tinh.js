// Phần tính của các mô phỏng Hoá đại cương 2 (không đụng tới trang, để kiểm thử được).
export const R = 8.314462618, K0 = 273.15;
export const MMHG = 62.3636; // R theo L·mmHg/(mol·K)
// ---- Khí ----
const HOI = [[15, 12.79], [17, 14.54], [19, 16.49], [21, 18.66], [23, 21.08], [25, 23.78], [30, 31.86]]; // mmHg, Petrucci Bảng 6.4
export function pHoi(t) { let i = HOI.findIndex(a => a[0] >= t); i = Math.max(1, i < 0 ? HOI.length - 1 : i); const [[a, p], [b, q]] = [HOI[i - 1], HOI[i]], x = u => 1 / (u + K0); return Math.exp(Math.log(p) + (x(t) - x(a)) / (x(b) - x(a)) * Math.log(q / p)); }
export const VDW = { He: [.0346, .0238], 'H₂': [.2476, .0266], 'N₂': [1.370, .0387], 'O₂': [1.382, .0319], 'CO₂': [3.658, .0429], 'SO₂': [6.865, .0568] }; // bar·L²/mol², L/mol
const RB = R / 100; // L·bar
export const toiHan = ([a, b]) => ({ T: 8 * a / (27 * RB * b), p: a / (27 * b * b), V: 3 * b });
export const pVdw = ([a, b], V, T) => RB * T / (V - b) - a / (V * V);
const chia2 = (f, a, b, n = 80) => { let u = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, v = f(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
export function maxwellVdw(k, T) { // áp suất hoá lỏng theo quy tắc hai diện tích bằng nhau
  const [a, b] = k; if (T >= toiHan(k).T * .9999) return null;
  const g = V => 2 * a * (V - b) ** 2 / V ** 3 - RB * T, V1 = chia2(g, b * 1.0001, 3 * b), V2 = chia2(g, 3 * b, 400 * b), duoi = Math.max(pVdw(k, V1, T), 1e-4), tren = pVdw(k, V2, T);
  const l = p => chia2(V => pVdw(k, V, T) - p, b * 1.000001, V1), h = p => chia2(V => pVdw(k, V, T) - p, V2, 2 * RB * T / p + 10 * b);
  const S = p => { const x = l(p), y = h(p); return RB * T * Math.log((y - b) / (x - b)) + a * (1 / y - 1 / x) - p * (y - x); }, p = chia2(S, duoi * 1.000001, tren * .999999);
  return { p, Vl: l(p), Vh: h(p) };
}
// ---- Nhiệt ----
export const NUOC = { da: 2.11, long: 4.184, hoi: 33.6 / 18.015, nc: 6010 / 18.015, hh: 40700 / 18.015 }; // J/(g·K), J/g
export function dunNuoc(m, q) { // m gam nước đá ở −20 °C nhận q jun
  const doan = [[-20, 0, NUOC.da, 'Nước đá nóng lên'], [0, 0, NUOC.nc, 'Nước đá đang tan'], [0, 100, NUOC.long, 'Nước lỏng nóng lên'], [100, 100, NUOC.hh, 'Nước đang sôi'], [100, 130, NUOC.hoi, 'Hơi nước nóng lên']];
  for (const [a, b, c, ten] of doan) { const Q = m * c * (b === a ? 1 : b - a); if (q <= Q || a === 100 && b > a) return { t: a === b ? a : Math.min(b, a + q / (m * c)), ten, phan: a === b ? q / Q : null }; q -= Q; }
}
export const mocDun = m => { const c = [0, 20 * NUOC.da, NUOC.nc, 100 * NUOC.long, NUOC.hh, 30 * NUOC.hoi]; let s = 0; return c.map(x => s += x * m); };
// Công (kJ) khi 1 mol khí đi giữa 1 atm và 10 atm ở 298,15 K qua n bậc, mỗi bậc áp suất ngoài bằng áp suất cuối bậc
export function bacThang(n, gian) { const T = 298.15, RT = R * T / 101.325, P = Array.from({ length: n + 1 }, (_, i) => 10 ** (gian ? 1 - i / n : i / n)), buoc = P.slice(1).map((p, i) => ({ p, a: RT / P[i], b: RT / p })); return { buoc, w: -buoc.reduce((s, x) => s + x.p * (x.b - x.a), 0) * .101325, tn: (gian ? -1 : 1) * R * T * Math.LN10 / 1000 }; }
const SH = { 'N₂': [[500, 28.98641, 1.853978, -9.647459, 16.63537, .000117], [2000, 19.50583, 19.88705, -8.598535, 1.369784, .527601]], 'H₂': [[1000, 33.066178, -11.363417, 11.432816, -2.772874, -.158558]], 'NH₃': [[1400, 19.99563, 49.77119, -15.37599, 1.921168, .189174]], 'O₂': [[700, 31.32234, -20.23531, 57.86644, -36.50624, -.007374], [2000, 30.03235, 8.772972, -3.988133, .788313, -.741599]], CO: [[1300, 25.56759, 6.096130, 4.054656, -2.671301, .131021]], 'CO₂': [[1200, 24.99735, 55.18696, -33.69137, 7.948387, -.136638]], 'CH₄': [[1300, -.703029, 108.4773, -42.52157, 5.862788, .678565]] }; // NIST WebBook
export const KHI_CP = ['CH₄', 'NH₃', 'CO₂', 'O₂', 'CO', 'N₂', 'H₂'];
export function cp(k, T) { if (k === 'He') return 2.5 * R; const s = SH[k], d = s.find(x => T <= x[0]) || s.at(-1), t = T / 1000; return d[1] + d[2] * t + d[3] * t * t + d[4] * t ** 3 + d[5] / (t * t); }
export const KIRCHHOFF = { nh3: { ten: 'N₂ + 3H₂ → 2NH₃', H: -92.22, v: { 'N₂': -1, 'H₂': -3, 'NH₃': 2 } }, co: { ten: 'CO + ½O₂ → CO₂', H: -283.0, v: { CO: -1, 'O₂': -.5, 'CO₂': 1 } }, ch4: { ten: 'CH₄ + CO₂ → 2CO + 2H₂', H: 247.31, v: { 'CH₄': -1, 'CO₂': -1, CO: 2, 'H₂': 2 } } };
export const dCp = (p, T) => Object.entries(p.v).reduce((s, [k, n]) => s + n * cp(k, T), 0);
export function dHT(p, T) { const n = 200, d = (T - 298.15) / n; let s = 0; for (let i = 0; i < n; i++) s += dCp(p, 298.15 + (i + .5) * d) * d; return p.H + s / 1000; }
export const LK = { 'H–H': 436, 'H–C': 414, 'H–N': 389, 'H–O': 464, 'H–Cl': 431, 'C–C': 347, 'C=C': 611, 'C=O (CO₂)': 799, 'N≡N': 946, 'O=O': 498, 'Cl–Cl': 243, 'C–Cl': 339 }; // Petrucci Bảng 10.3
export const PULK = [['H₂ + Cl₂ → 2HCl', { 'H–H': 1, 'Cl–Cl': 1 }, { 'H–Cl': 2 }, -184.62], ['2H₂ + O₂ → 2H₂O(g)', { 'H–H': 2, 'O=O': 1 }, { 'H–O': 4 }, -483.6], ['N₂ + 3H₂ → 2NH₃', { 'N≡N': 1, 'H–H': 3 }, { 'H–N': 6 }, -92.22], ['CH₄ + 2O₂ → CO₂ + 2H₂O(g)', { 'H–C': 4, 'O=O': 2 }, { 'C=O (CO₂)': 2, 'H–O': 4 }, -802.29], ['C₂H₄ + H₂ → C₂H₆', { 'C=C': 1, 'H–H': 1 }, { 'C–C': 1, 'H–C': 2 }, -136.94]].map(([ten, pha, tao, chuan]) => ({ ten, pha, tao, chuan }));
export const tongLK = o => Object.entries(o).reduce((s, [k, n]) => s + n * LK[k], 0);
// ---- Entropy, Gibbs ----
export const toHop = (n, k) => { let x = 0; for (let i = 1; i <= k; i++) x += Math.log((n - k + i) / i); return x; }; // ln C(n,k)
export function sNuoc(T) { const Cl = 75.3, Sl = t => 69.91 + Cl * Math.log(t / 298.15), nc = Sl(K0) - 6010 / K0, hh = Sl(373.15) + 40700 / 373.15; return T < K0 ? nc + 2.11 * 18.015 * Math.log(T / K0) : T < 373.15 ? Sl(T) : hh + 33.6 * Math.log(T / 373.15); }
export const PUK = { nh3: { ten: 'N₂ + 3H₂ ⇌ 2NH₃', H: -92.22, S: 385 - 191.6 - 3 * 130.7, T: [298, 700] }, so3: { ten: '2SO₂ + O₂ ⇌ 2SO₃', H: -197.8, S: 2 * 256.8 - 2 * 248.2 - 205.1, T: [800, 1170], do: [[800, 9.1e2], [850, 1.7e2], [900, 4.2e1], [950, 1.0e1], [1000, 3.2], [1050, 1.0], [1100, .39], [1170, .12]] }, no2: { ten: 'N₂O₄ ⇌ 2NO₂', H: 57.2, S: 2 * 240.1 - 304.3, T: [250, 400] }, voi: { ten: 'CaCO₃ ⇌ CaO + CO₂', H: 178.3, S: 39.75 + 213.7 - 92.9, T: [800, 1300] } };
export const dG = (p, T) => p.H - T * p.S / 1000;
export const lnK = (p, T) => -dG(p, T) * 1000 / (R * T);
export function gTienDo(x, T, p) { // N₂O₄ ⇌ 2NO₂, đầu có 1 mol N₂O₄; mốc G = 0 là 1 mol N₂O₄ ở áp suất p
  const n = 1 + x, RT = R * T / 1000, l = (a, n0) => a > 0 ? a * Math.log(a / n0) : 0; return x * dG(PUK.no2, T) + RT * (l(1 - x, n) + l(2 * x, n) + x * Math.log(p)); }
export const xCanBang = (T, p) => { const K = Math.exp(lnK(PUK.no2, T)); return Math.sqrt(K / (K + 4 * p)); };
export const OXID = { Ag: ['Ag₂O', 2, 4, -31.05, 121.3, 42.55], Cu: ['CuO', 2, 2, -157.3, 42.63, 33.15], Fe: ['Fe₂O₃', 2 / 3, 4 / 3, -824.2, 87.40, 27.28], Zn: ['ZnO', 2, 2, -348.3, 43.64, 41.63], Ti: ['TiO₂', 1, 1, -944.7, 50.33, 30.63], Al: ['Al₂O₃', 2 / 3, 4 / 3, -1676, 50.92, 28.33], Mg: ['MgO', 2, 2, -601.7, 26.94, 32.68] }; // tính cho 1 mol O₂
export const gOxid = (k, T) => { const [, no, nm, H, So, Sm] = OXID[k]; return no * H - T * (no * So - nm * Sm - 205.1) / 1000; };
export const gCO = T => -221.0 - T * (2 * 197.7 - 2 * 5.74 - 205.1) / 1000; // 2C + O₂ → 2CO
export const giaoCO = k => { const f = T => gOxid(k, T) - gCO(T); return f(200) > 0 ? 0 : chia2(f, 200, 6000); };
export function carnot(Tn, Tl, r, g = 5 / 3) { const V1 = 1, V2 = r, e = (Tn / Tl) ** (1 / (g - 1)), V3 = V2 * e, V4 = V1 * e, qn = R * Tn * Math.log(r), ql = R * Tl * Math.log(r); return { V: [V1, V2, V3, V4], qn, ql, w: qn - ql, hs: 1 - Tl / Tn, g }; }
// ---- Động học ----
export const nongDo = (bac, A0, k, t) => bac === 0 ? Math.max(0, A0 - k * t) : bac === 1 ? A0 * Math.exp(-k * t) : A0 / (1 + k * A0 * t);
export const banHuy = (bac, A0, k) => bac === 0 ? A0 / (2 * k) : bac === 1 ? Math.LN2 / k : 1 / (k * A0);
export function hoiQuy(p) { const n = p.length, mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n, xx = p.reduce((s, q) => s + (q[0] - mx) ** 2, 0), xy = p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0), yy = p.reduce((s, q) => s + (q[1] - my) ** 2, 0); return { m: xy / xx, b: my - xy / xx * mx, r2: yy ? xy * xy / (xx * yy) : 1 }; }
// Đồng hồ iod: S₂O₈²⁻ + 3I⁻. Trộn 25 mL mỗi dung dịch, 10 mL Na₂S₂O₃ 0,010 M, 5 mL hồ tinh bột (Petrucci, chương 20, bài tập tổng hợp, Bảng I và II)
export const IOD = { bang1: [[.20, .20, 21], [.10, .20, 42], [.05, .20, 81], [.20, .10, 42], [.20, .05, 79]], bang2: [[3, 189], [13, 88], [24, 42], [33, 21]], thio: .010 * 10 / 65, Ea: 51500, k24: 6.2e-3 };
export const kIod = t => IOD.k24 * Math.exp(-IOD.Ea / R * (1 / (t + K0) - 1 / 297.15));
export const tIod = (s, i, t) => IOD.thio / 2 / (kIod(t) * (s * 25 / 65) * (i * 25 / 65));
export const heSoNhiet = (Ea, t) => Math.exp(Ea * 1000 / R * (1 / (t + K0) - 1 / (t + 10 + K0)));
export const nangLuong = (E, T) => { const RT = R * T / 1000; return 2 * Math.sqrt(E / Math.PI) * RT ** -1.5 * Math.exp(-E / RT); }; // E tính bằng kJ/mol
export function noiTiep(k1, k2, t) { const A = Math.exp(-k1 * t), B = Math.abs(k1 - k2) < 1e-6 ? k1 * t * A : k1 / (k2 - k1) * (Math.exp(-k1 * t) - Math.exp(-k2 * t)); return [A, B, 1 - A - B]; }
export const dinhB = (k1, k2) => Math.abs(k1 - k2) < 1e-6 ? 1 / k1 : Math.log(k2 / k1) / (k2 - k1);
export function tuXucTac(k0, k1, mn0, t1, n = 300) { // [MnO₄⁻]₀ = 1 (tương đối), v = (k0 + k1·Mn)·A
  const d = t1 / n; let A = 1; const f = a => -(k0 + k1 * (mn0 + 1 - a)) * a, ra = [[0, 1, -f(1)]]; for (let i = 1; i <= n; i++) { const a = f(A), b = f(A + a * d / 2), c = f(A + b * d / 2), e = f(A + c * d); A = Math.max(0, A + d / 6 * (a + 2 * b + 2 * c + e)); ra.push([i * d, A, -f(A)]); } return ra; }
