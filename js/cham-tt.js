// Chấm thuyết trình: giảng viên tick mức 1–5 cho từng tiêu chí, web nhân tỉ trọng rồi cộng. Tổng 15% của học phần.
// Điểm một tiêu chí = mức / 5 × tỉ trọng. Tiêu chí chưa chấm tính 0 và được đếm riêng.
import { h, ngay } from './dom.js';
import { diemBC, hanSlide } from './tep-slide.js';

export const MUC = ['chưa đạt', 'còn thiếu nhiều', 'đạt', 'khá', 'tốt'];
const PHIEU = [['Đúng ý chính của bài báo', .5], ['Có số liệu, chỉ rõ hình hoặc bảng', .3], ['Viết bằng lời của nhóm', .2]];
export const BAREM = [
  { ma: 'phieu1', ten: 'Phiếu đọc lần 1 (buổi 3)', tc: PHIEU },
  { ma: 'phieu2', ten: 'Phiếu đọc lần 2 (buổi 6)', tc: PHIEU },
  { ma: 'slide', ten: 'Slide', tc: [['Đủ nội dung', .8], ['Hình có chú thích và nguồn', .4], ['Dễ đọc', .2]], tuDong: ['Nộp đúng hạn', .6] },
  { ma: 'noi', ten: 'Trình bày', rieng: true, tc: [['Nói đúng bài báo hỏi gì, tìm ra gì mới', 1], ['Giải thích đúng bằng kiến thức hoá học của môn', 1.5], ['Đọc đúng hình, số liệu; có phép tính tự kiểm', 1.25], ['Nêu hạn chế của bài, liên hệ thực tế', .5], ['Nói rõ, không đọc slide, đúng giờ', .75]] },
  { ma: 'traLoi', ten: 'Trả lời câu hỏi', tc: [['Đúng trọng tâm', .8], ['Có căn cứ', .8], ['Nói rõ điều chưa biết', .4]] },
  { ma: 'soSanh', ten: 'Bản so sánh hai nhóm', tc: [['Ít nhất hai điểm khác nhau cụ thể', .8], ['Dẫn bài báo để phân xử', .8], ['Nêu chỗ nhóm cần sửa', .4]] },
  { ma: 'hoi', ten: 'Câu hỏi trên web', rieng: true, tc: [], tuDong: ['Số bài báo đã đặt câu hỏi, trên 7', 1] },
  { ma: 'bc', ten: 'Lớp bình chọn', tc: [], tuDong: ['Trung bình phiếu của lớp', 1] },
];
const khoa = (p, i) => `${p.ma}_${i}`;
export const toiDa = p => p.tc.reduce((s, x) => s + x[1], 0) + (p.tuDong?.[1] || 0);
// cham: { c: {tiêu chí: mức} của nhóm, r: {tiêu chí: mức} của riêng em }; tuDong: { slide, hoi, bc } từ 0 đến 1, null là chưa có.
export function tinhDiem(cham, tuDong) {
  const phan = {}; let thieu = 0;
  for (const p of BAREM) { let s = 0; p.tc.forEach(([, w], i) => { const m = (p.rieng ? cham.r : cham.c)?.[khoa(p, i)]; if (m) s += m / 5 * w; else thieu++; });
    if (p.tuDong) { const t = tuDong[p.ma]; if (t === null || t === undefined) thieu++; else s += t * p.tuDong[1]; } phan[p.ma] = s; }
  return { phan, thieu, tong: Object.values(phan).reduce((a, b) => a + b, 0) };
}
// Nộp đúng hạn: đủ điểm; nộp trễ: nửa điểm; chưa nộp: chưa có.
export const diemHan = (s, ngayHoc) => { if (!s) return null; const x = hanSlide(ngayHoc); return x && s.luc && Date.parse(s.luc) > Date.parse(x) ? .5 : 1; };
export const diemHoi = (tt, hoi, ma, nhom) => { const bai = n => tt.bai.find(b => b.nhom.includes(+n))?.so, minh = bai(nhom), ds = new Set(hoi.filter(x => x.mssv === ma).map(x => bai(x.den)).filter(x => x && x !== minh)); return ds.size ? Math.min(ds.size / (tt.bai.length - 1), 1) : null; };

