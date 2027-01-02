// Mô phỏng xi măng (Vật liệu vô cơ, buổi 2 và 3). Các hàm tính thuần ở nửa trên được kiểm trong cong-cu/mp-xi-mang.test.mjs.
import { h, s, thay, tron, thanh, chon, doi, dk, luu, mau, noiVe, doThi, so, svg, chu, hop } from '../hdc2/khung.js';

const R = 8.314, NAM = 365.25 * 86400;
const kep = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- CO2 cho 1 tấn xi măng ----------
// Clinker 65,83% CaO (buổi 2, mục 3.5); hệ số phát thải nhiên liệu theo Lea, tr.344; lốp xe 85 kg CO2/GJ (Quy định EU 2018/2066).
export const CO2_DA_VOI = 658.3 * 44.01 / 56.08;
export const NHIEN_LIEU = { thanDa: ['Than đá', 95, 27], thanNau: ['Than nâu', 98], dau: ['Dầu nặng', 78], khi: ['Khí thiên nhiên', 56] };
export function co2XiMang({ clinker = 95, nhiet = 3.1, nl = 'thanDa', thayThe = 0, sinhKhoi = 0 }) {
  const f = clinker / 100, t = thayThe / 100, daVoi = f * CO2_DA_VOI, hoaThach = f * nhiet * (1 - t) * NHIEN_LIEU[nl][1], tt = f * nhiet * t * 85 * (1 - sinhKhoi / 100);
  return { daVoi, hoaThach, thayThe: tt, tong: daVoi + hoaThach + tt, sinhHoc: f * nhiet * t * 85 * sinhKhoi / 100 };
}

// ---------- SNCR: hai phản ứng cạnh tranh, hằng số tốc độ Brouwer và cộng sự (ANSYS Fluent Theory Guide, mục 9.1.8) ----------
export const kKhu = T => 4.24e2 * T ** 5.3 * Math.exp(-349937.06 / (R * T));
export const kOxh = T => .35 * T ** 7.65 * Math.exp(-524487.005 / (R * T));
// t: °C; ti: mol NH3 : mol NO; nox: mg/Nm³ tính theo NO2; giay: thời gian lưu. Trả về phần NO đã khử và phần NH3 còn dư (so với NH3 phun).
export function sncr(t, ti = 1, nox = 800, giay = .3, o2 = .04) {
  const T = t + 273.15, c = 101325 / (R * T), n0 = nox / 46.01 * .022414 * 1e-3 * c, O = o2 * c, a = kKhu(T), b = kOxh(T) * O;
  let N = n0, A = ti * n0, con = giay;
  for (let i = 0; i < 4000 && con > 0 && A > 1e-7 * n0; i++) {
    const dt = Math.min(con, .02 / (a * Math.max(N, A) + b + 1e-9)), x = a * N * A * dt, y = b * A * dt;
    N += y - x; A -= x + y; con -= dt;
  }
  return { khu: 1 - N / n0, du: ti ? Math.max(0, A) / (ti * n0) : 0, nox: nox * N / n0, nh3: Math.max(0, A) / n0 * nox / 46.01 * 17.03 };
}

