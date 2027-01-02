// Công cụ tương tác của Vật liệu vô cơ, đặt ngay trong bài: [[mo-phong: vlvc-he-so | …]], [[mo-phong: vlvc-tam-giac | …]].
import { h, tho } from '../../dom.js';
import { docSo } from '../../cham.js';
import { heSo, bogue, chuan, chiaPha, KHOANG, P_NGUONG } from './tinh.js';

const so = (x, n) => Number.isFinite(x) ? x.toFixed(n).replace('-', '−').replace('.', ',') : '–';
const oSo = (ten, v, doi) => { const i = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: String(v).replace('.', ','), oninput: doi }); return { e: h('label', {}, h('span', {}, tho(ten)), i), get v() { return docSo(i.value); }, dat(x) { i.value = String(x).replace('.', ','); } }; };

// ---------- Máy tính hệ số và thành phần khoáng ----------
const O_NHAP = [['C', 'CaO tổng', 66.2], ['Ctd', 'CaO tự do', 0.9], ['S', 'SiO<sub>2</sub>', 22.4], ['A', 'Al<sub>2</sub>O<sub>3</sub>', 5.2], ['F', 'Fe<sub>2</sub>O<sub>3</sub>', 3.0], ['Sb', 'SO<sub>3</sub>', 0.4], ['M', 'MgO', 1.5], ['K', 'K<sub>2</sub>O', 0], ['N', 'Na<sub>2</sub>O', 0]];
function mayHeSo(cho) {
  const ra = h('div', { 'aria-live': 'polite' }), o = Object.fromEntries(O_NHAP.map(([k, ten, v]) => [k, oSo(`${ten} (%)`, v, () => ve())]));
  const dong = (ten, gt, ghi) => h('tr', {}, h('th', { scope: 'row' }, tho(ten)), h('td', {}, gt), h('td', {}, ghi || ''));
  function ve() {
    const d = Object.fromEntries(Object.entries(o).map(([k, x]) => [k, x.v]));
    if (Object.values(d).some(x => x === null || x < 0) || !(d.S > 0) || !(d.F > 0)) { ra.replaceChildren(h('p', { class: 'loi' }, 'Nhập đủ các ô bằng số không âm; SiO₂ và Fe₂O₃ phải lớn hơn 0.')); return; }
    const k = heSo(d), b = bogue(d), canh = [];
    if (b.C3S < 0) canh.push('C3S tính ra âm: clinker không có C3S, thiếu vôi.');
    if (b.C2S < 0) canh.push('C2S tính ra âm: clinker dư vôi, sẽ còn CaO tự do.');
    if (b.tong > 100) canh.push('Tổng bốn khoáng vượt 100%: xem lại số liệu.');
    ra.replaceChildren(
      h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Hệ số'), h('th', {}, 'Giá trị'), h('th', {}, 'Khoảng thường gặp'))), h('tbody', {},
        dong('KH', so(k.KH, 3), '0,85–0,95'), dong('LSF', so(k.LSF, 3)), dong('Môđun silica n', so(k.n, 2), '2–3'), dong('Môđun alumina p', so(k.p, 2), '1–3'), dong('Pha lỏng ở 1450 °C', so(k.L1450, 1) + '%')))),
      h('p', {}, b.thapA ? `p = ${so(k.p, 2)} < 0,64: không có C3A, dùng công thức mục 4.3.` : `p = ${so(k.p, 2)} ≥ 0,64: dùng công thức mục 4.2.`),
      h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Khoáng (Bogue)'), h('th', {}, '% khối lượng'), h('th', {}, 'Điển hình'))), h('tbody', {},
        dong('C3S', so(b.C3S, 1), '45–65'), dong('C2S', so(b.C2S, 1), '15–30'), dong('C3A', so(b.C3A, 1), '5–12'), dong(b.thapA ? 'ss(C4AF + C2F)' : 'C4AF', so(b.ferrite, 1), b.thapA ? '' : '5–12'),
        dong('Tổng', so(b.tong, 1), '93–97'), dong('Nhiệt thuỷ hoá ước tính', so(b.nhiet, 1) + ' cal/g')))),
      ...(canh.length ? [h('div', { class: 'bao hong' }, canh.map(x => h('p', {}, x)))] : []));
  }
  cho.replaceChildren(h('div', { class: 'o' }, Object.values(o).map(x => x.e)), ra); ve();
}

