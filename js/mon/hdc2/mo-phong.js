// Hình tương tác trong bài đọc. ganMoPhong(goc) dựng vào các ô <div data-mo-phong="…">.
import { h } from '../../dom.js';
const R = 8.314462618, so = (x, n = 0) => x.toFixed(n).replace('-', '−').replace('.', ',');
const mau = ten => getComputedStyle(document.documentElement).getPropertyValue(ten).trim();
const keo = (ten, min, max, step, value, viet, doi) => { const o = h('output', {}, viet(value)), i = h('input', { type: 'range', 'aria-label': ten.textContent ?? ten, min, max, step, value, oninput: () => { o.textContent = viet(+i.value); doi(); } }); return { e: h('label', {}, h('span', {}, ten, ' ', o), i), get v() { return +i.value; } }; };
const chon = (ten, ds, doi) => { const s = h('select', { onchange: doi }, ds.map((d, i) => h('option', { value: i }, d.ten))); return { e: h('label', {}, ten, s), get v() { return ds[s.value]; } }; };

function toan(cv, cao) { // canvas nét trên màn hình mật độ cao; trả về hàm vẽ
  const c = cv.getContext('2d'); return () => { const w = Math.round(cv.clientWidth) || 340, d = devicePixelRatio || 1, H = Math.round(w * cao); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(H * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, H); return { c, w, H }; };
}
function veTruc({ c, w, H }, { x, y, tx, ty, lx, ly }) {
  const x0 = 40, y0 = 22, W = w - x0 - 20, C = H - y0 - 38, X = v => x0 + (v - x[0]) / (x[1] - x[0]) * W, Y = v => y0 + C - (v - y[0]) / (y[1] - y[0]) * C;
  c.font = '12px "Be Vietnam Pro",system-ui,sans-serif'; c.lineWidth = 1; c.fillStyle = mau('--mo');
  for (const v of ty) { c.strokeStyle = mau('--luoi'); c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(x0 + W, Y(v)); c.stroke(); c.textAlign = 'right'; c.fillText(String(v).replace('.', ','), x0 - 5, Y(v) + 4); }
  c.textAlign = 'center'; for (const v of tx) c.fillText(v, X(v), y0 + C + 16);
  c.fillStyle = mau('--muc'); c.textAlign = 'right'; c.fillText(lx, x0 + W, y0 + C + 32); c.textAlign = 'left'; c.fillText(ly, x0 + 4, 13);
  const duong = (p, m, dut) => { c.save(); c.beginPath(); c.rect(x0, y0, W, C); c.clip(); c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); c.strokeStyle = mau(m); c.lineWidth = 2; c.setLineDash(dut ? [6, 4] : []); c.stroke(); c.restore(); };
  return { X, Y, duong };
}
const theoCo = (cv, ve) => new ResizeObserver(() => cv.isConnected && ve()).observe(cv);