// ---------- Nhiệt thuỷ hoá và bê tông khối lớn ----------
// Đường hydrate hoá Q(t) = Qmax·exp(-tau/t), khớp với nhiệt toả đo sau 108 giờ (Lea, Bảng 10.11): 341 J/g; 70% xỉ: 208 J/g, giữa khoảng 174–242.
// Xi măng ít toả nhiệt: 270 J/g sau 7 ngày (giới hạn LH của EN 197-1). Qmax (kJ/kg) là số giả định: xi măng thường 380, ít toả nhiệt 320, xỉ 250.
const tauTu = (alpha, t) => -t * Math.log(alpha);
const NEN = { thuong: { Q: 380, q108: 341 }, lh: { Q: 320, q108: 320 * Math.exp(-tauTu(270 / 320, 168) / 108) } };
export function thamSoNhiet(loai = 'thuong', xi = 0) {
  const n = NEN[loai], x = xi / 100, Q = n.Q * (1 - x) + 250 * x, q = n.q108 * (1 - x) + 151 * x;
  return { Q, tau: tauTu(q / Q, 108) };
}
export const nhietToa = (p, gio) => gio <= 0 ? 0 : p.Q * Math.exp(-p.tau / gio);
// Khối dày L (m) đặt trên đất, mặt trên tiếp xúc không khí. Sai phân ẩn một chiều; tốc độ phản ứng theo Arrhenius với Ea = 40 kJ/mol.
export function khoiLon({ L = 3, X = 350, loai = 'thuong', xi = 0, T0 = 30, hs = 10, Tkk = 30, k = 2.5, rc = 2.4e6, ngay = kep(L * L * 1.6 + 12, 14, 90) }) {
  const p = thamSoNhiet(loai, xi), n = 40, dx = L / n, o = []; // ô 0 ở mặt trên
  for (let i = 0; i < n; i++) o.push(dx);
  for (let d = dx, t = 0; t < 12; t += d, d *= 1.25) o.push(d); // đất bên dưới, lấy cùng tính chất nhiệt
  const N = o.length, dt = ngay * 86400 / 1400, T = o.map((_, i) => i < n ? T0 : Tkk), te = Array(n).fill(0), G = o.map((d, i) => i < N - 1 ? 2 * k / (d + o[i + 1]) : 0), G0 = 1 / (1 / hs + dx / 2 / k);
  let dn = T0, tdn = 0; const ve = [[0, T0, T0, T0]]; let max = { T: T0, t: 0 }, lech = { d: 0, t: 0 }, doc = null;
  const hsT = x => Math.exp(40000 / R * (1 / 293.15 - 1 / (x + 273.15)));
  for (let b = 1; b <= 1400; b++) {
    const A = [], B = [], C = [], D = [];
    for (let i = 0; i < N; i++) {
      let q = 0; if (i < n) { const a = nhietToa(p, te[i]); te[i] += dt / 3600 * hsT(T[i]); q = (nhietToa(p, te[i]) - a) * 1000 * X; }
      const m = rc * o[i] / dt, tr = i ? G[i - 1] : G0; A[i] = i ? -tr : 0; C[i] = i < N - 1 ? -G[i] : 0; B[i] = m + tr + G[i]; D[i] = m * T[i] + q * o[i] / dt + (i ? 0 : G0 * Tkk);
    }
    for (let i = 1; i < N; i++) { const w = A[i] / B[i - 1]; B[i] -= w * C[i - 1]; D[i] -= w * D[i - 1]; }
    T[N - 1] = D[N - 1] / B[N - 1]; for (let i = N - 2; i >= 0; i--) T[i] = (D[i] - C[i] * T[i + 1]) / B[i];
    const a = nhietToa(p, tdn); tdn += dt / 3600 * hsT(dn); dn += (nhietToa(p, tdn) - a) * 1000 * X / rc;
    const loi = Math.max(...T.slice(0, n)), mat = Tkk + (T[0] - Tkk) * G0 / hs, t = b * dt / 86400;
    if (loi > max.T) { max = { T: loi, t }; doc = [[0, mat], ...T.slice(0, n).map((x, i) => [(i + .5) * dx, x])]; }
    if (loi - mat > lech.d) lech = { d: loi - mat, t };
    if (b % 7 === 0) ve.push([t, loi, mat, dn]);
  }
  return { ve, ngay, max, lech, doc: doc || [[0, T0], [L, T0]], doan: T0 + p.Q * X * 1000 / rc };
}

