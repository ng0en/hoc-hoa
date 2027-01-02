// Mô phỏng buổi 5 và 6 (gốm): [[mo-phong: vlvc-gom-… | …]]. Nửa đầu là phần tính (thử bằng cong-cu/mp-gom.test.mjs), nửa sau là giao diện.
import { h, s, tron, chon, doi, thanh, thay, dk, luu, bang, mau, doThi, noiVe, svg, chu, hop, duong, so } from '../hdc2/khung.js';
const kep = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- Cấu trúc khoáng sét ----------
// Kaolinite: Bish (1993), nhiễu xạ neutron ở 1,5 K, có vị trí H. Pyrophyllite (lớp 2:1, cùng khung với montmorillonite): Lee và Guggenheim (1981).
export const KAO = { o: [5.1535, 8.9419, 7.3906, 91.926, 105.046, 89.797], nt: [['Al', .289, .4966, .466], ['Al', .793, .3288, .465], ['Si', .989, .3395, .0906], ['Si', .507, .1665, .0938], ['O', .049, .3482, .3168], ['O', .113, .6599, .3188], ['O', 0, .5, 0], ['O', .204, .2291, .03], ['O', .197, .7641, .001], ['OH', .05, .971, .325], ['OH', .96, .1658, .607], ['OH', .037, .4726, .6046], ['OH', .038, .8582, .609], ['H', .145, .0651, .326], ['H', .063, .1638, .739], ['H', .036, .5057, .732], ['H', .534, .3154, .728]] };
export const PYR = { o: [5.16, 8.966, 9.347, 91.18, 100.46, 89.64], dao: true, nt: [['Al', .4995, .16705, .00008], ['Si', .7449, -.00303, .29169], ['Si', .7595, .32577, .2923], ['O', .6495, .0018, .1155], ['O', .7314, .3079, .1158], ['OH', .2263, .1927, .1081], ['O', .0498, .3891, .3589], ['O', .7252, .1637, .3584], ['O', .5452, .4426, .3325]] };
function truc([a, b, c, al, be, ga]) { const r = Math.PI / 180, ca = Math.cos(al * r), cb = Math.cos(be * r), cg = Math.cos(ga * r), sg = Math.sin(ga * r), v = Math.sqrt(1 - ca * ca - cb * cb - cg * cg + 2 * ca * cb * cg); return ([x, y, z]) => [a * x + b * cg * y + c * cb * z, b * sg * y + c * (ca - cb * cg) / sg * z, c * v / sg * z]; }
const cach = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const dayLop = t => truc(t.o)([0, 0, 1])[2]; // khoảng cách d(001), Å
// Một mảnh tinh thể: lấy các cation trong cửa sổ rồi thêm mọi anion nối với chúng. Trả { nt: [{k, p, lop}], lk: [[i, j]], hy: [[i, j]] }
export function manh(t, rong = 15, sau = 8, soLop = 1, dich = null) {
  const X = truc(t.o), goc = t.dao ? [...t.nt, ...t.nt.map(([k, x, y, z]) => [k, -x, -y, -z])] : t.nt, nt = [], lk = [], hy = [];
  for (let L = 0; L < soLop; L++) {
    const tat = []; for (const [k, x, y, z] of goc) for (let i = -3; i < 7; i++) for (let j = -2; j < 4; j++) for (const c of [0, .5]) { const p = X([x + i + c, y + j + c, z]); tat.push([k, p]); }
    const cat = tat.filter(([k, p]) => (k === 'Al' || k === 'Si') && p[0] >= -.01 && p[0] < rong && p[1] >= -.01 && p[1] < sau), anion = tat.filter(([k, p]) => (k === 'O' || k === 'OH') && cat.some(([c, q]) => cach(p, q) < (c === 'Si' ? 1.75 : 2.1)));
    const hid = tat.filter(([k, p]) => k === 'H' && anion.some(([a, q]) => a === 'OH' && cach(p, q) < 1.1)), d = dich ? dich.map(v => v * L) : X([0, 0, L]);
    for (const [k, p] of [...cat, ...anion, ...hid]) nt.push({ k, lop: L, p: p.map((v, i) => v + d[i]) });
  }
  nt.forEach((a, i) => nt.forEach((b, j) => { if (a.lop === b.lop) { const d = cach(a.p, b.p); if (((a.k === 'Si' && d < 1.75) || (a.k === 'Al' && d < 2.1)) && (b.k === 'O' || b.k === 'OH')) lk.push([i, j]); else if (a.k === 'OH' && b.k === 'H' && d < 1.1) lk.push([i, j]); } else if (a.k === 'H' && b.k === 'O' && cach(a.p, b.p) < 2.45) hy.push([i, j]); }));
  return { nt, lk, hy };
}
// Khoảng cách d(001) của Na-montmorillonite (Å) khi có 0, 1, 2 lớp nước: Kelch và cộng sự (2021)
export const D001 = [9.6, 12.3, 15.5];

// ---------- Thành phần và tam giác ----------
export const KHOANG_GOM = { set: { SiO2: 46.54, Al2O3: 39.49, K2O: 0, MKN: 13.96 }, ta: { SiO2: 100, Al2O3: 0, K2O: 0, MKN: 0 }, tt: { SiO2: 64.76, Al2O3: 18.32, K2O: 16.92, MKN: 0 } };
export function oxit(set, tt) { const ta = 100 - set - tt, k = {}; for (const o of ['SiO2', 'Al2O3', 'K2O', 'MKN']) k[o] = (set * KHOANG_GOM.set[o] + ta * KHOANG_GOM.ta[o] + tt * KHOANG_GOM.tt[o]) / 100; const c = 100 / (100 - k.MKN); return { ta, kho: k, nung: { SiO2: k.SiO2 * c, Al2O3: k.Al2O3 * c, K2O: k.K2O * c } }; }
export const VUNG = [['Đất nung', 45, 80, 1, 8, 7], ['Sành', 48, 70, 9, 19, 3], ['Sứ cứng', 42, 56, 20, 30, 1], ['Sứ mềm', 27, 41, 31, 45, 5]]; // như Hình 3 của buổi 5: % chất sét, % tràng thạch, màu
export const vungCua = (set, tt) => VUNG.find(v => set >= v[1] && set <= v[2] && tt >= v[3] && tt <= v[4])?.[0] || null;
// Nguyên liệu của mô phỏng phối liệu tái chế (% khối lượng khô, giả định). Thuỷ tinh lấy tròn như buổi 8.
export const NL = { dat: { SiO2: 62, Al2O3: 19, Fe2O3: 6.5, CaO: 1.5, K2O: 2, Na2O: .5, MKN: 7 }, tt: { SiO2: 73, Al2O3: 0, Fe2O3: 0, CaO: 12, K2O: 0, Na2O: 15, MKN: 0 }, phe: { SiO2: 66.7, Al2O3: 20.4, Fe2O3: 7, CaO: 1.6, K2O: 2.2, Na2O: .5, MKN: 0 }, cat: { SiO2: 99, Al2O3: .5, Fe2O3: .1, CaO: 0, K2O: 0, Na2O: 0, MKN: .2 } };
export function phoiTaiChe(tt, phe, cat) { const dat = 100 - tt - phe - cat, kho = {}; for (const o of Object.keys(NL.dat)) kho[o] = (dat * NL.dat[o] + tt * NL.tt[o] + phe * NL.phe[o] + cat * NL.cat[o]) / 100; const c = 100 / (100 - kho.MKN); return { dat, kho, kiem: (kho.K2O + kho.Na2O) * c, MKN: kho.MKN, gay: tt + phe + cat }; }