const v2 = x => String(Math.round(x * 100) / 100).replace('.', ',');
export async function gvCham({ kho, kh, lop }) {
  const tt = kh.thuyetTrinh; let d, sv, bc, cd, cham;
  try { [d, sv, bc, cd, cham] = await Promise.all([kho.docTT(), kho.danhSach(), kho.docBC(), kho.caiDat(), kho.docCham()]); }
  catch (e) { console.error(e); return [h('h2', {}, 'Chấm thuyết trình'), h('p', { class: 'loi' }, e.code === 'permission-denied' ? 'Firebase chưa nhận phần này: cần đăng quy tắc Firestore mới.' : 'Chưa tải được. Kiểm tra mạng rồi tải lại trang.')]; }
  sv = sv.filter(s => !s.nghi); const ma = s => s.ma || s.mssv, ten = s => `${s.ho} ${s.ten}`;
  const nhomDs = tt.bai.flatMap(b => b.nhom).sort((a, b) => a - b), baiCua = n => tt.bai.find(b => b.nhom.includes(n)), em = n => sv.filter(s => +s.nhom === n);
  const cua = n => cham[n] ||= { c: {}, r: {} }, rieng = m => Object.values(cham).map(x => x.r?.[m]).find(Boolean) || {};
  const tuDong = (n, m) => ({ slide: diemHan(d.slide[n], cd[baiCua(n).buoi]?.ngayHoc), bc: (x => x && x / 5)(diemBC(bc.phieu[n])), hoi: m ? diemHoi(tt, d.hoi, m, n) : null });
  const diem = (n, m) => tinhDiem({ c: cua(n).c, r: m ? rieng(m) : {} }, tuDong(n, m));

  const bao = h('p', { role: 'status', class: 'mo' }, 'Mỗi lần tick, điểm tự lưu.'), cho = new Map(); let dang = false;
  async function luuHet() { if (dang) return; dang = true; bao.className = 'mo'; bao.textContent = 'Đang lưu…';
    try { while (cho.size) { const [n] = cho.keys(); cho.delete(n); try { await kho.luuCham(n, cua(n)); } catch (e) { cho.set(n, 1); throw e; } } bao.textContent = 'Đã lưu.'; }
    catch (e) { console.error(e); bao.className = 'loi'; bao.textContent = 'Chưa lưu được. Kiểm tra mạng rồi tick lại một ô bất kì để lưu.'; } dang = false; if (cho.size && bao.className !== 'loi') luuHet(); }
  let hen; const luu = n => { cho.set(n, 1); clearTimeout(hen); hen = setTimeout(luuHet, 500); };

  const khung = h('div'), tong = h('div');
  const thang = (nhan, lay, dat) => { const ds = MUC.map((chu, i) => h('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `${nhan}: mức ${i + 1}, ${chu}`, title: chu, onclick: () => { dat(lay() === i + 1 ? null : i + 1); ve(); } }, String(i + 1)));
    const ve = () => ds.forEach((b, i) => b.setAttribute('aria-pressed', String(lay() === i + 1))); ve(); return h('div', { class: 'thang' }, ds); };
  function veNhom(n) {
    const b = baiCua(n), ds = em(n), kq = h('div', { class: 'cham-tong', 'aria-live': 'polite' });
    const tinh = () => { kq.replaceChildren(ds.length ? h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Sinh viên'), h('th', {}, 'Tổng (/15)'), h('th', {}, 'Còn thiếu'))), h('tbody', {}, ds.map(s => { const k = diem(n, ma(s)); return h('tr', {}, h('th', { scope: 'row' }, ten(s)), h('td', {}, v2(k.tong)), h('td', {}, k.thieu ? `${k.thieu} mục` : 'Đủ')); })))
      : h('p', {}, `Nhóm chưa có sinh viên. Điểm chung của nhóm: ${v2(BAREM.filter(p => !p.rieng).reduce((s, p) => s + diem(n).phan[p.ma], 0))}/9.`)); };
    const dong = (p, lay, dat, nhan) => p.tc.map(([chu, w], i) => h('div', { class: 'cham-dong' }, h('span', {}, chu, h('small', { class: 'mo' }, ` ${v2(w)} điểm`)), thang(nhan + chu, () => lay()[khoa(p, i)], x => { const o = lay(1); if (x) o[khoa(p, i)] = x; else delete o[khoa(p, i)]; luu(n); tinh(); })));
    const tuDo = (p, x, ghi) => h('div', { class: 'cham-dong' }, h('span', {}, p.tuDong[0], h('small', { class: 'mo' }, ` ${v2(p.tuDong[1])} điểm, web tự tính`)), h('span', {}, x === null || x === undefined ? 'chưa có' : ghi ? ghi(x) : v2(x * p.tuDong[1])));
    const layR = m => tao => { if (tao && !cua(n).r[m]) cua(n).r[m] = { ...rieng(m) }; return cua(n).r[m] || rieng(m); };
    khung.replaceChildren(h('p', { class: 'mo' }, `Bài báo ${b.so}, buổi ${b.buoi}${cd[b.buoi]?.ngayHoc ? `, ${ngay(cd[b.buoi].ngayHoc)}` : ''}. `, h('a', { href: `#/thuyet-trinh/${n}` }, 'Xem slide và câu hỏi của nhóm')),
      ...BAREM.map(p => { const a = tuDong(n); return h('details', { open: ['slide', 'noi', 'traLoi'].includes(p.ma) }, h('summary', {}, `${p.ten} (${v2(toiDa(p))}%)${p.rieng ? ', từng người' : ''}`),
        p.ma === 'hoi' ? ds.map(s => { const x = diemHoi(tt, d.hoi, ma(s), n); return h('div', { class: 'cham-dong' }, h('span', {}, ten(s)), h('span', {}, `${Math.round((x || 0) * (tt.bai.length - 1))}/${tt.bai.length - 1} bài`)); })
          : p.rieng ? (ds.length ? ds.map(s => h('section', {}, h('h4', {}, ten(s)), dong(p, layR(ma(s)), null, `${ten(s)}, `))) : h('p', { class: 'mo' }, 'Xếp nhóm ở mục Thuyết trình rồi chấm phần này.'))
            : [dong(p, () => cua(n).c, null, ''), p.tuDong && tuDo(p, a[p.ma], p.ma === 'bc' ? x => `${v2(x * 5)}/5 (${bc.phieu[n].length} phiếu)` : x => x < 1 ? 'nộp trễ, nửa điểm' : 'đúng hạn')]); }), kq);
    tinh();
  }
  const chon = h('select', { onchange: () => veNhom(+chon.value) }, nhomDs.map(n => h('option', { value: n }, `Nhóm ${n}, buổi ${baiCua(n).buoi}`)));
  const cot = ['Nhóm', ...BAREM.map(p => `${p.ten} (/${v2(toiDa(p))})`), 'Tổng (/15)', 'Còn thiếu'];
  const hang = () => sv.map(s => { const n = +s.nhom; if (!n || !baiCua(n)) return [s, ['', ...BAREM.map(() => ''), '', 'chưa có nhóm']]; const k = diem(n, ma(s)); return [s, [n, ...BAREM.map(p => v2(k.phan[p.ma])), v2(k.tong), k.thieu || '']]; });
  const veTong = () => tong.replaceChildren(h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, ['STT', 'Họ và tên', ...cot].map(x => h('th', {}, x)))), h('tbody', {}, hang().map(([s, r], i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, ten(s)), r.map(x => h('td', {}, String(x)))))))));
  const csv = () => { const o = x => /[",\n]/.test(x = String(x)) ? `"${x.replace(/"/g, '""')}"` : x, a = h('a', { download: `thuyet-trinh-${lop.id}.csv`, href: URL.createObjectURL(new Blob(['\ufeff' + [['STT', 'MSSV', 'Họ lót', 'Tên', ...cot], ...hang().map(([s, r], i) => [i + 1, s.mssv, s.ho, s.ten, ...r])].map(r => r.map(o).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  veNhom(nhomDs[0]);
  return [h('h2', {}, 'Chấm thuyết trình'), h('p', { class: 'mo' }, `Tick mức cho từng tiêu chí: ${MUC.map((x, i) => `${i + 1} ${x}`).join(', ')}. Bấm lại mức đang chọn để bỏ. Chỉ giảng viên xem được trang này.`),
    h('label', {}, 'Nhóm đang chấm ', chon), bao, khung,
    h('details', { ontoggle: e => e.target.open && veTong() }, h('summary', {}, 'Bảng tổng hợp cả lớp'), h('p', {}, h('button', { type: 'button', class: 'nut phu be', onclick: csv }, 'Tải bảng điểm thuyết trình (CSV, mở bằng Excel)')), tong)];
}