// ---------- Chloride: nghiệm erfc của định luật Fick 2, D giảm theo thời gian như mô hình Life-365 ----------
export function erfc(x) { // Numerical Recipes, sai số tương đối dưới 1,2e-7
  const z = Math.abs(x), t = 1 / (1 + z / 2), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
export const d28 = wc => 10 ** (-12.06 + 2.4 * wc); // m²/s, ở 20 °C
export const moTuoi = (loai, pt) => Math.min(.6, .2 + .4 * (loai === 'xi' ? pt / 70 : loai === 'tro' ? pt / 50 : 0));
// Tích phân của D theo thời gian (m²): D(t) = D28 (28 ngày : t)^m tới 25 năm, sau đó không đổi.
export function tichD({ wc, loai = 'khong', pt = 0, t = 28 }, nam) {
  const m = moTuoi(loai, pt), t0 = 28 * 86400, D = d28(wc) * Math.exp(35000 / R * (1 / 293 - 1 / (t + 273))), a = Math.min(nam, 25) * NAM;
  return D * t0 ** m * (a ** (1 - m) / (1 - m) + Math.max(0, nam - 25) * NAM * (25 * NAM) ** -m);
}
export const noiClorua = (bt, cs, mm, nam) => nam <= 0 ? 0 : cs * erfc(mm / 1000 / (2 * Math.sqrt(tichD(bt, nam))));
export function namToiNguong(bt, cs, mm, nguong = .05) {
  if (noiClorua(bt, cs, mm, 500) < nguong) return Infinity;
  let a = 0, b = 500; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (noiClorua(bt, cs, mm, c) < nguong) a = c; else b = c; } return b;
}

// ---------- Carbonate hoá: x = k√t, k đổi từ thí nghiệm gia tốc 4% CO2, 8 tuần của Le và cộng sự (2026) ----------
export const DO_CACBONAT = [[.35, 1.552], [.4, 3.202], [.45, 4.916], [.5, 7.854], [.55, 11.858]];
export function kCacbonat(wc, ppm = 420) {
  const i = kep(Math.floor((wc - .35) / .05 + 1e-9), 0, 3), [a, x] = DO_CACBONAT[i], [b, y] = DO_CACBONAT[i + 1], sau = x + (y - x) * (wc - a) / (b - a);
  return sau / Math.sqrt(8 * 7 / 365.25) * Math.sqrt(ppm / 40000);
}

// ---------- Đường nhiệt lượng minh hoạ: tổng các đỉnh loga–chuẩn ----------
const DINH = { // [cao W/kg, giờ, độ rộng]; đỉnh đầu, đỉnh C3S, vai aluminate, phần chậm
  thuong: [[25, .08, 1], [3.9, 9.5, .55], [.5, 20, .25], [.3, 50, .9]],
  xi: [[12, .08, 1], [1.1, 10, .55], [.2, 19, .25], [.5, 36, .85]],
  thieu: [[60, .08, 1], [2.2, 3.2, .35], [1.9, 11, .7], [.3, 50, .9]] };
export const tocNhiet = (loai, t) => DINH[loai].reduce((a, [A, tp, sg]) => a + A * Math.exp(-(Math.log(t / tp) ** 2) / (2 * sg * sg)), 0);
export function nhietTichLuy(loai, t, tu = .5) { const n = 400, d = (t - tu) / n; let q = 0; for (let i = 0; i < n; i++) q += tocNhiet(loai, tu + (i + .5) * d) * d; return q * 3.6; }

// ================= Giao diện =================
const chuGiai = (...x) => h('p', { class: 'pd-chu' }, x.map(([m, t]) => h('span', {}, h('span', { class: 'pd-cham', style: `background:${m}` }), ' ', t)));
const DO = 'var(--sai)', CHU = 'var(--mo)';