// ---------- Hồ đổ rót (mô hình) ----------
const HIEU = { ttl: 1, soda: .9, nacl: .22 };
export function ho({ loai = 'ttl', c = .3, cung = 0, ran = 68 }) { // c: % chất khô; cung: 0 nước mềm … 1 nước rất cứng; ran: % khối lượng chất rắn
  const nen = 10 - 3 * cung, zeta = -(nen + 38 * HIEU[loai] * (1 - Math.exp(-c / (.09 + .16 * cung)))) * Math.exp(-((c / 1.05) ** 2)), phi = ran / 2.6 / (ran / 2.6 + 100 - ran), keo = 1 / (1 + Math.exp((-zeta - 30) / 4));
  return { zeta, phi, keo, eta: (1 - phi / .62) ** -2.5 * (1 + 25 * keo) };
}
export function cucTieu(o) { let m = { eta: Infinity }; for (let c = 0; c <= 1.0001; c += .01) { const k = ho({ ...o, c }); if (k.eta < m.eta) m = { ...k, c }; } return m; }

// ---------- Truyền nhiệt trong tấm gốm ----------
export const A_NHIET = 4e-7; // m²/s, độ khuếch tán nhiệt giả định
export const chenhDeu = (toc, day, motMat) => toc / 3600 * (day / 1000 / (motMat ? 1 : 2)) ** 2 / (2 * A_NHIET); // °C; toc: °C/giờ; day: mm
// moc: [[phút, °C], …] nhiệt độ mặt. Giải phương trình truyền nhiệt một chiều bằng sai phân ẩn.
export function nhietTam(moc, day, motMat = false, buoc = 700) {
  const N = 14, L = day / 1000 / (motMat ? 1 : 2), T1 = moc.at(-1)[0], dt = T1 / buoc, r = A_NHIET * dt * 60 / (L / N) ** 2, lo = t => { let i = 1; while (i < moc.length - 1 && moc[i][0] < t) i++; const [a, b] = [moc[i - 1], moc[i]]; return a[1] + (b[1] - a[1]) * kep((t - a[0]) / (b[0] - a[0] || 1), 0, 1); };
  let u = Array(N + 1).fill(moc[0][1]); const ra = [[0, u[0], u[N]]];
  for (let k = 1; k <= buoc; k++) {
    const t = k * dt, c = [0], d = [lo(t)];
    for (let i = 1; i <= N; i++) { const a = i === N ? -2 * r : -r, e = i === N ? 0 : -r, m = 1 + 2 * r - a * c[i - 1]; c[i] = e / m; d[i] = (u[i] - a * d[i - 1]) / m; }
    u = Array(N + 1); u[N] = d[N]; for (let i = N - 1; i >= 0; i--) u[i] = d[i] - c[i] * u[i + 1];
    ra.push([t, u[0], u[N]]);
  }
  const dinh = moc.reduce((m, q) => q[1] >= m[1] ? q : m)[0], gan = q => Math.min(q[1], q[2]) <= 573 && Math.max(q[1], q[2]) >= 573 || Math.abs(q[1] - 573) < 8;
  const lon = ds => ds.reduce((m, q) => Math.max(m, Math.abs(q[1] - q[2])), 0);
  return { ds: ra, dinh, max: lon(ra), len573: lon(ra.filter(q => q[0] <= dinh && gan(q))), xuong573: lon(ra.filter(q => q[0] > dinh && gan(q))), loiMax: ra.reduce((m, q) => Math.max(m, q[2]), 0), trong: (a, b) => ra.filter(q => q[0] <= dinh && q[2] >= a && q[2] <= b).length * dt };
}
export const AM = { phoi: 20, say: 120, bot: 15000 }; // hệ số giả định cho tốc độ nung an toàn tới 200 °C (°C/giờ với tấm dày 6 mm)
export function duongNung({ v1, v2, v3, T, giu, vn }) { const m = [[0, 30]], them = (t, den, v) => m.push([t + Math.abs(den - m.at(-1)[1]) / v * 60, den]); them(0, Math.min(200, T), v1); them(m.at(-1)[0], Math.min(600, T), v2); if (T > 600) them(m.at(-1)[0], T, v3); m.push([m.at(-1)[0] + giu, T]); them(m.at(-1)[0], 40, vn); return m; }
export function danhGia(c) {
  const moc = duongNung(c), n = nhietTam(moc, c.day), an = AM[c.am] * (6 / c.day) ** 2, oh = n.trong(450, 600), can = .02 * c.day ** 2, loi = [];
  if (c.v1 > an * 1.001) loi.push('hoi'); if (oh < can) loi.push('oh'); if (n.len573 > 60) loi.push('len'); if (n.xuong573 > 25) loi.push('xuong'); if (c.T - n.loiMax > 15) loi.push('loi');
  return { moc, n, an, oh, can, loi, tong: moc.at(-1)[0] };
}
// Lò con lăn: một dạng đường nung cố định, chỉ co giãn theo chu kì
export const mocConLan = (phut, T) => [[0, 30], [.34, 1000], [.44, T], [.54, T], [.66, 640], [.82, 500], [1, 60]].map(([x, t]) => [x * phut, t]);
export function conLan({ dai, phut, day, T }) { const moc = mocConLan(phut, T), n = nhietTam(moc, day); return { moc, n, v: dai / phut, sanLuong: dai / phut * 60 * 2.4, len: n.len573, xuong: n.xuong573 }; } // m/phút; m²/giờ với bề rộng xếp gạch 2,4 m (giả định)
// Nung lộ thiên: lệch là chênh lệch nhiệt độ giữa các chỗ (giả định, trong khoảng tới 390 °C đo được trong các mẻ thử)
export const CACH = { xua: { ten: 'Lộ thiên truyền thống', ham: 0, len: 18, lech: 330 }, ham: { ten: 'Hơ sấy trước rồi mới đốt', ham: 60, len: 30, lech: 280 }, quay: { ten: 'Hơ sấy, quây gạch và mảnh gốm', ham: 60, len: 75, lech: 160 }, lo: { ten: 'Lò củi có buồng lửa riêng', ham: 120, len: 300, lech: 70 } };
export const matOH = T => 1 / (1 + Math.exp(-(T - 520) / 22)); // phần kaolinite đã mất nhóm OH (mô hình)
export function loThien({ cach, T, day }) { const c = CACH[cach], len = Math.max(0, c.ham), moc = [[0, 30]]; if (len) moc.push([len, 200]); moc.push([len + c.len, T], [len + c.len + 40, T], [len + c.len + 220, 60]); const n = nhietTam(moc, day, true), lanh = T - c.lech; return { c, n, moc, lanh, oh: matOH(Math.min(lanh, n.loiMax - c.lech)), toc: (T - (len ? 200 : 30)) / c.len }; }

