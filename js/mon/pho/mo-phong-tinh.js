// Phần tính của các mô phỏng Phổ vô cơ (không đụng tới trang web, kiểm thử được bằng node).
export const KT = .695035; // k/hc, cm⁻¹/K
export const HE = { nm: { ten: 'λ / nm', tu: v => 1e7 / v, ra: x => 1e7 / x }, um: { ten: 'λ / µm', tu: v => 1e4 / v, ra: x => 1e4 / x }, cm: { ten: 'ν̃ / cm⁻¹', tu: v => v, ra: x => x }, ev: { ten: 'E / eV', tu: v => v / 8065.544, ra: x => x * 8065.544 }, kj: { ten: 'E / (kJ/mol)', tu: v => v * .01196266, ra: x => x / .01196266 }, thz: { ten: 'ν / THz', tu: v => v * .0299792458, ra: x => x / .0299792458 } };
export const vung = v => v >= 5e4 ? 'tử ngoại xa hoặc tia X' : v >= 26316 ? 'tử ngoại (200–380 nm): chuyển mức electron' : v >= 13333 ? 'khả kiến (380–750 nm): chuyển mức electron' : v >= 4000 ? 'hồng ngoại gần: chuyển mức electron năng lượng thấp, vân bội' : v >= 400 ? 'hồng ngoại giữa: chuyển mức dao động' : v >= 10 ? 'hồng ngoại xa: dao động của nguyên tử nặng, mạng tinh thể' : v >= .03 ? 'vi sóng: chuyển mức quay' : 'sóng vô tuyến: spin hạt nhân (NMR)';
export const boltzmann = (v, T, g = 1) => g * Math.exp(-v / (KT * T));

// ---- Màu của ánh sáng truyền qua: hàm màu CIE 1931 (xấp xỉ Wyman, Sloan, Shirley 2013), nguồn sáng năng lượng đều ----
const ga = (x, m, a, b) => Math.exp(-.5 * ((x - m) * (x < m ? a : b)) ** 2);
const CMF = l => [1.056 * ga(l, 599.8, .0264, .0323) + .362 * ga(l, 442, .0624, .0374) - .065 * ga(l, 501.1, .049, .0382), .821 * ga(l, 568.8, .0213, .0247) + .286 * ga(l, 530.9, .0613, .0322), 1.217 * ga(l, 437, .0845, .0278) + .681 * ga(l, 459, .0385, .0725)];
const RGB = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z];
const gop = T => { const s = [0, 0, 0]; for (let l = 390; l <= 730; l += 5) { const t = T(l); CMF(l).forEach((c, i) => { s[i] += c * t; }); } return s; };
const TRANG = RGB(gop(() => 1)), ma = c => { c = Math.min(1, Math.max(0, c)); return Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)); };
export const mauTruyenQua = A => `rgb(${RGB(gop(l => 10 ** -A(1e7 / l))).map((c, i) => ma(c / TRANG[i])).join(', ')})`;
export const gauss = (x, m, w) => Math.exp(-4 * Math.LN2 * ((x - m) / w) ** 2), lorentz = (x, m, w) => 1 / (1 + 4 * ((x - m) / w) ** 2);