function co2(o) {
  const c = { clinker: 95, nhiet: 3.1, nl: 'thanDa', thayThe: 0, sinhKhoi: 0 }, kq = h('div'), goc = co2XiMang({});
  const hinh = noiVe(W => {
    const g = svg(W, 186, 'Phát thải CO₂ của xi măng đang chọn so với xi măng mốc'), K = (W - 46) / 1090;
    [['Mốc: 95% clinker, 3,1 GJ/tấn, than đá', goc, 24], ['Xi măng đang chọn', co2XiMang(c), 94]].forEach(([t, r, y]) => {
      let x = 2; g.append(chu(2, y - 7, t, 'start', 'pd-ten'));
      [[r.daVoi, CHU], [r.hoaThach, mau(2)], [r.thayThe, mau(3)]].forEach(([v, m]) => { if (v > .5) { g.append(hop(x, y, v * K, 36, `fill:${m};stroke:none`, 3)); x += v * K + 2; } });
      g.append(chu(x + 5, y + 23, tron(r.tong), 'start', 'pd-ten'));
    });
    g.append(chu(2, 156, 'kg CO₂ cho 1 tấn xi măng', 'start', 'pd-so')); return g;
  });
  const ve = () => { hinh.ve(); const r = co2XiMang(c); thay(kq, so(`Đá vôi: ${tron(r.daVoi)} kg`, `Nhiên liệu: ${tron(r.hoaThach + r.thayThe)} kg`, `Tổng: ${tron(r.tong)} kg`, `So với mốc: ${r.tong > goc.tong ? 'tăng' : 'giảm'} ${tron(Math.abs(1 - r.tong / goc.tong) * 100)}%`)); };
  const th = (k, ...a) => thanh(...a.slice(0, 5), a[5], v => { c[k] = v; ve(); }, a[6]);
  thay(o, dk(th('clinker', 'Clinker trong xi măng', 30, 95, 1, c.clinker, '%', 0), chon('Nhiên liệu chính', Object.entries(NHIEN_LIEU).map(([k, v]) => [k, v[0]]), c.nl, v => { c.nl = v; ve(); }), th('nhiet', 'Nhiệt tiêu hao', 3, 6.5, .1, c.nhiet, ' GJ/tấn clinker', 1), th('thayThe', 'Nhiệt từ chất thải', 0, 80, 5, 0, '%', 0), th('sinhKhoi', 'Phần sinh khối trong chất thải', 0, 100, 5, 0, '%', 0)),
    hinh, chuGiai([CHU, 'từ đá vôi'], [mau(2), 'từ nhiên liệu chính'], [mau(3), 'từ chất thải']), kq,
    luu('Clinker có 65,83% CaO. Chất thải lấy 85 kg CO₂/GJ như lốp xe; CO₂ của phần sinh khối không tính vào tổng. Chưa tính điện, vận chuyển và nung đất sét.')); ve();
}