// ---------- Giản đồ SiO2–Al2O3 giản lược ----------
const NOI = (ds, x) => { let i = 1; while (i < ds.length - 1 && ds[i][0] < x) i++; const [a, b] = [ds[i - 1], ds[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
export const LONG = { cris: [[0, 1720], [7, 1600], [7.7, 1587]], mul: [[7.7, 1587], [8, 1600], [12, 1690], [20, 1755], [33, 1820], [50, 1865], [75, 1890]], alu: [[75, 1890], [82, 1965], [90, 2015], [100, 2045]] };
const nguoc = ds => ds.map(([a, b]) => [b, a]).sort((a, b) => a[0] - b[0]);
export function phaSA(x, T) { // x: % Al2O3. Trả { pha: [[tên, % Al2O3 của pha, phần khối lượng]], vung }
  const haiPha = (a, xa, b, xb) => { const fb = kep((x - xa) / (xb - xa), 0, 1); return { vung: a + ' + ' + b, pha: [[a, xa, 1 - fb], [b, xb, fb]], noi: [xa, xb] }; }, mot = a => ({ vung: a, pha: [[a, x, 1]], noi: null });
  const mt = T < 1587 ? 72 : 72 + 3 * (T - 1587) / 303;
  if (T < 1890) { if (x > mt && x < 75.5) return mot('mullite'); if (x >= 75.5) return haiPha('mullite', 75.5, 'alumina', 100); if (T < 1587) return haiPha('cristobalite', 0, 'mullite', 72);
    const a = T <= 1720 ? NOI(nguoc(LONG.cris), T) : 0, b = NOI(nguoc(LONG.mul), T); return x < a ? haiPha('cristobalite', 0, 'pha lỏng', a) : x <= b ? mot('pha lỏng') : haiPha('pha lỏng', b, 'mullite', mt); }
  if (T >= 2045) return mot('pha lỏng'); const a = NOI(nguoc(LONG.alu), T); return x <= a ? mot('pha lỏng') : haiPha('pha lỏng', a, 'alumina', 100);
}
export const phanLong = (x, T) => phaSA(x, T).pha.filter(p => p[0] === 'pha lỏng').reduce((t, p) => t + p[2], 0);

// ---------- Kết khối khi có bột thuỷ tinh (mô hình) ----------
// Độ nhớt thuỷ tinh soda–vôi: VFT đi qua ba mốc gần đúng 10^12 Pa·s ở 530 °C, 10^6,6 Pa·s ở 700 °C, 10^3 Pa·s ở 1000 °C
const VFT = (() => { const [[a, x], [b, y], [c, z]] = [[530, 12], [700, 6.6], [1000, 3]], k = (x - y) * (c - b) / ((y - z) * (b - a)), T0 = (c - k * a) / (1 - k), B = (x - y) / (1 / (a - T0) - 1 / (b - T0)); return { T0, B, A: x - B / (a - T0) }; })();
export const logNhot = T => T <= VFT.T0 + 20 ? 20 : VFT.A + VFT.B / (T - VFT.T0);
export function ketKhoi({ g, T, giu = 30 }) { // g: % bột thuỷ tinh; T: °C; giu: phút
  const longTT = g ? (g / 30) ** 1.6 * (giu / 30) * 10 ** ((5.35 - logNhot(T)) * .42) * .5 : 0, longDat = (giu / 30) * Math.exp((T - 1120) / 48), X = 1 - Math.exp(-((longTT + longDat) ** .8)), P = .31 * (1 - .93 * X), kin = .012 + .05 * X, ho = Math.max(.001, P - kin);
  return { P, hut: ho / (2.6 * (1 - P)) * 100, xopHo: ho * 100, ben: Math.exp(-6.9 * P), co: (1 - ((1 - .31) / (1 - P)) ** (1 / 3)) * 100, long: longTT + longDat, sup: longTT + longDat > 4.2 };
}

// ==================== Giao diện ====================
// Khung xem 3D chung: kéo hoặc dùng phím mũi tên để xoay. canh() trả { nt, lk, hy, mat }
const MAU_NT = { Si: ['#f0a830', 5], Al: ['#7d93c8', 6], Mg: ['#2fa36b', 6.5], O: ['#d8402f', 6.5], OH: ['#ef8fb0', 6.5], H: ['#f4f6f7', 3.5], Na: ['#8a4fd0', 8], Ca: ['#3c9a94', 8.5], 'H₂O': ['#58a6e8', 8] };
const dam = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function khung3D(ten, canh, cao = 330) {
  const cv = h('canvas', { tabindex: 0, role: 'img', 'aria-label': ten + ' Kéo để xoay, hoặc dùng phím mũi tên.', style: `width:100%;height:${cao}px;max-width:none;touch-action:pan-y;cursor:grab` }); let g1 = -.18, g2 = .1, keo = null, cho = 0;
  const ve = () => {
    cho = 0; const W = cv.clientWidth; if (!W) return; const r = Math.min(devicePixelRatio || 1, 2), H = cao; cv.width = W * r; cv.height = H * r; const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H);
    const { nt, lk, hy = [], mat = [] } = canh(), m = [0, 1, 2].map(i => { const v = nt.map(a => a.p[i]); return (Math.min(...v) + Math.max(...v)) / 2; }), muc = getComputedStyle(cv).color, a = Math.cos(g1), b = Math.sin(g1), e = Math.cos(g2), f = Math.sin(g2);
    const nhin = p => { const [x, y, z] = p.map((v, i) => v - m[i]), X = x * a - y * b, Y = x * b + y * a; return [X, z * e + Y * f, Y * e - z * f]; }, rong = Math.max(...nt.map(q => Math.hypot(q.p[0] - m[0], q.p[1] - m[1]))), caoNT = Math.max(...nt.map(q => Math.abs(q.p[2] - m[2]))), tl = Math.min((W / 2 - 12) / rong, (H / 2 - 12) / (caoNT + 2.2)), q = nt.map(t => { const [x, y, z] = nhin(t.p); return [W / 2 + x * tl, H / 2 - y * tl, z]; }), vat = [];
    for (const [ds, m2] of mat) { const p = ds.map(i => q[i]); vat.push([p.reduce((t, v) => t + v[2], 0) / p.length + .05, () => { c.beginPath(); p.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); c.globalAlpha = .3; c.fillStyle = m2; c.fill(); c.globalAlpha = .7; c.strokeStyle = m2; c.lineWidth = .8; c.stroke(); c.globalAlpha = 1; }]); }
    for (const [i, j] of lk) vat.push([(q[i][2] + q[j][2]) / 2, () => { c.beginPath(); c.moveTo(q[i][0], q[i][1]); c.lineTo(q[j][0], q[j][1]); c.strokeStyle = '#8b97a8'; c.lineWidth = Math.max(1.2, tl * .13); c.stroke(); }]);
    for (const [i, j] of hy) vat.push([(q[i][2] + q[j][2]) / 2, () => { c.beginPath(); c.setLineDash([3, 3]); c.moveTo(q[i][0], q[i][1]); c.lineTo(q[j][0], q[j][1]); c.strokeStyle = muc; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]); }]);
    nt.forEach((t, i) => { const [m1, R0] = MAU_NT[t.k], R = Math.max(2.2, R0 * tl / 17); vat.push([q[i][2] - .02, () => { const [x, y] = q[i], gr = c.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R); gr.addColorStop(0, dam(m1, .55)); gr.addColorStop(.6, m1); gr.addColorStop(1, dam(m1, -.3)); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = gr; c.fill(); c.strokeStyle = '#0006'; c.lineWidth = .6; c.stroke(); }]); });
    vat.sort((x, y) => y[0] - x[0]).forEach(v => v[1]());
  };
  const lai = () => { cho ||= requestAnimationFrame(ve); }, xoay = (x, y) => { g1 += x; g2 = kep(g2 + y, -1.55, 1.55); lai(); };
  cv.addEventListener('pointerdown', e => { keo = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (keo) { xoay((e.clientX - keo[0]) / 130, (e.clientY - keo[1]) / 130); keo = [e.clientX, e.clientY]; } });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { keo = null; });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key]; if (k) { e.preventDefault(); xoay(...k); } });
  new ResizeObserver(lai).observe(cv); cv.ve = lai; cv.nhin = (x, y) => { g1 = x; g2 = y; lai(); }; return cv;
}
const chuGiai = ds => h('div', { class: 'pd-chu' }, ds.map(([k, t]) => h('span', { class: 'pd-mot' }, h('i', { class: 'pd-cham', style: `background:${MAU_NT[k][0]};border:1px solid var(--mo)` }), t)));
// Mặt của các tứ diện (Si) và bát diện (Al, Mg)
function matDaDien({ nt, lk }) { const ra = []; for (const loai of ['Si', 'Al', 'Mg']) nt.forEach((a, i) => { if (a.k !== loai) return; const v = lk.filter(k => k[0] === i).map(k => k[1]), xa = loai === 'Si' ? 2.9 : 3.15; for (let x = 0; x < v.length; x++) for (let y = x + 1; y < v.length; y++) for (let z = y + 1; z < v.length; z++) if ([[x, y], [y, z], [x, z]].every(([p, q]) => cach(nt[v[p]].p, nt[v[q]].p) < xa)) ra.push([[v[x], v[y], v[z]], MAU_NT[loai][0]]); }); return ra; }
const NHIN = [['canh', 'Nhìn ngang lớp', [-.18, .1]], ['tren', 'Nhìn từ trên xuống', [0, 1.5]], ['cheo', 'Nhìn chéo', [-.6, .45]]];
function kaolinite(o) {
  let soLop = 2, dd = false; const bo = { 1: manh(KAO, 15, 8.5, 1), 2: manh(KAO, 15, 8.5, 2) }, ra = h('div', { 'aria-live': 'polite' });
  for (const b of Object.values(bo)) b.mat = matDaDien(b);
  const cv = khung3D('Mô hình kaolinite.', () => ({ ...bo[soLop], mat: dd ? bo[soLop].mat : [] }));
  const ve = () => { cv.ve(); thay(ra, so('Si–O: 1,61–1,62 Å', 'Al–O: 1,87–1,93 Å', `d(001) = ${tron(dayLop(KAO), 2)} Å`), h('p', {}, soLop === 2 ? 'Đường đứt nối H của lớp dưới với O của lớp trên: đó là liên kết hydro giữ hai lớp.' : 'Một lớp có hai mặt khác nhau: mặt dưới toàn O, mặt trên toàn nhóm OH.')); };
  thay(o, dk(doi('Số lớp', [[1, 'Một lớp'], [2, 'Hai lớp']], soLop, v => { soLop = v; ve(); }), doi('Đa diện', [[false, 'Chỉ nguyên tử'], [true, 'Thêm đa diện']], dd, v => { dd = v; ve(); }), chon('Hướng nhìn', NHIN.map(x => [x[0], x[1]]), 'canh', v => cv.nhin(...NHIN.find(x => x[0] === v)[2]))), cv, chuGiai([['Si', 'Si'], ['Al', 'Al'], ['O', 'O'], ['OH', 'O của nhóm OH'], ['H', 'H']]), ra, luu('Toạ độ nguyên tử: Bish (1993). Quả cầu vẽ nhỏ hơn kích thước thật.')); ve();
}
function montmorillonite(o) {
  let n = 1, ion = 'Na'; const ra = h('div', { 'aria-live': 'polite' });
  const canh = () => {
    const d = D001[n], b = manh(PYR, 15, 8.5, 2, [0, 0, d]), al = b.nt.filter(a => a.k === 'Al'), moi = Math.max(1, Math.round(al.length / 2 / 6)); // mỗi lớp thay khoảng 1/6 số Al bằng Mg
    for (const L of [0, 1]) al.filter(a => a.lop === L).filter((_, i) => i % 6 === 2).slice(0, moi).forEach(a => { a.k = 'Mg'; });
    const soMg = b.nt.filter(a => a.k === 'Mg' && a.lop === 0).length, giua = d / 2, soIon = ion === 'Na' ? soMg : Math.max(1, Math.round(soMg / 2)), ho = d - 6.6;
    const cho = Array.from({ length: soIon }, (_, i) => [15 * (i + .5) / soIon, 4.3]); cho.forEach(([x, y]) => b.nt.push({ k: ion, lop: 9, p: [x, y, giua] }));
    for (let t = 0; t < n; t++) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const p = [1.3 + 3.1 * i + (j % 2) * 1.5, 1.2 + 3 * j, giua + (t - (n - 1) / 2) * Math.min(2.9, ho / n)]; if (cho.every(([x, y]) => Math.hypot(p[0] - x, p[1] - y, p[2] - giua) > 2.1)) b.nt.push({ k: 'H₂O', lop: 9, p }); }
    return { ...b, soMg, soIon };
  };
  let c = canh(); const cv = khung3D('Mô hình montmorillonite với nước giữa hai lớp.', () => c, 360), ve = () => { c = canh(); cv.ve(); thay(ra, so(`d(001) ≈ ${tron(D001[n], 1)} Å`, `Dày thêm ${tron((D001[n] / D001[0] - 1) * 100)}% so với lúc khô`), h('p', {}, `Mỗi lớp có ${c.soMg} ion Mg²⁺ thay Al³⁺ nên thiếu ${c.soMg} điện tích dương. `, ion === 'Na' ? `Giữa hai lớp có ${c.soIon} ion Na⁺ bù lại.` : `Giữa hai lớp có ${c.soIon} ion Ca²⁺ bù lại.`)); };
  thay(o, dk(thanh('Số lớp nước giữa hai lớp sét', 0, 2, 1, n, '', v => { n = v; ve(); }), doi('Cation giữa lớp', [['Na', 'Na⁺'], ['Ca', 'Ca²⁺']], ion, v => { ion = v; ve(); }), chon('Hướng nhìn', NHIN.map(x => [x[0], x[1]]), 'canh', v => cv.nhin(...NHIN.find(x => x[0] === v)[2]))), cv, chuGiai([['Si', 'Si'], ['Al', 'Al'], ['Mg', 'Mg'], ['O', 'O'], ['OH', 'O của nhóm OH'], ['Na', 'Na⁺'], ['Ca', 'Ca²⁺'], ['H₂O', 'H₂O']]), ra,
    luu('Lớp 2:1 vẽ theo toạ độ của pyrophyllite (Lee và Guggenheim, 1981), khoáng có cùng kiểu lớp. Vị trí Mg, cation và nước là minh hoạ.')); ve();
}