// ---- 1. Hộp khí hai chiều: đếm va chạm để đo áp suất
function hopKhi(o) {
  const cv = h('canvas', { role: 'img', 'aria-label': 'Mô phỏng phân tử khí trong bình có pít-tông' }), khung = toan(cv, .62);
  const ds = Array.from({ length: 200 }, () => ({ x: Math.random(), y: Math.random() * .6, a: gauss(), b: gauss() }));
  function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
  let chay = !matchMedia('(prefers-reduced-motion:reduce)').matches, truoc = 0, xung = 0, tg = 0, hien = true;
  const lai = () => { xung = 0; tg = 0; for (const p of ds) if (p.x > V.v / 100) p.x = Math.random() * V.v / 100; ve(); viet(); };
  const T = keo('Nhiệt độ', 100, 900, 50, 300, v => v + ' K', lai), V = keo('Thể tích', 40, 100, 5, 100, v => v + '%', lai), N = keo('Số phân tử', 40, 200, 20, 100, v => String(v), lai);
  const sDo = h('span'), sLt = h('span'), nut = h('button', { type: 'button', class: 'nut phu be', onclick: () => { chay = !chay; nut.textContent = chay ? 'Dừng' : 'Chạy'; if (chay) { truoc = 0; requestAnimationFrame(buoc); } } }, chay ? 'Dừng' : 'Chạy');
  const he = t => { let s = 0; for (let i = 0; i < N.v; i++) s += ds[i][t] ** 2; return Math.sqrt(N.v / s); };
  const viet = () => { sDo.textContent = 'Áp suất đếm từ va chạm: ' + (tg > 1 ? so(xung / tg / PC, 2) : 'đang đếm…'); sLt.textContent = 'Theo NkT/V: ' + so(N.v / 100 * T.v / 300 / (V.v / 100), 2); };
  const U = .28, PC = 100 * U * U / .6; // bình rộng 1, cao 0,6; áp suất chia cho mốc 100 hạt, 300 K, 100%
  function buoc(t) {
    if (!cv.isConnected) return; if (!chay) return; requestAnimationFrame(buoc); if (!hien) { truoc = 0; return; }
    const dt = truoc ? Math.min(.04, (t - truoc) / 1000) : 0; truoc = t; const u = U * Math.sqrt(T.v / 300), k = he('a') * u, q = he('b') * u, L = V.v / 100, chuVi = 2 * (L + .6);
    for (let i = 0; i < N.v; i++) { const p = ds[i]; p.x += p.a * k * dt; p.y += p.b * q * dt;
      if (p.x < 0) { p.x = Math.min(-p.x, L); p.a = Math.abs(p.a); xung += 2 * p.a * k / chuVi; } if (p.x > L) { p.x = Math.max(0, Math.min(L, 2 * L - p.x)); p.a = -Math.abs(p.a); xung -= 2 * p.a * k / chuVi; }
      if (p.y < 0) { p.y = -p.y; p.b = Math.abs(p.b); xung += 2 * p.b * q / chuVi; } if (p.y > .6) { p.y = 1.2 - p.y; p.b = -Math.abs(p.b); xung -= 2 * p.b * q / chuVi; } }
    tg += dt; if (tg > 12) { xung /= 2; tg /= 2; } ve(); viet();
  }
  function ve() { const { c, w } = khung(), S = w - 16, L = V.v / 100; c.save(); c.translate(8, 8); c.fillStyle = mau('--luoi'); c.fillRect(L * S, 0, S - L * S, .6 * S); c.fillStyle = mau('--mo'); if (L < 1) c.fillRect(L * S, 0, 5, .6 * S);
    c.strokeStyle = mau('--mo'); c.lineWidth = 1.5; c.strokeRect(0, 0, S, .6 * S); c.fillStyle = mau('--d1'); for (let i = 0; i < N.v; i++) { c.beginPath(); c.arc(Math.max(3, Math.min(L * S - 3, ds[i].x * S)), Math.max(3, Math.min(.6 * S - 3, ds[i].y * S)), 3, 0, 7); c.fill(); } c.restore(); }
  o.append(cv, h('div', { class: 'mp-dk' }, T.e, V.e, N.e), h('div', { class: 'mp-so' }, sDo, sLt), nut);
  new IntersectionObserver(e => { hien = e[0].isIntersecting; }).observe(cv); theoCo(cv, ve); viet(); if (chay) requestAnimationFrame(buoc);
}

// ---- 2. Phân bố Maxwell
const KHI = [['N₂', 28.01], ['H₂', 2.016], ['He', 4.003], ['O₂', 32], ['CO₂', 44.01], ['Cl₂', 70.9]].map(([ten, M]) => ({ ten: `${ten} (${so(M, 2)} g/mol)`, k: ten, M: M / 1000 }));
export const Fv = (v, M, T) => { const a = M / (2 * R * T); return 4 * Math.PI * v * v * Math.pow(a / Math.PI, 1.5) * Math.exp(-a * v * v); };
export const phanNhanh = (v0, M, T) => { let s = 0; const tren = Math.max(v0, 0) + 8 * Math.sqrt(2 * R * T / M), n = 1000, d = (tren - v0) / n; for (let i = 0; i < n; i++) s += Fv(v0 + (i + .5) * d, M, T) * d; return Math.min(1, s); };
function maxwell(o) {
  const cv = h('canvas', { role: 'img', 'aria-label': 'Đồ thị phân bố tốc độ Maxwell theo khí và nhiệt độ đã chọn' }), khung = toan(cv, .62), sr = h('div', { class: 'mp-so', role: 'status' });
  const K = chon('Khí', KHI, () => ve()), T = keo('Nhiệt độ', 100, 1500, 50, 600, v => v + ' K', () => ve());
  function ve() { const { M, k } = K.v, t = T.v, g = khung(), a = veTruc(g, { x: [0, 3000], y: [0, 2.5], tx: [0, 1000, 2000, 3000], ty: [0, 1, 2], lx: 'tốc độ v (m/s)', ly: 'F(v) (10⁻³ s/m)' }), c = g.c;
    const p = Array.from({ length: 301 }, (_, i) => [i * 10, 1000 * Fv(i * 10, M, t)]);
    c.save(); c.globalAlpha = .22; c.fillStyle = mau('--d2'); c.beginPath(); c.moveTo(a.X(1000), a.Y(0)); p.filter(q => q[0] >= 1000).forEach(([x, y]) => c.lineTo(a.X(x), a.Y(Math.min(y, 2.5)))); c.lineTo(a.X(3000), a.Y(0)); c.fill(); c.restore();
    a.duong(p.map(([v]) => [v, 1000 * Fv(v, .02801, 300)]), '--mo', true); a.duong(p, '--d1');
    const u = Math.sqrt(R * t / M), f = phanNhanh(1000, M, t);
    sr.replaceChildren(...[`${k}, ${t} K`, `Tốc độ xác suất lớn nhất: ${so(u * Math.SQRT2)} m/s`, `Trung bình: ${so(u * Math.sqrt(8 / Math.PI))} m/s`, `Căn quân phương: ${so(u * Math.sqrt(3))} m/s`, `Nhanh hơn 1000 m/s (phần tô màu): ${f < 1e-4 ? 'dưới 0,01' : so(f * 100, f < .01 ? 2 : 1)}%`].map(x => h('span', {}, x))); }
  o.append(cv, h('div', { class: 'mp-dk' }, K.e, T.e), sr); theoCo(cv, ve); ve();
}