function moSncr(o) {
  const c = { t: 800, ti: 1, nox: 800, g: .3 }, kq = h('div'), nx = h('p', { class: 'pd-doc', 'aria-live': 'polite' });
  const hinh = noiVe(W => {
    const p = [], q = []; for (let t = 700; t <= 1200; t += 5) { const r = sncr(t, c.ti, c.nox, c.g); p.push([t, r.khu * 100]); q.push([t, r.du * 100]); }
    const r = sncr(c.t, c.ti, c.nox, c.g);
    return doThi(W, { x: [700, 1200], y: [-50, 100], cao: 280, tenX: 'nhiệt độ chỗ phun (°C)', tenY: '%', ten: 'Phần NO bị khử và phần NH₃ còn dư theo nhiệt độ', vung: [{ p: [[830, -50], [830, 100], [1050, 100], [1050, -50]], mau: mau(3), mo: .13 }],
      duong: [{ p: [[700, 0], [1200, 0]], mau: CHU, day: 1 }, { p: q, mau: mau(2), dut: true }, { p, mau: mau(1), day: 2.6 }], doc: [{ x: c.t, nhan: `${tron(c.t)} °C` }], diem: [{ x: c.t, y: r.du * 100, mau: mau(2) }, { x: c.t, y: Math.max(-50, r.khu * 100), mau: mau(1) }] });
  });
  const ve = () => { hinh.ve(); const r = sncr(c.t, c.ti, c.nox, c.g); thay(kq, so(`NOx còn lại: ${tron(r.nox)} mg/Nm³`, r.khu >= 0 ? `Đã khử: ${tron(r.khu * 100)}%` : `NOx tăng: ${tron(-r.khu * 100)}%`, `NH₃ dư: ${tron(r.nh3)} mg/Nm³`));
    nx.textContent = r.khu < 0 ? 'Quá nóng: NH₃ cháy thành NO nhiều hơn lượng NO bị khử.' : r.nh3 > 50 ? 'NH₃ dư vượt 50 mg/Nm³: chưa phản ứng hết, theo khói ra ngoài.' : r.khu > .6 ? 'Trong cửa sổ nhiệt độ: khử mạnh, ít NH₃ dư.' : 'Nóng hơn mức tốt nhất: một phần NH₃ bị oxi hoá thay vì khử NO.'; };
  const th = (k, ...a) => thanh(...a.slice(0, 6), v => { c[k] = v; ve(); }, a[6]);
  thay(o, dk(th('t', 'Nhiệt độ chỗ phun', 700, 1200, 10, c.t, ' °C', 0), th('ti', 'Tỉ lệ mol NH₃ : NO', .2, 2, .1, c.ti, '', 1), th('nox', 'NOx ban đầu', 300, 1500, 50, c.nox, ' mg/Nm³', 0), th('g', 'Thời gian lưu', .1, 1, .1, c.g, ' giây', 1)),
    hinh, chuGiai([mau(1), 'NO bị khử'], [mau(2), 'NH₃ còn dư'], [mau(3), 'khoảng 830–1050 °C']), kq, nx,
    luu('Mô hình hai phản ứng cạnh tranh, trộn lí tưởng, 4% O₂. Lò thật trộn không đều nên hiệu suất thấp hơn. NOx tính theo NO₂.')); ve();
}