function tamGiac(o) {
  let set = 50, tt = 25; const ra = h('div', { 'aria-live': 'polite' }), MAU_DINH = { set: mau(4), ta: mau(6), tt: mau(1) };
  const hinh = noiVe(W0 => {
    const W = Math.min(W0, 480), L = W - 64, x0 = 32, y0 = 26 + L * .866, H = y0 + 40, P = (c, f) => [x0 + L * (f + c / 2) / 100, y0 - L * .866 * c / 100], M = ds => 'M' + ds.map(([c, f]) => P(c, f).map(v => v.toFixed(1)).join(' ')).join('L'), g = svg(W, H, `Tam giác chất sét, thạch anh, tràng thạch; điểm đang chọn ${set}, ${100 - set - tt}, ${tt}`); g.style.maxWidth = W + 'px'; g.style.margin = 'auto';
    for (const v of [20, 40, 60, 80]) for (const d of [[[v, 0], [v, 100 - v]], [[0, v], [100 - v, v]], [[100 - v, 0], [0, 100 - v]]]) g.append(s('path', { d: M(d), class: 'pd-luoi', style: 'fill:none' }));
    for (const [, a, b, c, d, m] of VUNG) g.append(s('path', { d: M([[a, c], [b, c], [b, d], [a, d]]) + 'Z', style: `fill:${mau(m)};fill-opacity:.28;stroke:${mau(m)};stroke-width:1.2` }));
    g.append(s('path', { d: M([[100, 0], [0, 0], [0, 100]]) + 'Z', style: 'fill:none;stroke:var(--muc);stroke-width:1.5' }));
    const ta = 100 - set - tt; for (const [d, m] of [[[[set, 0], [set, 100 - set]], MAU_DINH.set], [[[0, tt], [100 - tt, tt]], MAU_DINH.tt], [[[100 - ta, 0], [0, 100 - ta]], MAU_DINH.ta]]) g.append(s('path', { d: M(d), style: `fill:none;stroke:${m};stroke-width:2;stroke-dasharray:5 3` }));
    const [x, y] = P(set, tt); g.append(s('circle', { cx: x, cy: y, r: 7, style: 'fill:var(--muc);stroke:var(--mat);stroke-width:2' }), chu(W / 2, 16, 'Chất sét', 'middle'), chu(4, y0 + 20, 'Thạch anh'), chu(W - 4, y0 + 20, 'Tràng thạch', 'end'));
    [['1', 75, 3], ['2', 65, 12], ['3', 45, 28], ['4', 30, 41]].forEach(([t, c, f]) => { const p = P(c, f); g.append(chu(p[0], p[1] + 4, t, 'middle')); }); return g;
  });
  const ve = () => { hinh.ve(); const k = oxit(set, tt), v = vungCua(set, tt); thay(ra, so(`Chất sét ${tron(set)}%`, `Thạch anh ${tron(k.ta)}%`, `Tràng thạch ${tron(tt)}%`), h('p', {}, h('b', {}, v ? `Vùng: ${v}.` : 'Ngoài bốn vùng vẽ trên hình.'), ' ', tt < 9 ? 'Ít tràng thạch: ít pha lỏng, xương xốp.' : tt > 30 ? 'Nhiều tràng thạch: nhiều pha lỏng, dễ kết khối nhưng dễ biến dạng.' : 'Lượng tràng thạch vừa phải.', ' ', set < 35 ? 'Ít chất sét: kém dẻo.' : set > 60 ? 'Nhiều chất sét: dẻo, co nhiều.' : ''),
    bang(['Oxide', 'Phối liệu khô (%)', 'Xương sau nung (%)'], [['SiO₂', tron(k.kho.SiO2, 1), tron(k.nung.SiO2, 1)], ['Al₂O₃', tron(k.kho.Al2O3, 1), tron(k.nung.Al2O3, 1)], ['K₂O', tron(k.kho.K2O, 1), tron(k.nung.K2O, 1)], ['Mất khi nung', tron(k.kho.MKN, 1), '–']])); };
  const t1 = thanh('Chất sét', 0, 100, 1, set, '%', v => { set = v; if (tt > 100 - v) { tt = 100 - v; t2.dat(tt); } ve(); }), t2 = thanh('Tràng thạch', 0, 100, 1, tt, '%', v => { tt = v; if (set > 100 - v) { set = 100 - v; t1.dat(set); } ve(); });
  thay(o, dk(t1, t2), hinh, luu('1: đất nung. 2: sành. 3: sứ cứng. 4: sứ mềm. Ranh giới các vùng là định tính.'), ra, luu('Tính từ công thức: chất sét là kaolinite, tràng thạch là tràng thạch potassium.')); ve();
}