// ---- Nhóm: nhân hai phép, hạ đối xứng ----
const c3 = Math.cos(2 * Math.PI / 3), s3 = Math.sin(2 * Math.PI / 3), quay = (c, s, z = 1) => [[c, -s, 0], [s, c, 0], [0, 0, z]], guong = g => [[Math.cos(2 * g), Math.sin(2 * g), 0], [Math.sin(2 * g), -Math.cos(2 * g), 0], [0, 0, 1]];
export const NHOM_NHAN = {
  'C₂v': { vd: 'H₂O, mặt phẳng phân tử là yz', phep: { E: quay(1, 0), 'C₂': quay(-1, 0), 'σv(xz)': guong(0), 'σv′(yz)': guong(Math.PI / 2) } },
  'C₃v': { vd: 'NH₃; σ₁, σ₂, σ₃ chứa H₁, H₂, H₃; C₃ quay ngược chiều kim đồng hồ', phep: { E: quay(1, 0), 'C₃': quay(c3, s3), 'C₃²': quay(c3, -s3), 'σ₁': guong(0), 'σ₂': guong(2 * Math.PI / 3), 'σ₃': guong(4 * Math.PI / 3) } },
  'C₂h': { vd: 'trans-N₂F₂, mặt phẳng phân tử là xy', phep: { E: quay(1, 0), 'C₂': quay(-1, 0), i: quay(-1, 0, -1), 'σh': quay(1, 0, -1) } } };
export const nhanMT = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const tichPhep = (nhom, a, b) => { const P = NHOM_NHAN[nhom].phep, M = nhanMT(P[a], P[b]); return Object.keys(P).find(k => P[k].every((r, i) => r.every((x, j) => Math.abs(x - M[i][j]) < 1e-9))); };
// Lớp của nhóm con ứng với lớp nào của nhóm lớn (chỉ số lớp theo bang-dac-trung.json)
export const HA = [
  { tu: 'Oh', den: 'D4h', map: { E: 'E', '2C4': '6C4', C2: '3C2(=C4²)', "2C2'": '3C2(=C4²)', "2C2''": '6C2', i: 'i', '2S4': '6S4', 'σh': '3σh', '2σv': '3σh', '2σd': '6σd' }, vd: 'M(CO)₆ → trans-M(CO)₄L₂' },
  { tu: 'D4h', den: 'C4v', map: { E: 'E', '2C4': '2C4', C2: 'C2', '2σv': '2σv', '2σd': '2σd' }, vd: 'trans-ML₄X₂ → trans-ML₄XY' },
  { tu: 'C4v', den: 'C2v', map: { E: 'E', C2: 'C2', 'σv(xz)': '2σv', "σv'(yz)": '2σv' }, vd: 'bốn phối tử xích đạo bằng nhau → hai cặp khác nhau' },
  { tu: 'Td', den: 'C3v', map: { E: 'E', '2C3': '8C3', '3σv': '6σd' }, vd: 'SO₄²⁻ tự do → sulfate một càng' },
  { tu: 'Td', den: 'C2v', map: { E: 'E', C2: '3C2', 'σv(xz)': '6σd', "σv'(yz)": '6σd' }, vd: 'SO₄²⁻ tự do → sulfate hai càng' },
  { tu: 'D3h', den: 'C2v', map: { E: 'E', C2: '3C2', 'σv(xz)': '3σv', "σv'(yz)": 'σh' }, vd: 'NO₃⁻ tự do → nitrate một càng hoặc hai càng (coi M và NO₃ đồng phẳng)' }];
export function haDoiXung(B, h) { const L = B[h.tu], C = B[h.den]; return L.irreps.map(ir => { const chi = C.classes.map(c => ir.chars[L.classes.indexOf(h.map[c])]); return { nhan: ir.label, ham: ir.linear_rotation, kq: C.irreps.map(k => ({ nhan: k.label, ham: k.linear_rotation, n: C.class_sizes.reduce((s, g, i) => s + g * chi[i] * k.chars[i], 0) / C.order })).filter(k => Math.abs(k.n) > 1e-9) }; }); }