function khoi(o) {
  const c = { L: 3, X: 350, loai: 'thuong', xi: 0, T0: 30, hs: 10 }, kq = h('div'), nx = h('p', { class: 'pd-doc', 'aria-live': 'polite' }); let r;
  const h1 = noiVe(W => { const d = Math.max(75, ...r.ve.map(p => p[3])); return doThi(W, { x: [0, r.ngay], y: [20, Math.ceil(d / 10) * 10], cao: 270, tenX: 'thời gian (ngày)', tenY: 'nhiệt độ (°C)', ten: 'Nhiệt độ lõi, mặt trên và trường hợp đoạn nhiệt theo thời gian',
    duong: [{ p: [[0, 70], [r.ngay, 70]], mau: DO, dut: true, day: 1.4 }, { p: r.ve.map(p => [p[0], p[3]]), mau: CHU, dut: true }, { p: r.ve.map(p => [p[0], p[2]]), mau: mau(1) }, { p: r.ve.map(p => [p[0], p[1]]), mau: mau(2), day: 2.6 }], diem: [{ x: r.max.t, y: r.max.T, mau: mau(2) }] }); });
  const h2 = noiVe(W => doThi(W, { x: [0, c.L], y: [20, Math.max(75, Math.ceil(r.max.T / 10) * 10)], cao: 200, tenX: 'độ sâu từ mặt trên (m)', tenY: 'nhiệt độ lúc lõi nóng nhất (°C)', ten: 'Nhiệt độ theo độ sâu lúc lõi nóng nhất', duong: [{ p: r.doc, mau: mau(2), day: 2.6 }] }));
  const ve = () => { r = khoiLon(c); h1.ve(); h2.ve();
    thay(kq, so(`Lõi cao nhất: ${tron(r.max.T, 1)} °C`, `Lúc đạt đỉnh: ngày ${tron(r.max.t, 1)}`, `Chênh lõi – mặt: ${tron(r.lech.d, 1)} °C`));
    nx.textContent = (r.max.T > 70 ? 'Lõi vượt 70 °C: có nguy cơ ettringite muộn. ' : 'Lõi dưới 70 °C. ') + (r.lech.d > 20 ? 'Chênh lệch vượt 20 °C: dễ nứt mặt.' : 'Chênh lệch trong mức 20 °C.'); };
  const th = (k, ...a) => thanh(...a.slice(0, 6), v => { c[k] = v; ve(); }, a[6]);
  thay(o, h('div', { class: 'pd-thanh' }, doi('Xi măng nền', [['thuong', 'Xi măng thường'], ['lh', 'Ít toả nhiệt']], c.loai, v => { c.loai = v; ve(); }), doi('Mặt trên', [[10, 'Để trần'], [2, 'Che phủ']], c.hs, v => { c.hs = v; ve(); })),
    dk(th('L', 'Chiều dày khối', 1, 9, .5, c.L, ' m', 1), th('xi', 'Xỉ lò cao thay xi măng', 0, 70, 5, 0, '%', 0), th('X', 'Chất kết dính', 250, 450, 10, c.X, ' kg/m³', 0), th('T0', 'Nhiệt độ lúc đổ', 15, 35, 1, c.T0, ' °C', 0)),
    h1, chuGiai([mau(2), 'lõi'], [mau(1), 'mặt trên'], [CHU, 'nếu đoạn nhiệt'], [DO, 'mốc 70 °C']), h2, kq, nx,
    luu('Mô hình truyền nhiệt một chiều, không khí và đất 30 °C. Tổng nhiệt về lâu dài, hệ số dẫn nhiệt 2,5 W/(m·K) và trao đổi nhiệt ở mặt là số giả định.')); ve();
}

function clorua(o) {
  const c = { wc: .4, pg: 'khong', day: 50, cs: .4, nam: 50 }, kq = h('div'), nx = h('p', { class: 'pd-doc', 'aria-live': 'polite' });
  const PG = { khong: ['Không phụ gia', 'khong', 0], tro: ['30% tro bay', 'tro', 30], xi50: ['50% xỉ lò cao', 'xi', 50], xi70: ['70% xỉ lò cao', 'xi', 70] }, bt = () => ({ wc: c.wc, loai: PG[c.pg][1], pt: PG[c.pg][2] });
  const hinh = noiVe(W => { const f = n => x => noiClorua(bt(), c.cs, x, n); return doThi(W, { x: [0, 120], y: [0, Math.max(.2, c.cs)], cao: 270, trai: 46, tenX: 'độ sâu từ mặt bê tông (mm)', tenY: 'chloride (% khối lượng bê tông)', ten: 'Nồng độ chloride theo độ sâu', vung: [{ p: [[c.day, 0], [c.day, 2], [c.day + 16, 2], [c.day + 16, 0]], mau: CHU, mo: .35 }],
    duong: [{ p: [[0, .05], [120, .05]], mau: DO, dut: true, day: 1.6 }, { f: f(10), mau: mau(1), dut: true, day: 1.5 }, { f: f(100), mau: mau(2), dut: true, day: 1.5 }, { f: f(c.nam), mau: mau(7), day: 2.6 }], diem: [{ x: c.day, y: f(c.nam)(c.day), mau: mau(7) }] }); });
  const ve = () => { hinh.ve(); const C = noiClorua(bt(), c.cs, c.day, c.nam), n = namToiNguong(bt(), c.cs, c.day);
    thay(kq, so(`Ở cốt thép sau ${tron(c.nam)} năm: ${tron(C, 3)}%`, n === Infinity ? 'Chạm ngưỡng 0,05%: sau hơn 500 năm' : `Chạm ngưỡng 0,05%: sau ${tron(n, n < 10 ? 1 : 0)} năm`));
    nx.textContent = n >= 100 ? 'Đạt mục tiêu 100 năm.' : 'Chưa đạt mục tiêu 100 năm.'; };
  const th = (k, ...a) => thanh(...a.slice(0, 6), v => { c[k] = v; ve(); }, a[6]);
  thay(o, dk(chon('Chất kết dính', Object.entries(PG).map(([k, v]) => [k, v[0]]), c.pg, v => { c.pg = v; ve(); }), th('wc', 'Tỉ lệ nước : chất kết dính', .3, .55, .01, c.wc, '', 2), th('day', 'Lớp bê tông bảo vệ', 20, 100, 5, c.day, ' mm', 0), th('cs', 'Chloride ở mặt bê tông', .1, .8, .05, c.cs, '%', 2), th('nam', 'Thời gian', 1, 120, 1, c.nam, ' năm', 0)),
    hinh, chuGiai([mau(7), 'thời gian đang chọn'], [mau(1), '10 năm'], [mau(2), '100 năm'], [DO, 'ngưỡng 0,05%'], [CHU, 'cốt thép']), kq, nx,
    luu('Định luật Fick thứ hai, hệ số khuếch tán theo mô hình Life-365 ở 28 °C. Bê tông không nứt; chưa tính thời gian gỉ lan ra.')); ve();
}

