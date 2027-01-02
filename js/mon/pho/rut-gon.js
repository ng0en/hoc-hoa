// Máy rút gọn biểu diễn, đặt trong bài: [[mo-phong: pho-rut-gon | …]]. Dùng cùng hàm rutGon với trình xem 3D.
import { h } from '../../dom.js';
import { docSo } from '../../cham.js';
import { rutGon, kiHieu } from './lib.js';
import { bangDT, soAm } from './ui.js';

async function may(cho) {
  const B = await bangDT(), ra = h('div', { 'aria-live': 'polite' }), oNhap = h('div', { class: 'o' });
  const chon = h('select', { onchange: () => doiNhom() }, Object.keys(B).map(k => h('option', { value: k, selected: k === 'C3v' }, kiHieu(k))));
  let o = [];
  function doiNhom(dau) {
    const b = B[chon.value];
    o = b.classes.map((c, i) => h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: dau?.[i] ?? '', 'aria-label': `χ của lớp ${kiHieu(c)}`, oninput: ve }));
    oNhap.replaceChildren(...b.classes.map((c, i) => h('label', {}, h('span', {}, `χ(${kiHieu(c)})`), o[i]))); ve();
  }
  function ve() {
    const b = B[chon.value], chi = o.map(x => docSo(x.value));
    if (chi.some(x => x === null)) { ra.replaceChildren(h('p', { class: 'mo' }, `Nhập đặc trưng của Γ cho đủ ${b.classes.length} lớp. Nhóm ${kiHieu(chon.value)} có bậc h = ${b.order}.`)); return; }
    const r = rutGon(b, chi), co = r.kq.filter(k => Math.round(k.n) > 0);
    const tich = t => `${t.g} × ${soAm(t.x)} × ${soAm(t.xi)} = ${soAm(t.tich)}`;
    ra.replaceChildren(
      h('div', { class: 'bang' }, h('table', { class: 'bdt' }, h('thead', {}, h('tr', {}, h('th', {}, ''), b.classes.map(c => h('th', {}, kiHieu(c))), h('th', {}, 'Tổng'), h('th', {}, `n = tổng : ${b.order}`))),
        h('tbody', {}, r.kq.map(k => h('tr', {}, h('td', {}, kiHieu(k.nhan)), k.hang.map(t => h('td', {}, tich(t))), h('td', { class: 'so' }, soAm(k.tong)), h('td', { class: 'so' }, h('b', {}, soAm(Math.round(k.n * 1000) / 1000)))))))),
      r.hopLe ? h('p', {}, h('b', {}, 'Γ = ' + (co.map(k => (Math.round(k.n) > 1 ? Math.round(k.n) : '') + kiHieu(k.nhan)).join(' + ') || '0')), '. Mỗi ô là g × χ(Γ) × χ(biểu diễn bất khả quy), g là số phép trong lớp.')
        : h('div', { class: 'bao hong' }, h('p', {}, 'Có hệ số n không phải số nguyên không âm: bộ đặc trưng này không phải một biểu diễn của nhóm. Kiểm tra lại thứ tự các lớp và từng giá trị.')));
  }
  cho.replaceChildren(h('label', { class: 'hang' }, 'Nhóm điểm ', chon), oNhap, ra); doiNhom([5, 2, -1]);
}
export const ganMoPhong = goc => goc.querySelectorAll('[data-mo-phong="pho-rut-gon"]').forEach(o => may(o).catch(e => { console.error(e); o.textContent = 'Chưa tải được máy rút gọn.'; }));