// ---- Dao động ----
export const KL = { '¹H': 1.00783, '²H (D)': 2.0141, '¹²C': 12, '¹³C': 13.00335, '¹⁴N': 14.00307, '¹⁵N': 15.00011, '¹⁶O': 15.99491, '¹⁸O': 17.99916, '¹⁹F': 18.9984, '³⁵Cl': 34.96885, '³⁷Cl': 36.9659, '⁷⁹Br': 78.91834, '¹²⁷I': 126.90447 };
export const muy = (a, b) => a * b / (a + b), soSong = (k, m) => 130.28 * Math.sqrt(k / m);
// Harris & Bertolucci, Bảng 3-3 (Bảng 1 của bài): [ωe, ωexe, k, X, Y]
export const PT2 = { HF: [4138.52, 90.069, 965.5, '¹H', '¹⁹F'], HCl: [2988.90, 51.60, 515.74, '¹H', '³⁵Cl'], HBr: [2649.67, 45.21, 411.6, '¹H', '⁷⁹Br'], HI: [2309.5, 39.73, 314.1, '¹H', '¹²⁷I'], CO: [2170.21, 13.461, 1902, '¹²C', '¹⁶O'], NO: [1904.03, 13.97, 1594, '¹⁴N', '¹⁶O'], 'N₂': [2359.61, 14.456, 2297, '¹⁴N', '¹⁴N'], 'O₂': [1580.361, 12.073, 1177, '¹⁶O', '¹⁶O'] };
export function triRieng(A0) { const n = A0.length, A = A0.map(r => r.slice()), U = A.map((_, i) => A.map((_, j) => +(i === j)));
  for (let lan = 0; lan < 60; lan++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-13) continue; const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; const u = U[p][k], v = U[q][k]; U[p][k] = c * u - s * v; U[q][k] = s * u + c * v; } }
  return A.map((r, i) => ({ e: r[i], v: U[i] })).sort((a, b) => b.e - a.e); }
const X = [1, 0, 0], X_ = [-1, 0, 0], Y = [0, 1, 0], Y_ = [0, -1, 0], Z = [0, 0, 1], Z_ = [0, 0, -1], r3 = Math.sqrt(3) / 2, q3 = 1 / Math.sqrt(3);
// Mỗi cấu trúc: hướng các nhóm CO; lech = CO khác loại có k thấp hơn; ir, ra = số vân ν(CO) theo lí thuyết nhóm
export const CO = {
  'M(CO)₆': { nhom: 'Oh', co: [X, X_, Y, Y_, Z, Z_], gamma: 'A₁g + Eg + T₁u', ir: 1, ra: 2 },
  'M(CO)₅L': { nhom: 'C₄v', co: [X, X_, Y, Y_, Z], lech: [4], L: [Z_], gamma: '2A₁ + B₁ + E', ir: 3, ra: 4 },
  'cis-M(CO)₄L₂': { nhom: 'C₂v', co: [X, X_, Y, Z], lech: [2, 3], L: [Y_, Z_], gamma: '2A₁ + B₁ + B₂', ir: 4, ra: 4 },
  'trans-M(CO)₄L₂': { nhom: 'D₄h', co: [X, X_, Y, Y_], L: [Z, Z_], gamma: 'A₁g + B₁g + Eu', ir: 1, ra: 2 },
  'fac-M(CO)₃L₃': { nhom: 'C₃v', co: [X, Y, Z], L: [X_, Y_, Z_], gamma: 'A₁ + E', ir: 2, ra: 2 },
  'mer-M(CO)₃L₃': { nhom: 'C₂v', co: [X, X_, Y], lech: [2], L: [Y_, Z, Z_], gamma: '2A₁ + B₂', ir: 3, ra: 3 },
  'M(CO)₅ lưỡng tháp tam giác': { nhom: 'D₃h', co: [[1, 0, 0], [-.5, r3, 0], [-.5, -r3, 0], Z, Z_], lech: [0, 1, 2], gamma: '2A₁′ + E′ + A₂″', ir: 2, ra: 3 },
  'M(CO)₄ tứ diện': { nhom: 'Td', co: [[q3, q3, q3], [q3, -q3, -q3], [-q3, q3, -q3], [-q3, -q3, q3]], gamma: 'A₁ + T₂', ir: 1, ra: 2 },
  'M(CO)₄ vuông phẳng': { nhom: 'D₄h', co: [X, X_, Y, Y_], gamma: 'A₁g + B₁g + Eu', ir: 1, ra: 2 },
  'cis-ML₂(CO)₂ vuông phẳng': { nhom: 'C₂v', co: [X, Y], L: [X_, Y_], gamma: 'A₁ + B₂', ir: 2, ra: 2 },
  'trans-ML₂(CO)₂ vuông phẳng': { nhom: 'D₂h', co: [X, X_], L: [Y, Y_], gamma: 'Ag + B₁u', ir: 1, ra: 1 } };