function taiChe(o) {
  let g = 25, p = 10, c = 0; const ra = h('div', { 'aria-live': 'polite' });
  const cot = noiVe(W => { const k = phoiTaiChe(g, p, c), ds = [['Đất sét', k.dat, 4], ['Bột thuỷ tinh', g, 3], ['Phế phẩm gốm', p, 2], ['Cát', c, 7]], gg = svg(W, 74, 'Tỉ lệ bốn nguyên liệu'); let x = 0; ds.forEach(([, v, m]) => { const w = W * v / 100; if (v > 0) { gg.append(hop(x, 4, w, 34, `fill:${mau(m)}`)); if (w > 34) gg.append(chu(x + w / 2, 26, tron(v) + '%', 'middle')); } x += w; }); let y = 0; ds.forEach(([t, , m], i) => { const X = (i % 2) * W / 2, Y = 52 + (i > 1 ? 16 : 0); gg.append(hop(X, Y - 9, 10, 10, `fill:${mau(m)}`), chu(X + 15, Y, t)); y = Y; }); return gg; });
  const ve = () => { cot.ve(); const k = phoiTaiChe(g, p, c), goc = phoiTaiChe(0, 0, 0); thay(ra, bang(['', 'Chỉ có đất sét', 'Phối liệu này'], [['K₂O + Na₂O sau nung (%)', tron(goc.kiem, 1), tron(k.kiem, 1)], ['Mất khi nung (%)', tron(goc.MKN, 1), tron(k.MKN, 1)], ['Nguyên liệu gầy (%)', '0', tron(k.gay)], ['Đất phải khai thác cho 1 tấn phối liệu (kg)', '1000', tron(k.dat * 10)]]),
    h('ul', {}, [k.gay > 45 ? 'Quá nhiều nguyên liệu gầy: kém dẻo, khó nặn.' : k.gay > 30 ? 'Độ dẻo giảm rõ: hợp với ép hoặc cán lá hơn là vuốt tay.' : 'Độ dẻo còn tốt.', k.kiem > 7.5 ? 'Rất nhiều oxide kiềm: dễ mềm và biến dạng khi nung.' : k.kiem > 4.5 ? 'Đủ chất chảy để có pha lỏng ở nhiệt độ thấp.' : 'Ít chất chảy: nung thấp thì xương vẫn xốp.'].map(x => h('li', {}, x)))); };
  const gh = f => v => { f(v); const d = g + p + c - 90; if (d > 0) { if (c >= d) { c -= d; t3.dat(c); } else { const e = d - c; c = 0; t3.dat(0); if (p >= e) { p -= e; t2.dat(p); } } } ve(); };
  const t1 = thanh('Bột thuỷ tinh', 0, 50, 1, g, '%', gh(v => { g = v; })), t2 = thanh('Phế phẩm gốm nghiền', 0, 40, 1, p, '%', gh(v => { p = v; })), t3 = thanh('Cát thạch anh', 0, 30, 1, c, '%', gh(v => { c = v; }));
  thay(o, dk(t1, t2, t3), cot, ra, luu('Thành phần nguyên liệu và các mức nhận xét là giả định của mô phỏng.')); ve();
}

