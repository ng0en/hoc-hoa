// Vẽ một câu hỏi. Dùng cho quiz, sổ câu sai, ôn tập, ví dụ tương tác và bài tập làm trên web.
import { h, so, html, tho } from './dom.js';
import { chamCau, docSo } from './cham.js';

const DS = b => b ? 'Đúng' : 'Sai';
const nhanKQ = d => h('b', { class: d ? 'd' : 's' }, d ? '✓ Làm đúng.' : '✗ Chưa đúng.');

// tt: { stt, tl, thuTu, khoa, hien, doi(tl) }. hien = chấm và hiện đáp án: khi đó q phải có dap_an.
// q.html = true: đề và phương án là HTML do script tạo nội dung sinh ra; không thì là chữ thường.
export function veCau(q, tt) {
  let tl = tt.tl; const ten = `${q.id}-${tt.stt ?? 'on'}`, H = q.html ? tho : html;
  const doi = v => { tl = v; tt.doi?.(v); };
  const kq = tt.hien && q.loai !== 'tu_luan' ? chamCau(q, tl) : null, gt = q.giai_thich;
  const de = (q.de || tt.stt) ? h('legend', { class: 'de' }, tt.stt ? h('strong', { style: 'font-family:var(--ui)' }, `Câu ${tt.stt}. `) : null, H(q.de || '')) : null;
  const than = [];
  if (q.loai === 'dung_sai') {
    q.y.forEach((y, i) => than.push(h('div', { class: 'y', role: 'radiogroup', 'aria-label': `Ý ${'abcd'[i]}` },
      h('div', { class: 'de' }, `${'abcd'[i]}) `, H(y)),
      h('div', { class: 'chon2' }, [true, false].map(v => h('label', {}, h('input', { type: 'radio', name: `${ten}-${i}`, checked: tl?.[i] === v, disabled: tt.khoa,
        onchange: () => { const m = [0, 1, 2, 3].map(j => tl?.[j] ?? null); m[i] = v; doi(m); } }), h('span', {}, DS(v))))),
      kq && h('div', { class: 'kq' }, nhanKQ(kq.y[i]), ` Nhận định này ${DS(q.dap_an[i]).toLowerCase()}. `, Array.isArray(gt) ? H(gt[i].replace(/^(Đúng|Sai)\.\s*/, '')) : null))));
  } else if (q.loai === 'trac_nghiem') {
    (tt.thuTu || q.phuong_an.map((_, i) => i)).forEach((goc, i) => than.push(h('label', { class: 'pa' },
      h('input', { type: 'radio', name: ten, checked: tl === goc, disabled: tt.khoa, onchange: () => doi(goc) }),
      h('span', {}, `${'ABCDEF'[i]}. `, H(q.phuong_an[goc]), kq && goc === q.dap_an ? h('b', { style: 'color:var(--dung)' }, ' ✓ đáp án') : null))));
  } else if (q.loai === 'tra_loi_ngan') {
    const doc = h('span', { class: 'nho mo', 'aria-live': 'polite' });
    const o = h('input', { type: 'text', class: 'so', inputmode: 'decimal', autocomplete: 'off', value: tl ?? '', disabled: tt.khoa, 'aria-label': `Đáp số${q.don_vi ? ` (${q.don_vi})` : ''}`, oninput: () => { doi(o.value); xem(); } });
    const xem = () => { const x = docSo(o.value); doc.textContent = !o.value.trim() ? '' : x === null ? 'Chưa đọc được số này. Ví dụ cách nhập: 1,48' : `Máy đọc là ${so(x)}`; };
    than.push(h('div', { class: 'hang' }, tt.khoa ? null : h('button', { type: 'button', class: 'nut phu be', 'aria-label': 'Đổi dấu âm dương',
      onclick: () => { o.value = /^\s*[-−]/.test(o.value) ? o.value.replace(/^\s*[-−]/, '') : '−' + o.value; doi(o.value); xem(); o.focus(); } }, '±'), o, html(q.don_vi || '')), doc);
    if (!tt.khoa) xem();
  } else than.push(h('textarea', { maxlength: 4000, rows: q.loai === 'tu_luan' ? 5 : 3, disabled: tt.khoa, 'aria-label': 'Câu trả lời',
    placeholder: q.loai === 'tu_luan' ? 'Gõ lời giải hoặc kết quả của em. Phần này không chấm máy; giảng viên đọc được.' : 'Có trả lời là đủ điểm. Giảng viên đọc để biết lớp vướng chỗ nào.', oninput: e => doi(e.target.value) }, tl ?? ''));
  if (kq && q.loai !== 'dung_sai' && q.loai !== 'tu_luan_hoan_thanh') than.push(h('div', { class: 'kq' }, nhanKQ(kq.dung),
    q.loai === 'tra_loi_ngan' ? [' Đáp số: ', so(q.dap_an), ' ', html(q.don_vi || ''), '.'] : null, typeof gt === 'string' && gt ? h('div', {}, H(gt)) : null));
  if (kq && q.loai === 'dung_sai' && typeof gt === 'string' && gt) than.push(h('div', { class: 'kq' }, H(gt)));
  return h('div', { class: 'cau' }, h('fieldset', {}, de, than));
}