// Mô hình trường lực kiểu Cotton–Kraihanzel: chỉ xét dao động C–O; tương tác trans gấp đôi tương tác cis
export function vanCO(ten, k, ki = 25, lech = 45) { const c = CO[ten], n = c.co.length, K = c.co.map((a, i) => c.co.map((b, j) => i === j ? k - (c.lech?.includes(i) ? lech : 0) : ki * (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < -.99 ? 2 : 1)));
  const ra = []; for (const { e, v } of triRieng(K)) { const m = [0, 1, 2].map(t => v.reduce((s, x, i) => s + x * c.co[i][t], 0)), I = m[0] ** 2 + m[1] ** 2 + m[2] ** 2, nu = soSong(e, 6.8562), cu = ra.find(x => Math.abs(x.v - nu) < .05); if (cu) { cu.i += I; cu.bac++; } else ra.push({ v: nu, i: I, bac: 1 }); } return ra; }

// ---- Trường phối tử ----
// Mô hình xen phủ góc: eσ = 1, eπ = r·eσ; truc = độ mạnh của hai phối tử trên trục z so với bốn phối tử xích đạo. Trả về năng lượng theo Δo, tính từ tâm trọng lực
export function tachD(kieu, truc = 1, r = .15) { const Do = 3 - 4 * r; let e;
  if (kieu === 'tu-dien') e = { 'z²': 8 / 3 * r, 'x²−y²': 8 / 3 * r, xy: 4 / 3 + 8 / 9 * r, xz: 4 / 3 + 8 / 9 * r, yz: 4 / 3 + 8 / 9 * r };
  else e = { 'z²': 1 + 2 * truc, 'x²−y²': 3, xy: 4 * r, xz: 2 * r * (1 + truc), yz: 2 * r * (1 + truc) };
  const tb = Object.values(e).reduce((a, b) => a + b) / 5; return Object.fromEntries(Object.entries(e).map(([k, v]) => [k, (v - tb) / Do])); }
export function xepE(E, n, cao) { const o = Object.entries(E).sort((a, b) => a[1] - b[1]), so = o.map(() => 0); if (cao) for (let i = 0; i < n; i++) so[i % 5]++; else { let i = 0, con = n; while (con > 0 && i < 5) { let j = i; while (j < 5 && o[j][1] - o[i][1] < .02) j++; for (let l = 0; l < 2 && con > 0; l++) for (let m = i; m < j && con > 0; m++) { so[m]++; con--; } i = j; } }
  return { o: o.map(([ten, e], i) => ({ ten, e, n: so[i] })), don: so.filter(x => x === 1).length, lfse: o.reduce((s, [, e], i) => s + e * so[i], 0) }; }