// ---------- Giản đồ tam giác ----------
const W = 360, CANH = 300, X0 = 30, Y0 = 290, R3 = Math.sqrt(3) / 2;
const P = ({ C, S, A }) => { const t = C + S + A, c = C / t, a = A / t; return [X0 + CANH * (a + c / 2), Y0 - CANH * R3 * c]; }; // đỉnh trên CaO, trái SiO2, phải Al2O3
const noi = (...p) => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
function mayTamGiac(cho) {
  const hinh = h('div', { class: 'cuon' }), ra = h('div', { 'aria-live': 'polite' });
  const o = { C: oSo('CaO (%)', 70.7, () => ve()), S: oSo('SiO<sub>2</sub> (%)', 23.5, () => ve()), A: oSo('Al<sub>2</sub>O<sub>3</sub> (%)', 5.8, () => ve()) };
  const mau = n => `var(--m${n})`;
  function ve() {
    const v = { C: o.C.v, S: o.S.v, A: o.A.v }, d = Object.values(v).every(x => x !== null && x >= 0) ? chuan(v) : null;
    const luoi = [20, 40, 60, 80].flatMap(g => [noi(P({ C: g, S: 100 - g, A: 0 }), P({ C: g, S: 0, A: 100 - g })), noi(P({ S: g, C: 100 - g, A: 0 }), P({ S: g, C: 0, A: 100 - g })), noi(P({ A: g, C: 100 - g, S: 0 }), P({ A: g, C: 0, S: 100 - g }))]);
    const k = Object.values(KHOANG).map(P);
    let diem = '';
    if (d) {
      const nua = (x, y, z) => noi(P({ [x]: d[x], [y]: 100 - d[x], [z]: 0 }), P({ [x]: d[x], [y]: 0, [z]: 100 - d[x] }));
      diem = `<path d="${nua('C', 'S', 'A')}" style="stroke:${mau(1)};stroke-width:2;fill:none"/><path d="${nua('S', 'C', 'A')}" style="stroke:${mau(2)};stroke-width:2;fill:none"/><path d="${nua('A', 'C', 'S')}" style="stroke:${mau(3)};stroke-width:2;fill:none"/>
        <circle cx="${P(d)[0].toFixed(1)}" cy="${P(d)[1].toFixed(1)}" r="5" style="fill:var(--muc)"/>`;
    }
    hinh.replaceChildren(tho(`<svg viewBox="0 0 ${W} 318" role="img" aria-label="Giản đồ tam giác CaO, SiO2, Al2O3 với điểm thành phần đang nhập" style="max-width:520px">
      ${luoi.map(p => `<path d="${p}" style="stroke:var(--vien);stroke-width:1;fill:none"/>`).join('')}
      <path d="${noi(P({ C: 1, S: 0, A: 0 }), P({ C: 0, S: 1, A: 0 }), P({ C: 0, S: 0, A: 1 }))}Z" style="stroke:var(--muc);stroke-width:1.5;fill:none"/>
      <path d="${noi(...k)}Z" style="fill:var(--m1);fill-opacity:.18;stroke:var(--m1);stroke-width:1.5"/>
      ${k.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" style="fill:var(--m1)"/><text x="${(p[0] + [-34, -34, 8][i]).toFixed(1)}" y="${(p[1] + [0, 12, 4][i]).toFixed(1)}" font-size="11">${['C3S', 'C2S', 'C3A'][i]}</text>`).join('')}
      ${diem}
      <text x="${X0 + CANH / 2}" y="22" text-anchor="middle" font-weight="600">100% CaO</text><text x="4" y="310" font-weight="600">100% SiO₂</text><text x="${W - 4}" y="310" text-anchor="end" font-weight="600">100% Al₂O₃</text></svg>`));
    if (!d) { ra.replaceChildren(h('p', { class: 'loi' }, 'Nhập ba số không âm, ít nhất một số lớn hơn 0.')); return; }
    const f = chiaPha(d), tong = v.C + v.S + v.A;
    ra.replaceChildren(
      h('p', {}, Math.abs(tong - 100) > 0.05 ? `Ba oxide có tổng ${so(tong, 1)}%, đã tính lại về 100%: ` : 'Điểm đang vẽ: ', h('b', { style: `color:${mau(1)}` }, `${so(d.C, 1)}% CaO`), ', ', h('b', { style: `color:${mau(2)}` }, `${so(d.S, 1)}% SiO₂`), ', ', h('b', { style: `color:${mau(3)}` }, `${so(d.A, 1)}% Al₂O₃`), '. Mỗi đường màu song song với cạnh đối diện đỉnh của oxide đó.'),
      f.trong ? h('p', {}, `Điểm nằm trong tam giác C3S–C2S–C3A. Khi đạt cân bằng, theo quy tắc đòn bẩy hệ gồm ${so(f.C3S, 1)}% C3S, ${so(f.C2S, 1)}% C2S và ${so(f.C3A, 1)}% C3A.`)
        : h('p', {}, 'Điểm nằm ngoài tam giác C3S–C2S–C3A: ', f.C2S < 0 ? 'quá nhiều vôi so với silicate, sẽ dư CaO tự do.' : f.C3S < 0 ? 'thiếu vôi, không tạo được C3S.' : 'thành phần này không cho ba khoáng trên.'));
  }
  cho.replaceChildren(h('div', { class: 'o' }, Object.values(o).map(x => x.e)), hinh, ra); ve();
}

const PEROVSKITE = { 'vlvc-o-mang': 'oMang', 'vlvc-goldschmidt': 'goldschmidt', 'vlvc-tauc': 'tauc' };
const CO = { 'vlvc-he-so': mayHeSo, 'vlvc-tam-giac': mayTamGiac };
for (const [k, ten] of Object.entries(PEROVSKITE)) CO[k] = o => import('./perovskite.js').then(m => { o.classList.add('pho-do'); m[ten](o); });
// Mô phỏng theo chủ đề, mỗi module chỉ tải khi bài có dùng. Mỗi module xuất CO = { id: hàm dựng }.
const THEM = { 'vlvc-xm-': () => import('./mp-xi-mang.js'), 'vlvc-gom-': () => import('./mp-gom.js'), 'vlvc-men-': () => import('./mp-men.js'), 'vlvc-khung-': () => import('./mp-khung.js') };
export const ganMoPhong = goc => goc.querySelectorAll('[data-mo-phong^="vlvc-"]').forEach(o => {
  const id = o.dataset.moPhong, t = Object.keys(THEM).find(k => id.startsWith(k));
  if (CO[id]) CO[id](o); else if (t) THEM[t]().then(m => m.CO[id](o)).catch(console.error);
});