function hoDoRot(o) {
  const t = { loai: 'ttl', c: 0, cung: 0, ran: 68 }, ra = h('div', { 'aria-live': 'polite' }), TEN = { ttl: 'Thuỷ tinh lỏng', soda: 'Soda', nacl: 'Muối ăn NaCl' };
  const hat = noiVe(W => { const k = ho(t), g = svg(W, 120, 'Cách xếp của các hạt sét'), r = W < 420 ? 17 : 21, n = Math.max(5, Math.floor(W / 62)), sb = i => { const x = Math.sin(i * 127.1 + 3) * 43758.5; return x - Math.floor(x); }; g.append(hop(0, 0, W, 120, `fill:${mau(1)};fill-opacity:.1`, 8));
    const Q = (x, y, a, w = r) => g.append(duong(x - w * Math.cos(a), y - w * Math.sin(a), x + w * Math.cos(a), y + w * Math.sin(a), `stroke:${mau(2)};stroke-width:5;stroke-linecap:round`));
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x = (i + .5) * W / n, y = 34 + 52 * j, ng = (i + j) % 2, lon = 1 - k.keo; if (t.c > .55 && k.keo > .3) Q(x + (i % 2 ? -1 : 1) * 6 * k.keo, y + (j ? -6 : 6) * k.keo + (i % 2 ? 4 : -4), .1 * (i % 3)); else Q(x + (sb(i + 9 * j) - .5) * 8 * lon, y + (sb(i * 3 + j) - .5) * 14 * lon, (ng ? Math.PI / 2 : 0) * k.keo + (sb(i * 7 + j) - .5) * 2 * lon, r * (.8 + .35 * k.keo)); } return g; });
  const dt = noiVe(W => { const p = [], z = []; for (let c = 0; c <= 1.0001; c += .02) { const k = ho({ ...t, c }); p.push([c, Math.log10(k.eta)]); z.push([c, -k.zeta]); } const m = cucTieu(t), k = ho(t); return h('div', {}, doThi(W, { cao: 230, x: [0, 1], y: [.5, 3.5], soY: y => tron(10 ** y, y < 1 ? 1 : 0), tenX: 'chất điện giải (% so với chất khô)', tenY: 'độ nhớt so với nước (lần)', duong: [{ p, mau: mau(1), day: 2.5 }], diem: [{ x: m.c, y: Math.log10(m.eta), mau: mau(3), nhan: 'cực tiểu', dy: 20 }, { x: t.c, y: Math.log10(k.eta), mau: mau(2), r: 7 }] }), doThi(W, { cao: 190, x: [0, 1], y: [0, 60], tenX: 'chất điện giải (% so với chất khô)', tenY: 'độ lớn thế zeta |ζ| (mV)', duong: [{ p: z, mau: mau(7), day: 2.5 }, { p: [[0, 30], [1, 30]], mau: 'var(--mo)', dut: true, day: 1.2 }], diem: [{ x: t.c, y: -k.zeta, mau: mau(2), r: 7 }] })); });
  const ve = () => { hat.ve(); dt.ve(); const k = ho(t), m = cucTieu(t); thay(ra, so(`ζ = ${tron(k.zeta)} mV`, `Độ nhớt: ${tron(k.eta)} lần nước`, `Cực tiểu ở ${tron(m.c, 2)}%`), h('p', {}, m.eta > 90 && t.loai === 'nacl' ? 'NaCl không giữ được Ca²⁺ và không làm kiềm: hồ gần như không loãng ra.' : t.c < m.c - .08 ? 'Thiếu chất điện giải: các tấm sét còn dựng thành “nhà bài” giữ nước.' : t.c > m.c + .2 ? 'Thừa chất điện giải: lớp khuếch tán bị ép mỏng, hồ đặc lại.' : 'Gần cực tiểu: các hạt đẩy nhau, hồ loãng nhất.')); };
  thay(o, dk(chon('Chất điện giải', Object.entries(TEN), t.loai, v => { t.loai = v; ve(); }), thanh('Lượng thêm vào', 0, 1, .02, t.c, '%', v => { t.c = v; ve(); }, 2), thanh('Độ cứng của nước', 0, 1, .1, t.cung, '', v => { t.cung = v; ve(); }, v => v < .05 ? 'nước mềm' : v < .5 ? 'hơi cứng' : 'rất cứng'), thanh('Chất rắn trong hồ', 50, 74, 1, t.ran, '%', v => { t.ran = v; ve(); })), hat, ra, dt, luu('Mô hình minh hoạ. Số thật của mỗi loại đất phải đo bằng thí nghiệm.')); ve();
}

const LOI = { hoi: 'Tới 200 °C quá nhanh: hơi nước không kịp thoát, sản phẩm có thể nổ.', oh: 'Đoạn 450–600 °C quá ngắn: hơi nước từ nhóm OH không kịp thoát.', len: 'Khi nung qua 573 °C, mặt và lõi lệch nhau nhiều.', xuong: 'Khi nguội qua 573 °C, mặt và lõi lệch nhau nhiều: dễ nứt nhất ở đây.', loi: 'Lõi chưa đạt nhiệt độ cao nhất: cần giữ nhiệt lâu hơn.' };
const BAC = [30, 50, 60, 80, 100, 150, 200, 300, 600, 1200, 2400, 4200, 6000];
const MAU_NUNG = { lop: ['Mộc của lớp', { day: 6, am: 'say', v1: 60, v2: 80, v3: 150, T: 800, giu: 30, vn: 80 }], tuong: ['Tượng nhỏ đặc ruột', { day: 25, am: 'phoi', v1: 60, v2: 80, v3: 150, T: 800, giu: 30, vn: 80 }], su: ['Chén sứ trong lò con thoi', { day: 4, am: 'say', v1: 100, v2: 150, v3: 200, T: 1300, giu: 60, vn: 150 }], gach: ['Gạch ốp lát trong lò con lăn', { day: 9, am: 'bot', v1: 4200, v2: 4200, v3: 4200, T: 1210, giu: 5, vn: 2400 }] };
const veNung = (W, n, ten) => { const t1 = n.ds.at(-1)[0], gio = t1 > 180, k = gio ? 60 : 1, Tm = Math.max(...n.ds.map(q => q[1])); return doThi(W, { cao: 270, ten, x: [0, t1 / k], y: [0, Math.ceil(Tm / 200 + .3) * 200], tenX: gio ? 'thời gian (giờ)' : 'thời gian (phút)', tenY: 'nhiệt độ (°C)', duong: [{ p: [[0, 573], [t1 / k, 573]], mau: mau(4), dut: true, day: 1.3 }, { p: n.ds.map(q => [q[0] / k, q[1]]), mau: mau(2), day: 2.6 }, { p: n.ds.map(q => [q[0] / k, q[2]]), mau: mau(1), dut: true, day: 2.2 }], them: (X, Y, g) => g.append(chu(X(t1 / k) - 4, Y(573) - 5, '573 °C', 'end')) }); };
const chuNung = () => h('div', { class: 'pd-chu' }, [[2, 'mặt sản phẩm'], [1, 'lõi sản phẩm'], [4, 'thạch anh đổi dạng']].map(([m, t]) => h('span', { class: 'pd-mot' }, h('i', { class: 'pd-cham', style: `background:${mau(m)}` }), t)));
function nung(o) {
  let c = { ...MAU_NUNG.lop[1] }, kq; const ra = h('div', { 'aria-live': 'polite' }), cho = h('div'), hinh = noiVe(W => veNung(W, kq.n, 'Đường cong nung'));
  const ve = () => { kq = danhGia(c); hinh.ve(); const g = kq.tong / 60; thay(ra, so(g > 3 ? `Cả mẻ: ${tron(g, 1)} giờ` : `Cả mẻ: ${tron(kq.tong)} phút`, `Mặt và lõi lệch nhiều nhất: ${tron(kq.n.max, kq.n.max < 10 ? 1 : 0)} °C`, `Nguội qua 573 °C: lệch ${tron(kq.n.xuong573, kq.n.xuong573 < 10 ? 1 : 0)} °C`), kq.loi.length ? h('ul', {}, kq.loi.map(k => h('li', {}, LOI[k]))) : h('p', {}, h('b', {}, 'Không có cảnh báo.'), ' Thử tăng tốc độ hoặc bề dày để xem chỗ nào hỏng trước.')); };
  const toc = (ten, k) => thanh(ten, 0, BAC.length - 1, 1, BAC.indexOf(c[k]), '', v => { c[k] = BAC[v]; ve(); }, v => tron(BAC[v]) + ' °C/giờ');
  const dung = () => { thay(cho, dk(thanh('Bề dày', 3, 60, 1, c.day, ' mm', v => { c.day = v; ve(); }), chon('Mộc trước khi vào lò', [['phoi', 'chỉ phơi khô'], ['say', 'đã sấy 110 °C'], ['bot', 'ép bột, sấy rất khô']], c.am, v => { c.am = v; ve(); }), toc('Tới 200 °C', 'v1'), toc('200–600 °C', 'v2'), toc('Trên 600 °C', 'v3'), thanh('Nhiệt độ cao nhất', 650, 1350, 10, c.T, ' °C', v => { c.T = v; ve(); }), thanh('Giữ nhiệt', 0, 120, 5, c.giu, ' phút', v => { c.giu = v; ve(); }), toc('Làm nguội', 'vn'))); ve(); };
  kq = danhGia(c); thay(o, dk(chon('Bắt đầu từ', Object.entries(MAU_NUNG).map(([k, v]) => [k, v[0]]), 'lop', v => { c = { ...MAU_NUNG[v][1] }; dung(); })), cho, hinh, chuNung(), ra, luu('Mô hình tấm phẳng, nóng đều hai mặt, độ khuếch tán nhiệt 4 × 10⁻⁷ m²/s. Các ngưỡng cảnh báo là giả định.')); dung();
}