function cacbonat(o) {
  const c = { wc: .5, ppm: 420, day: 30, nam: 50 }, kq = h('div');
  const hinh = noiVe(W => { const k = kCacbonat(c.wc, c.ppm), m = Math.max(40, c.day + 10); return doThi(W, { x: [0, 120], y: [0, m], cao: 270, tenX: 'thời gian (năm)', tenY: 'chiều sâu carbonate hoá (mm)', ten: 'Chiều sâu carbonate hoá theo thời gian',
    vung: [{ p: [[0, c.day], [120, c.day], [120, Math.min(m, c.day + 4)], [0, Math.min(m, c.day + 4)]], mau: CHU, mo: .4 }], duong: [.4, .55].map((w, i) => ({ f: t => kCacbonat(w, c.ppm) * Math.sqrt(t), mau: mau(i ? 2 : 3), dut: true, day: 1.5 })).concat({ f: t => k * Math.sqrt(t), mau: mau(1), day: 2.6 }), diem: [{ x: c.nam, y: k * Math.sqrt(c.nam), mau: mau(1) }] }); });
  const ve = () => { hinh.ve(); const k = kCacbonat(c.wc, c.ppm), t = (c.day / k) ** 2; thay(kq, so(`k = ${tron(k, 2)} mm/√năm`, `Sau ${tron(c.nam)} năm: ${tron(k * Math.sqrt(c.nam), 1)} mm`, t > 1000 ? 'Chạm cốt thép: sau hơn 1000 năm' : `Chạm cốt thép: sau ${tron(t)} năm`)); };
  const th = (k, ...a) => thanh(...a.slice(0, 6), v => { c[k] = v; ve(); }, a[6]);
  thay(o, dk(th('wc', 'Tỉ lệ nước : xi măng', .35, .55, .01, c.wc, '', 2), th('ppm', 'CO₂ trong không khí', 300, 1500, 20, c.ppm, ' ppm', 0), th('day', 'Lớp bê tông bảo vệ', 10, 60, 5, c.day, ' mm', 0), th('nam', 'Thời gian', 1, 120, 1, c.nam, ' năm', 0)),
    hinh, chuGiai([mau(1), 'đang chọn'], [mau(3), 'nước : xi măng = 0,40'], [mau(2), 'nước : xi măng = 0,55'], [CHU, 'cốt thép']), kq,
    luu('k suy từ thí nghiệm gia tốc với 4% CO₂, 27 °C, độ ẩm 65%, xi măng PC40. Ngoài trời có mưa, k thật thường nhỏ hơn.')); ve();
}