// ---- 3. Hệ số nén theo van der Waals (a: L²·bar/mol², b: L/mol)
const VDW = [['N₂', 1.370, .0387], ['H₂', .2476, .0266], ['O₂', 1.382, .0319], ['CO₂', 3.658, .0429], ['SO₂', 6.865, .0568]].map(([ten, a, b]) => ({ ten, a, b }));
export function duongZ({ a, b }, T) { const RT = .08314462618 * T, ra = [[0, 1]]; for (let v = 60; v > b * 1.05; v *= .985) { const p = RT / (v - b) - a / v / v; ra.push([p, p * v / RT]); if (p > 420) break; } return ra; }
function heSoNen(o) {
  const cv = h('canvas', { role: 'img', 'aria-label': 'Đồ thị hệ số nén Z theo áp suất, tính bằng phương trình van der Waals' }), khung = toan(cv, .66), sr = h('div', { class: 'mp-so', role: 'status' });
  const K = chon('Khí', VDW, () => ve()), T = keo('Nhiệt độ', 150, 900, 10, 300, v => v + ' K', () => ve());
  function ve() { const k = K.v, t = T.v, Tc = 8 * k.a / (27 * .08314462618 * k.b), g = khung(), a = veTruc(g, { x: [0, 400], y: [0, 2], tx: [0, 100, 200, 300, 400], ty: [0, .5, 1, 1.5, 2], lx: 'áp suất (bar)', ly: 'Z' });
    a.duong([[0, 1], [400, 1]], '--mo', true);
    if (t < Tc * 1.02) { sr.replaceChildren(h('span', {}, `Ở ${t} K, ${k.ten} ở dưới hoặc sát nhiệt độ tới hạn (${so(Tc)} K theo van der Waals), nén đủ mạnh sẽ hóa lỏng nên không vẽ. Tăng nhiệt độ để xem.`)); return; }
    a.duong(duongZ(k, t), '--d1'); const at = k.a / (.08314462618 * t);
    sr.replaceChildren(h('span', {}, `Lực hút a/(RT) = ${so(at, 4)} L/mol`), h('span', {}, `Kích thước b = ${so(k.b, 4)} L/mol`), h('span', {}, at > k.b ? 'Lực hút thắng: Z bắt đầu bằng cách đi xuống.' : 'Kích thước thắng: Z đi lên ngay từ đầu.')); }
  o.append(cv, h('div', { class: 'mp-dk' }, K.e, T.e), sr); theoCo(cv, ve); ve();
}
const CO = { 'hop-khi': hopKhi, maxwell, 'he-so-nen': heSoNen };
// Mô phỏng thêm tháng 1/2027: tên "<nhóm>-<tên>", mỗi nhóm một file, chỉ tải khi bài có dùng.
export const NHOM = { khi: () => import('./mp-khi.js'), nhiet: () => import('./mp-nhiet.js'), ent: () => import('./mp-entropy.js'), dh: () => import('./mp-dong-hoc.js') };
async function ganMoi(o) { const [nhom] = o.dataset.moPhong.split('-'), ten = o.dataset.moPhong.slice(nhom.length + 1), d = h('div', { class: 'pho-do' }); o.replaceChildren(d); try { await (await NHOM[nhom]()).MP[ten](d); } catch (e) { console.error(e); d.textContent = 'Chưa dựng được mô phỏng.'; } }
export const ganMoPhong = goc => goc.querySelectorAll('[data-mo-phong]').forEach(o => (CO[o.dataset.moPhong] || ganMoi)(o));