function conLanMP(o) {
  const c = { dai: 100, phut: 40, day: 9, T: 1210 }; let vt = 20, k; const ra = h('div', { 'aria-live': 'polite' }), taiO = x => k.n.ds[Math.round(x / 100 * (k.n.ds.length - 1))];
  const lo = noiVe(W => { const g = svg(W, 92, 'Lò con lăn nhìn ngang'), vung = [[0, .34, 4, 'nung nóng'], [.34, .54, 2, 'nung'], [.54, 1, 1, 'làm nguội']]; vung.forEach(([a, b, m, t]) => g.append(hop(a * W, 18, (b - a) * W, 46, `fill:${mau(m)};fill-opacity:.22`), chu((a + b) / 2 * W, 13, t, 'middle'))); for (let x = 8; x < W; x += 16) g.append(s('circle', { cx: x, cy: 58, r: 5, style: 'fill:none;stroke:var(--mo);stroke-width:1.5' })); const x = kep(vt / 100 * W, 18, W - 18), [, a, b] = taiO(vt), m = (a + b) / 2; g.append(hop(x - 17, 42, 34, 10, `fill:${m > 1000 ? mau(4) : m > 550 ? mau(2) : 'var(--mo)'};stroke:var(--muc);stroke-width:1`, 2), chu(kep(x, 74, W - 74), 84, `mặt ${tron(a)} °C, lõi ${tron(b)} °C`, 'middle')); return g; });
  const dt = noiVe(W => { const g = veNung(W, k.n, 'Nhiệt độ của viên gạch khi đi qua lò'), q = taiO(vt), X = 50 + q[0] / k.n.ds.at(-1)[0] * (W - 64); g.append(duong(X, 24, X, 228, 'stroke:var(--muc);stroke-width:1.2;stroke-dasharray:3 3')); return g; });
  const ve = () => { k = conLan(c); lo.ve(); dt.ve(); const loi = [k.len > 60 && LOI.len, k.xuong > 25 && LOI.xuong, c.T - k.n.loiMax > 15 && 'Lõi chưa đạt nhiệt độ nung: xương kết khối không đều.'].filter(Boolean); thay(ra, so(`Gạch đi ${tron(k.v, 1)} m/phút`, `Khoảng ${tron(k.sanLuong)} m² gạch mỗi giờ`, `Lệch nhiều nhất ${tron(k.n.max)} °C`, `Nguội qua 573 °C: lệch ${tron(k.xuong, 1)} °C`), loi.length ? h('ul', {}, loi.map(t => h('li', {}, t))) : h('p', {}, h('b', {}, 'Chu kì này chạy được trong mô hình.'), ' Thử tăng bề dày lên 20 mm.')); };
  k = conLan(c); thay(o, dk(thanh('Chu kì nung', 20, 180, 5, c.phut, ' phút', v => { c.phut = v; ve(); }), thanh('Bề dày gạch', 5, 40, 1, c.day, ' mm', v => { c.day = v; ve(); }), thanh('Chiều dài lò', 60, 300, 10, c.dai, ' m', v => { c.dai = v; ve(); }), thanh('Vị trí viên gạch trong lò', 0, 100, 1, vt, '%', v => { vt = v; lo.ve(); dt.ve(); })), lo, dt, chuNung(), ra, luu('Dạng đường nung, bề rộng xếp gạch 2,4 m và ngưỡng cảnh báo là giả định; truyền nhiệt như mô phỏng đường cong nung.')); ve();
}

function loThienMP(o) {
  const c = { cach: 'xua', T: 850, day: 10 }; let k; const ra = h('div', { 'aria-live': 'polite' });
  const DO = [196, 92, 52], DEN = [58, 52, 50], tron2 = p => `rgb(${DO.map((v, i) => Math.round(v + (DEN[i] - v) * p))})`;
  const binh = noiVe(W0 => { const W = Math.min(W0, 420), x = W / 2, g = svg(W, 214, 'Bình gốm sau khi nung, chỗ đỏ là chỗ thoáng, chỗ đen là chỗ thiếu oxygen'), id = 'bg' + Math.random().toString(36).slice(2, 8), d = `M${x - 24} 22C${x - 22} 46 ${x - 74} 62 ${x - 74} 112C${x - 74} 154 ${x - 44} 176 ${x - 30} 180L${x + 30} 180C${x + 44} 176 ${x + 74} 154 ${x + 74} 112C${x + 74} 62 ${x + 22} 46 ${x + 24} 22Z`, e = k.c.lech / 330; g.style.maxWidth = W + 'px'; g.style.margin = 'auto';
    g.append(s('defs', {}, s('clipPath', { id }, s('path', { d }))), s('path', { d, style: `fill:${tron2(0)}` })); const v = s('g', { 'clip-path': `url(#${id})` }); [[-46, 150, 52, 34], [38, 166, 48, 28], [50, 92, 26, 30], [-18, 74, 20, 13]].forEach(([a, y, rx, ry], i) => [1, .72, .45].forEach((t, j) => v.append(s('ellipse', { cx: x + a, cy: y, rx: rx * e * t * (i < 2 ? 1 : .9), ry: ry * e * t, style: `fill:${tron2(.35 + .3 * j)};fill-opacity:.75` })))); g.append(v, s('path', { d, style: 'fill:none;stroke:var(--muc);stroke-width:1.4' }), chu(x + 84, 50, `${tron(c.T)} °C`), chu(x + 84, 66, 'nóng nhất', 'start', 'pd-so'), chu(x - 84, 150, `${tron(k.lanh)} °C`, 'end'), chu(x - 84, 166, 'nguội nhất', 'end', 'pd-so'), chu(x, 204, 'đỏ: đủ oxygen; đen: thiếu oxygen', 'middle', 'pd-so')); return g; });
  const dt = noiVe(W => veNung(W, k.n, 'Nhiệt độ mặt ngoài và mặt trong của thành bình'));
  const ve = () => { k = loThien(c); binh.ve(); dt.ve(); thay(ra, so(`Lúc đốt: ${tron(k.toc)} °C mỗi phút`, `Hai mặt thành bình lệch tới ${tron(k.n.max)} °C`, `Kaolinite mất OH ở chỗ nguội nhất: ${tron(k.oh * 100)}%`), h('ul', {}, [k.n.max > 120 ? 'Nguy cơ nứt cao: mặt ngoài nở nhanh, mặt trong chưa kịp.' : k.n.max > 50 ? 'Còn nguy cơ nứt ở chỗ thành dày.' : 'Nguy cơ nứt do chênh lệch nhiệt độ thấp.', k.oh < .6 ? 'Chỗ nguội nhất chưa thành gốm hẳn: gặp nước có thể mềm ra.' : 'Cả bình đã qua khoảng mất nước hoá học.'].map(t => h('li', {}, t)))); };
  k = loThien(c); thay(o, dk(chon('Cách nung', Object.entries(CACH).map(([a, v]) => [a, v.ten]), c.cach, v => { c.cach = v; ve(); }), thanh('Nhiệt độ chỗ nóng nhất', 600, 950, 10, c.T, ' °C', v => { c.T = v; ve(); }), thanh('Bề dày thành bình', 5, 25, 1, c.day, ' mm', v => { c.day = v; ve(); })), binh, ra, dt, h('div', { class: 'pd-chu' }, [[2, 'mặt ngoài'], [1, 'mặt trong'], [4, '573 °C']].map(([m, t]) => h('span', { class: 'pd-mot' }, h('i', { class: 'pd-cham', style: `background:${mau(m)}` }), t))), luu('Mô hình. Thời gian, độ lệch nhiệt độ của từng cách nung là giả định, chọn trong khoảng đo được ở các mẻ nung thử.')); ve();
}

