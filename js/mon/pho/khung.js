// Khung chung của các mô phỏng Phổ vô cơ: số, thanh kéo, ô chọn, nút đổi, đồ thị SVG.
import { h } from '../../dom.js';
const NS = 'http://www.w3.org/2000/svg';
export const s = (the, tt = {}, ...con) => { const e = document.createElementNS(NS, the); for (const [k, v] of Object.entries(tt)) if (v !== null && v !== undefined) e.setAttribute(k, v); e.append(...con.flat().filter(x => x !== null && x !== undefined && x !== false)); return e; };
export const tron = (x, n = 0) => { if (!Number.isFinite(x)) return '–'; const [a, b] = Math.abs(x).toFixed(n).split('.'); return (x < 0 && +x.toFixed(n) ? '−' : '') + (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, ' ') : a) + (b ? ',' + b : ''); };
const MU = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const khoaHoc = (x, n = 2) => { if (x === 0) return '0'; const a = Math.abs(x); if (a >= .01 && a < 1e4) return tron(x, a >= 100 ? 0 : a >= 1 ? 2 : 3); const [m, e] = x.toExponential(n).split('e'); return m.replace('.', ',').replace('-', '−') + ' × 10' + (e[0] === '-' ? '⁻' : '') + [...e.slice(1)].map(c => MU[c]).join(''); };
export const thanh = (nhan, min, max, buoc, v, dv, dat, n = 0) => { const viet = x => typeof n === 'function' ? n(x) : tron(x, n) + dv, o = h('output', {}, viet(v)), i = h('input', { type: 'range', 'aria-label': nhan.textContent ?? nhan, min, max, step: buoc, value: v, oninput: e => { o.textContent = viet(+e.target.value); dat(+e.target.value); } }); const l = h('label', {}, h('span', {}, nhan, ': ', o), i); l.dat = x => { i.value = x; o.textContent = viet(x); }; return l; };
export const chon = (nhan, ds, v, dat) => h('label', {}, h('span', {}, nhan), h('select', { onchange: e => dat(e.target.value) }, ds.map(d => { const [a, t] = Array.isArray(d) ? d : [d, d]; return h('option', { value: a, selected: a === v }, t); })));
export const doi = (ten, cac, v, dat) => { const n = cac.map(([a, t]) => h('button', { type: 'button', 'aria-pressed': String(a === v), onclick: () => { n.forEach((b, i) => b.setAttribute('aria-pressed', cac[i][0] === a)); dat(a); } }, t)); return h('div', { class: 'pd-nhom', role: 'group', 'aria-label': ten }, n); };
export const thay = (o, ...c) => o.replaceChildren(...c.flat().filter(x => x !== null && x !== undefined && x !== false));
export const nut = (t, f, lop = '') => h('button', { type: 'button', class: 'mp-nut ' + lop, onclick: f }, t);
export const dk = (...c) => h('div', { class: 'mp-dk' }, c);
export const luu = t => h('p', { class: 'pd-luu' }, t);
export const bang = (dau, hang) => h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, dau.map(x => h('th', {}, x)))), h('tbody', {}, hang.map(r => h('tr', {}, r.map(x => h('td', {}, x)))))));
export const mau = i => `var(--pd${i})`;
export function vach(a, b, n) { const d = Math.abs(b - a) / n, m = 10 ** Math.floor(Math.log10(d)), k = [1, 2, 2.5, 5, 10].find(x => x * m >= d * .999) * m, ra = []; for (let x = Math.ceil(Math.min(a, b) / k - 1e-9) * k; x <= Math.max(a, b) + k * 1e-6; x += k) ra.push(Math.abs(x) < k * 1e-9 ? 0 : x); return { ra, le: Math.max(0, -Math.floor(Math.log10(k) + 1e-9) + (Math.abs(k / m - 2.5) < .01 ? 1 : 0)) }; }
export const DAI = [[380, '#7a3fc0'], [450, '#3f6fd8'], [490, '#3a9e5c'], [560, '#efd24a'], [590, '#e88c2e'], [630, '#d0323f'], [750, null]];
// Nơi vẽ: gọi ve(W) lại mỗi khi bề rộng đổi
export function noiVe(ve) { const o = h('div', { class: 'pd-khung' }); let cu = 0; o.ve = () => { const W = Math.max(270, o.clientWidth || 600), g = ve(W); if (g) o.replaceChildren(g); }; new ResizeObserver(() => { const w = o.clientWidth; if (w && Math.abs(w - cu) > 2) { cu = w; o.ve(); } }).observe(o); return o; }
// Đồ thị: {cao, x:[a,b], y:[a,b], tenX, tenY, duong:[{p|f, mau, dut, day, mo}], diem:[{x,y,mau,nhan}], doc:[{x,nhan,mau}], vung:[{p,mau}], dai, anY, them(X,Y,g)}
export function doThi(W, c) {
  const H = c.cao || 260, tr = c.anY ? 16 : c.trai || 50, ph = c.phai || 14, t = c.tren || 24, d = 42, g = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': c.ten || `Đồ thị ${c.tenY || ''} theo ${c.tenX || ''}` }), id = 'dt' + Math.random().toString(36).slice(2, 8);
  const X = x => tr + (x - c.x[0]) / (c.x[1] - c.x[0]) * (W - tr - ph), Y = y => H - d - (y - c.y[0]) / (c.y[1] - c.y[0]) * (H - d - t);
  g.append(s('defs', {}, s('clipPath', { id }, s('rect', { x: tr, y: t - 2, width: W - tr - ph, height: H - d - t + 4 }))));
  if (!c.anY) { const v = vach(c.y[0], c.y[1], H < 200 ? 3 : 5); v.ra.forEach(y => g.append(s('line', { x1: tr, x2: W - ph, y1: Y(y), y2: Y(y), class: 'pd-luoi' }), s('text', { x: tr - 6, y: Y(y) + 4, 'text-anchor': 'end', class: 'pd-so' }, c.soY ? c.soY(y) : tron(y, v.le)))); }
  const vx = vach(c.x[0], c.x[1], W < 460 ? 4 : 7); g.append(s('line', { x1: tr, x2: W - ph, y1: H - d, y2: H - d, class: 'pd-truc' }));
  if (c.dai) DAI.slice(0, -1).forEach(([l, m], k) => { const q = z => X(c.dai === 'cm' ? 1e7 / z : z); let a = q(l), b = q(DAI[k + 1][0]); [a, b] = [Math.max(tr, Math.min(a, b)), Math.min(W - ph, Math.max(a, b))]; if (b > a) g.append(s('rect', { x: a, y: H - d + 1, width: b - a, height: 6, style: `fill:${m};stroke:none` })); });
  vx.ra.forEach(x => g.append(s('line', { x1: X(x), x2: X(x), y1: H - d, y2: H - d + (c.dai ? 9 : 5), class: 'pd-truc' }), s('text', { x: Math.max(4 + String(tron(x, vx.le)).length * 3.6, Math.min(X(x), W - 4 - String(tron(x, vx.le)).length * 3.6)), y: H - d + 21, 'text-anchor': 'middle', class: 'pd-so' }, c.soX ? c.soX(x) : tron(x, vx.le))));
  g.append(s('text', { x: (tr + W - ph) / 2, y: H - 4, 'text-anchor': 'middle', class: 'pd-so' }, c.tenX || ''), s('text', { x: c.anY ? tr : 4, y: 14, class: 'pd-so' }, c.tenY || ''));
  const o = s('g', { 'clip-path': `url(#${id})` }); g.append(o);
  for (const v of c.vung || []) o.append(s('path', { d: 'M' + v.p.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L') + 'Z', style: `fill:${v.mau};fill-opacity:${v.mo ?? .25};stroke:none` }));
  for (const q of c.duong || []) { let p = q.p; if (!p) { p = []; const n = Math.round(W * 1.5); for (let i = 0; i <= n; i++) { const x = c.x[0] + (c.x[1] - c.x[0]) * i / n; p.push([x, q.f(x)]); } } const k = Y(c.y[0]) + 300; o.append(s('path', { d: 'M' + p.map(z => X(z[0]).toFixed(1) + ' ' + Math.max(-300, Math.min(k, Y(z[1]))).toFixed(1)).join('L'), style: `fill:none;stroke:${q.mau};stroke-width:${q.day || 2};stroke-linejoin:round;${q.dut ? 'stroke-dasharray:6 4;' : ''}${q.mo ? `opacity:${q.mo}` : ''}` })); }
  for (const v of c.doc || []) { g.append(s('line', { x1: X(v.x), x2: X(v.x), y1: t, y2: H - d, style: `stroke:${v.mau || 'var(--muc)'};stroke-width:1.2;stroke-dasharray:4 3` })); if (v.nhan) { const r = v.nhan.length * 3.4; g.append(s('text', { x: Math.max((c.anY ? tr : 4) + (c.tenY || '').length * 6.6 + 8 + r, Math.min(W - 4 - r, X(v.x))), y: t - 6, 'text-anchor': 'middle', class: 'pd-nhan' }, v.nhan)); } }
  for (const q of c.diem || []) { g.append(s('circle', { cx: X(q.x), cy: Y(q.y), r: q.r || 5, style: `fill:${q.mau};stroke:var(--mat);stroke-width:2` })); if (q.nhan) g.append(s('text', { x: X(q.x) + (q.dx ?? 0), y: Y(q.y) + (q.dy ?? -10), 'text-anchor': q.neo || 'middle', class: 'pd-nhan' }, q.nhan)); }
  c.them?.(X, Y, g); return g;
}
