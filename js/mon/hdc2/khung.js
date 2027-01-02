// Khung chung của mô phỏng HĐC2: dùng lại khung của môn Phổ, thêm ô kiểm tra kết quả và vài hình nhỏ.
import { h } from '../../dom.js';
export { h };
export * from '../pho/khung.js';
import { s, tron, nut } from '../pho/khung.js';
export const docSo = t => { const x = parseFloat(String(t).trim().replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.')); return Number.isFinite(x) ? x : null; };
// Ô nhập kết quả tự tính. dung() trả về giá trị đúng, saiSo là sai số tương đối cho phép, loi(x) trả câu nói khi đúng.
export function kiemTra(nhan, dung, saiSo, loi, goiY) {
  const i = h('input', { type: 'text', inputmode: 'text', autocomplete: 'off' }), ra = h('p', { 'aria-live': 'polite' });
  const cham = () => { const x = docSo(i.value), d = dung(); ra.textContent = x === null ? 'Nhập một số.' : d === null ? 'Hãy đo trước đã.' : Math.abs(x - d) <= Math.abs(d) * saiSo ? 'Đúng. ' + loi(x) : Math.abs(x + d) <= Math.abs(d) * saiSo ? 'Độ lớn đúng, nhưng sai dấu.' : 'Chưa đúng. ' + (typeof goiY === 'function' ? goiY() : goiY); };
  i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cham(); } });
  const o = h('div', { class: 'mp-kt' }, h('label', {}, h('span', {}, nhan), i), nut('Kiểm tra', cham), ra); o.xoa = () => { i.value = ''; ra.textContent = ''; }; return o;
}
export const nhieu = r => 1 + r * (Math.random() * 2 - 1);
export const giaDinh = 'giả định';
export const svg = (w, H, ten, ...c) => s('svg', { viewBox: `0 0 ${w} ${H}`, width: w, height: H, role: 'img', 'aria-label': ten }, ...c);
export const chu = (x, y, t, a = 'start', lop = 'pd-nhan') => s('text', { x, y, 'text-anchor': a, class: lop }, t);
export const hop = (x, y, w, H, st, rx = 0) => s('rect', { x, y, width: Math.max(0, w), height: Math.max(0, H), rx, style: st });
export const duong = (x1, y1, x2, y2, st) => s('line', { x1, y1, x2, y2, style: st });
export const NET = 'fill:none;stroke:var(--muc);stroke-width:1.5;stroke-linejoin:round';
export function muiTen(x1, y1, x2, y2, mau, day = 2) { const g = Math.atan2(y2 - y1, x2 - x1), k = 8, p = a => `${x2 - k * Math.cos(g + a)} ${y2 - k * Math.sin(g + a)}`; return s('g', {}, duong(x1, y1, x2 - 5 * Math.cos(g), y2 - 5 * Math.sin(g), `stroke:${mau};stroke-width:${day}`), s('path', { d: `M${x2} ${y2}L${p(.45)}L${p(-.45)}Z`, style: `fill:${mau};stroke:none` })); }
export const so = (...c) => h('div', { class: 'mp-so', role: 'status' }, c.filter(Boolean).map(x => h('span', {}, x)));
export const giamDong = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// Chạy ve(p), p từ 0 đến 1, trong ms mili giây
export function chay(o, ms, ve, xong) { if (giamDong()) { ve(1); xong?.(); return () => {}; } let t0 = 0, dung = false; const b = t => { if (dung || !o.isConnected) return; t0 ||= t; const p = Math.min(1, (t - t0) / ms); ve(p); p < 1 ? requestAnimationFrame(b) : xong?.(); }; requestAnimationFrame(b); return () => { dung = true; }; }
// Giản đồ các mức năng lượng: muc [{H, ten, cot}], ten hiện cạnh mức; mui [{tu, den, nhan, mau}]
export function mucNL(W, c) {
  const H = c.cao || 300, hs = c.muc.map(m => m.H), a = Math.min(...hs), b = Math.max(...hs), Y = v => 26 + (b - v) / (b - a || 1) * (H - 56), cot = Math.max(...c.muc.map(m => m.cot)) + 1, X = k => 14 + (W - 28) * k / cot, r = (W - 28) / cot;
  const g = svg(W, H, c.ten); c.muc.forEach(m => { g.append(duong(X(m.cot) + 2, Y(m.H), X(m.cot + (m.rong || 1)) - 2, Y(m.H), 'stroke:var(--muc);stroke-width:2.5'), chu(X(m.cot + (m.rong || 1) / 2), Y(m.H) + (m.duoi ? 17 : -7), m.ten, 'middle')); });
  c.mui.forEach(q => { const x = X(q.x), y1 = Y(c.muc[q.tu].H), y2 = Y(c.muc[q.den].H); g.append(muiTen(x, y1 + (y2 > y1 ? 2 : -2), x, y2 + (y2 > y1 ? -2 : 2), q.mau, 2.5), chu(x + (q.trai ? -7 : 7), (y1 + y2) / 2 + 4 + (q.dy || 0), q.nhan, q.trai ? 'end' : 'start')); }); return g;
}