function nhietLuong(o) {
  const c = { loai: 'thuong', t: 2 }, kq = h('div'), nx = h('p', { class: 'pd-doc', 'aria-live': 'polite' });
  const giaiDoan = t => t < 1 ? 'I. Trước cảm ứng: khoáng tan nhanh, toả nhiệt mạnh nhưng ngắn.' : t < 3 ? 'II. Cảm ứng: phản ứng gần như dừng, hồ còn dẻo để đổ.' : t < 9.5 ? 'III. Tăng tốc: C–S–H và Ca(OH)₂ mọc hàng loạt, hồ ninh kết.' : t < 48 ? 'IV. Giảm tốc: lớp sản phẩm dày lên, ion khuếch tán chậm dần.' : 'V. Chậm, ổn định: tốc độ do khuếch tán quyết định.';
  const hinh = noiVe(W => { const p = l => Array.from({ length: 300 }, (_, i) => { const t = .1 + i * 71.9 / 299; return [t, tocNhiet(l, t)]; }), v = p(c.loai).filter(x => x[0] >= .5 && x[0] <= c.t); return doThi(W, { x: [0, 72], y: [0, 5], cao: 270, trai: 34, tenX: 'thời gian (giờ)', tenY: 'tốc độ toả nhiệt (W/kg)', ten: 'Tốc độ toả nhiệt theo thời gian',
    vung: v.length > 1 ? [{ p: [[v[0][0], 0], ...v, [v.at(-1)[0], 0]], mau: mau(2), mo: .25 }] : [], duong: [c.loai !== 'thuong' && { p: p('thuong'), mau: CHU, dut: true, day: 1.5 }, { p: p(c.loai), mau: mau(1), day: 2.6 }].filter(Boolean), doc: [{ x: c.t }], diem: [{ x: c.t, y: Math.min(5, tocNhiet(c.loai, c.t)), mau: mau(1) }] }); });
  const ve = () => { hinh.ve(); thay(kq, so(`Tốc độ: ${tron(tocNhiet(c.loai, c.t), 1)} W/kg`, `Đã toả: ${tron(nhietTichLuy(c.loai, Math.max(.5, c.t)))} kJ/kg`)); nx.textContent = c.loai === 'thuong' ? giaiDoan(c.t) : c.loai === 'xi' ? 'Ít clinker nên đỉnh chính thấp; xỉ góp nhiệt muộn và kéo dài.' : 'Thiếu thạch cao: đỉnh của C3A đến trước đỉnh của C3S, hồ cứng quá sớm.'; };
  thay(o, doi('Loại xi măng', [['thuong', 'Portland'], ['xi', '70% xỉ'], ['thieu', 'Thiếu thạch cao']], c.loai, v => { c.loai = v; ve(); }), dk(thanh('Thời điểm', .5, 72, .5, c.t, ' giờ', v => { c.t = v; ve(); }, 1)),
    hinh, kq, nx, luu('Đường minh hoạ dựng từ các đỉnh cộng lại. Đỉnh chính và tổng nhiệt lấy cỡ theo số liệu đo ở 20 °C của xi măng Portland và xi măng 70% xỉ. Nhiệt đã toả tính từ giờ thứ 0,5.')); ve();
}

const boc = f => o => { o.classList.add('pho-do'); f(o); o.querySelectorAll('label input').forEach(i => i.setAttribute('aria-label', i.closest('label').textContent.split(':').slice(0, -1).join(':'))); };
export const CO = Object.fromEntries(Object.entries({ 'vlvc-xm-co2': co2, 'vlvc-xm-sncr': moSncr, 'vlvc-xm-khoi': khoi, 'vlvc-xm-clorua': clorua, 'vlvc-xm-cacbonat': cacbonat, 'vlvc-xm-nhiet-luong': nhietLuong }).map(([k, f]) => [k, boc(f)]));