function donBay(o) {
  let x = 40, T = 1600; const ra = h('div', { 'aria-live': 'polite' }), MP = { 'pha lỏng': mau(2), mullite: mau(3), cristobalite: mau(7), alumina: mau(1) };
  const gd = noiVe(W => { const k = phaSA(x, T), d = [], L = mau(2); if (k.noi) d.push({ p: [[k.noi[0], T], [k.noi[1], T]], mau: 'var(--muc)', day: 2.5 });
    return doThi(W, { cao: 320, ten: 'Giản đồ SiO₂–Al₂O₃ giản lược', x: [0, 100], y: [1400, 2100], tenX: '% khối lượng Al₂O₃', tenY: 'nhiệt độ (°C)', vung: [{ p: [[0, 1587], ...LONG.cris], mau: L, mo: .16 }, { p: [...LONG.mul, [72, 1587]], mau: L, mo: .16 }, { p: [...LONG.alu, [100, 1890]], mau: L, mo: .16 }, { p: [[72, 1400], [72, 1587], [75, 1890], [75.5, 1890], [75.5, 1400]], mau: mau(3), mo: .5 }], duong: [...Object.values(LONG).map(p => ({ p, mau: L })), { p: [[0, 1587], [72, 1587]], mau: L }, { p: [[75, 1890], [100, 1890]], mau: L }, { p: [[72, 1400], [72, 1587], [75, 1890]], mau: mau(3) }, { p: [[75.5, 1400], [75.5, 1890]], mau: mau(3) }, { p: [[x, 1400], [x, T]], mau: 'var(--mo)', dut: true, day: 1.2 }, ...d],
      diem: [...(k.noi || []).map((v, i) => ({ x: v, y: T, mau: MP[k.pha[i][0]], r: 5 })), { x, y: T, mau: 'var(--muc)', r: 7 }], them: (X, Y, g) => g.append(chu(X(36), Y(1990), 'lỏng', 'middle'), chu(X(46), Y(1700), 'mullite + lỏng', 'middle'), chu(X(36), Y(1480), 'cristobalite + mullite', 'middle'), chu(X(99), Y(1760), W < 460 ? 'alumina +' : 'alumina + mullite', 'end'), W < 460 ? chu(X(99), Y(1725), 'mullite', 'end') : '') }); });
  const thanhPha = noiVe(W => { const k = phaSA(x, T), g = svg(W, 34, 'Phần khối lượng mỗi pha'); let a = 0; k.pha.forEach(([t, , f]) => { const w = W * f; g.append(hop(a, 2, w, 30, `fill:${MP[t]};fill-opacity:.55`)); if (w > 92) g.append(chu(a + w / 2, 22, `${t} ${tron(f * 100)}%`, 'middle')); a += w; }); return g; });
  const ve = () => { gd.ve(); thanhPha.ve(); const k = phaSA(x, T), c = [h('p', {}, h('b', {}, 'Các pha: '), k.vung, '.')]; if (k.noi) { const [a, b] = k.noi, [p, q] = k.pha; c.push(h('p', {}, `Đường nối từ ${tron(a, 1)}% đến ${tron(b, 1)}% Al₂O₃. Phần ${p[0]} = (${tron(b, 1)} − ${tron(x)}) : (${tron(b, 1)} − ${tron(a, 1)}) = ${tron(p[2], 2)}. Phần ${q[0]} = ${tron(q[2], 2)}.`)); } thay(ra, c); };
  thay(o, dk(thanh('Al₂O₃ trong gạch', 1, 99, 1, x, '%', v => { x = v; ve(); }), thanh('Nhiệt độ', 1400, 2080, 10, T, ' °C', v => { T = v; ve(); })), gd, thanhPha, ra, luu('Giản đồ giản lược: các điểm 1587 °C, 7,7%, 72%, 1890 °C theo Callister; dạng các đường cong là gần đúng, sai vài phần trăm.')); ve();
}

function doXop(o) {
  const c = { g: 25, T: 800, giu: 30 }, ra = h('div', { 'aria-live': 'polite' }), day = g => { const p = []; for (let T = 700; T <= 1150; T += 5) p.push([T, ketKhoi({ ...c, g, T }).hut]); return p; };
  const dt = noiVe(W => doThi(W, { cao: 250, x: [700, 1150], y: [0, 20], tenX: 'nhiệt độ nung (°C)', tenY: 'độ hút nước (%)', duong: [{ p: day(0), mau: 'var(--mo)', dut: true }, { p: day(c.g), mau: mau(1), day: 2.6 }], diem: [{ x: c.T, y: ketKhoi(c).hut, mau: mau(2), r: 7 }], doc: [{ x: 800, nhan: 'lò của lớp', mau: mau(4) }] }));
  const vi = noiVe(W0 => { const W = Math.min(W0, 420), k = ketKhoi(c), g = svg(W, 150, 'Hạt đất, pha lỏng và lỗ xốp'), f = kep(1 - k.P / .31, 0, 1); g.style.overflow = 'hidden'; const b = 38 - 4 * f, n = Math.ceil(W / b) + 1; g.style.maxWidth = W + 'px'; g.style.margin = 'auto'; g.append(hop(0, 0, W, 150, `fill:${k.long > .15 ? mau(3) : 'var(--mat)'};fill-opacity:${k.long > .15 ? .35 : 1};stroke:var(--vien)`, 8));
    for (let j = 0; j * b < 170; j++) for (let i = 0; i < n; i++) { const x = i * b + (j % 2) * b / 2, y = j * b * .866 + 6; if (f < .97 && j * b * .866 + b * .58 < 150) g.append(s('circle', { cx: x + b / 2, cy: y + b * .29, r: 7.5 * Math.sqrt(1 - f) + .4, style: 'fill:var(--mat);stroke:var(--mo);stroke-width:.8' })); g.append(s('circle', { cx: x, cy: y, r: b * .44, style: `fill:${mau(2)};fill-opacity:.85` })); } return g; });
  const ve = () => { dt.ve(); vi.ve(); const k = ketKhoi(c); thay(ra, so(`Độ hút nước ${tron(k.hut, 1)}%`, `Độ xốp toàn phần ${tron(k.P * 100)}%`, `Độ bền còn ${tron(k.ben * 100)}% so với xương đặc`, `Co nung khoảng ${tron(k.co, 1)}%`), h('p', {}, k.sup ? 'Quá nhiều pha lỏng: sản phẩm mềm và biến dạng trong lò.' : k.hut > 10 ? 'Xương còn xốp, thuộc loại đất nung.' : k.hut > 3 ? 'Kết khối một phần.' : 'Kết khối tốt, gần như không hút nước.')); };
  thay(o, dk(thanh('Bột thuỷ tinh', 0, 40, 1, c.g, '%', v => { c.g = v; ve(); }), thanh('Nhiệt độ nung', 700, 1150, 10, c.T, ' °C', v => { c.T = v; ve(); }), thanh('Giữ nhiệt', 10, 120, 10, c.giu, ' phút', v => { c.giu = v; ve(); })), vi, ra, dt, luu('Cam: hạt rắn. Xanh: thuỷ tinh mềm. Trắng: lỗ xốp. Đường xám: không có bột thuỷ tinh. Mô hình chỉ cho xu hướng, không thay cho phép đo.')); ve();
}

const boc = f => o => { const d = h('div', { class: 'pho-do' }); o.replaceChildren(d); f(d); };
export const CO = Object.fromEntries(Object.entries({ 'vlvc-gom-tam-giac': tamGiac, 'vlvc-gom-kaolinite': kaolinite, 'vlvc-gom-montmorillonite': montmorillonite, 'vlvc-gom-tai-che': taiChe, 'vlvc-gom-ho': hoDoRot, 'vlvc-gom-don-bay': donBay, 'vlvc-gom-do-xop': doXop, 'vlvc-gom-nung': nung, 'vlvc-gom-lo-thien': loThienMP, 'vlvc-gom-con-lan': conLanMP }).map(([k, f]) => [k, boc(f)]));