// Bảng vi trạng thái của cấu hình lⁿ → số lượng theo (M_L, M_S)
export function viTrangThai(l, n) { const o = []; for (let m = l; m >= -l; m--) o.push([m, .5], [m, -.5]); const b = {}; const di = (i, con, L, S) => { if (!con) { const k = L + ',' + S; b[k] = (b[k] || 0) + 1; return; } for (; i < o.length; i++) di(i + 1, con - 1, L + o[i][0], S + o[i][1]); }; di(0, n, 0, 0); return b; }
export function tachSoHang(b) { b = { ...b }; const ra = []; for (;;) { let S = -1, L = -1; for (const k in b) if (b[k] > 0) { const [l, s] = k.split(',').map(Number); if (s > S || (s === S && l > L)) { S = s; L = l; } } if (S < 0) return ra; for (let l = -L; l <= L; l++) for (let s = -S; s <= S; s++) b[l + ',' + s]--; ra.push({ L, S }); } }
// Nồng độ phức MLₙ khi trộn c_M, c_L với hằng số bền tổng cộng β
export function phucMLn(cM, cL, n, beta) { let a = 0, b = Math.min(cM, cL / n); for (let i = 0; i < 200; i++) { const x = (a + b) / 2; if (x < beta * (cM - x) * (cL - n * x) ** n) a = x; else b = x; } return (a + b) / 2; }
export const Atai = (l, x) => { const i = Math.min(l.E.length - 2, Math.floor(x)); return l.E[i] + (l.E[i + 1] - l.E[i]) * (x - i); };
export const coBan = (d, x) => d.duong.reduce((a, l) => Atai(l, x) < Atai(a, x) ? l : a);
const MU = ['', '¹', '²', '³', '⁴', '⁵', '⁶'];
export const tenTT = (n, l) => MU[l.boi] + l.ten + (l.ten === 'T₁g' && { 2: 3, 8: 3, 3: 4, 7: 4 }[n] === l.boi ? ['(F)', '(P)'][l.thu] : l.thu ? ` (${l.thu + 1})` : '');
// Tìm Δo/B từ hai vân đã quy kết: mọi x có E₂(x)/E₁(x) = ν₂/ν₁
export function timTS(d, a, b, va, vb) { const f = x => { const e = Atai(a, x), g = Atai(b, x); return e > 1e-6 ? g / e - vb / va : NaN; }, ra = []; for (let x = .5; x < 50; x += .1) { const p = f(x), q = f(x + .1); if (p * q <= 0 && Math.abs(p - q) < .5) { const t = x + .1 * p / (p - q); ra.push({ x: t, B: va / Atai(a, t) }); } } return ra; }

// Phép đối xứng viết bằng toạ độ: [tên, ma trận, ảnh của (x, y, z), giải thích]
export const PHEP_TD = [
  ['C₄', quay(0, 1), '(−y, x, z)', 'Hướng +x quay thành +y, hướng +y quay thành −x. Độ cao z giữ nguyên.'],
  ['C₂', quay(-1, 0), '(−x, −y, z)', 'Quay 180°: hướng +x thành −x, hướng +y thành −y. Độ cao z giữ nguyên.'],
  ['C₄³', quay(0, -1), '(y, −x, z)', 'Quay 270° cũng là quay ngược lại 90°: hướng +x thành −y, hướng +y thành +x.'],
  ['σ(xy)', quay(1, 0, -1), '(x, y, −z)', 'Gương nằm ngang: chỉ hướng z vuông góc với gương nên chỉ z đổi dấu.'],
  ['σ(xz)', guong(0), '(x, −y, z)', 'Gương chứa trục x và trục z: chỉ y vuông góc với gương nên chỉ y đổi dấu.'],
  ['σ(yz)', guong(Math.PI / 2), '(−x, y, z)', 'Gương chứa trục y và trục z: chỉ x vuông góc với gương nên chỉ x đổi dấu.'],
  ['i', quay(-1, 0, -1), '(−x, −y, −z)', 'Đi qua gốc sang phía đối diện: cả ba hướng đều đảo ngược.'],
  ['S₄', quay(0, 1, -1), '(−y, x, −z)', 'Bước quay C₄ cho (−y, x, z), sau đó gương nằm ngang đổi dấu z.']].map(([ten, M, anh, vi]) => ({ ten, M: M.map(r => r.map(Math.round)), anh, vi }));
export const apToaDo = (M, v) => M.map(r => r.reduce((t, a, i) => t + a * v[i], 0) || 0);
