// Thuyết trình đọc bài báo: mỗi bài hai nhóm cùng đọc. Nhóm nộp slide trước buổi báo cáo ít nhất 2 ngày;
// cả lớp xem slide rồi đặt câu hỏi để nhóm chuẩn bị. Giảng viên có danh sách câu hỏi riêng cho từng nhóm.
import { h, tho, ngayGio, ngay } from './dom.js';
import { loaiTep, CO_TOI_DA, hanSlide, chiaNhom } from './tep-slide.js';

const MB = n => (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
export const baiCua = (tt, n) => tt.bai.find(b => b.nhom.includes(+n));
export const buoiCo = (tt, t) => tt.bai.some(b => b.buoi === +t);
const dsNhom = tt => tt.bai.flatMap(b => b.nhom).sort((a, b) => a - b);
const loiMang = e => { console.error(e); return e.hien ? e.message : e.code === 'permission-denied' ? 'Hệ thống chưa nhận. Tải lại trang rồi thử lại; nếu vẫn bị, báo giảng viên.' : 'Chưa làm được, có thể do mất mạng. Thử lại.'; };
const nutTai = (kho, n, s) => { const bao = h('span', { class: 'loi', role: 'alert' });
  const b = h('button', { type: 'button', class: 'nut be', onclick: async () => {
    b.disabled = true; const cu = b.textContent; b.textContent = 'Đang tải…'; bao.textContent = '';
    try { const u = URL.createObjectURL(await kho.taiSlide(n, s)); h('a', { href: u, download: s.ten }).click(); setTimeout(() => URL.revokeObjectURL(u), 60000); } catch (e) { bao.textContent = loiMang(e); }
    b.textContent = cu; b.disabled = false; } }, 'Tải slide');
  return [b, bao]; };
const theBai = b => h('div', { class: 'bao' }, h('p', {}, h('strong', {}, `Bài báo ${b.so}. `), tho(b.viet)), h('p', { class: 'mo nho' }, `${b.tacGia}. `, h('em', { lang: 'en' }, b.ten), `. ${b.tapChi}, ${b.nam}.`), h('p', {}, b.pdf && h('a', { class: 'nut', href: b.pdf, target: '_blank', rel: 'noopener' }, 'Đọc bài báo (PDF)'), b.pdf && ' ', h('a', { href: b.link, target: '_blank', rel: 'noopener' }, b.pdf ? 'Trang gốc của bài báo' : 'Mở bài báo (miễn phí)')),
  b.pdf && h('p', { class: 'mo nho' }, 'Bài đăng nguyên văn theo giấy phép ', h('a', { href: `https://creativecommons.org/licenses/${b.giayPhep.slice(3).toLowerCase().replace(' ', '/')}/`, target: '_blank', rel: 'noopener' }, b.giayPhep), '.'));

export async function trangTT(kho, p) {
  const tt = kho.mon().thuyetTrinh, cd = await kho.caiDat(), gv = kho.trangThai().laGV, toi = kho.nhomCuaToi();
  let d; try { d = await kho.docTT(); } catch (e) { console.error(e); return [h('h1', {}, 'Thuyết trình đọc bài báo'), h('p', {}, e.code === 'permission-denied' ? 'Chỗ nộp slide và đặt câu hỏi chưa mở. Phần hướng dẫn vẫn đọc được ở trang buổi 12.' : 'Chưa tải được. Kiểm tra mạng rồi tải lại trang.'), h('a', { class: 'nut', href: '#/tuan/12' }, 'Đọc hướng dẫn')]; }
  const han = b => hanSlide(cd[b.buoi]?.ngayHoc), chuHan = b => { const x = han(b); return x ? ngayGio(x) : 'trước buổi báo cáo ít nhất 2 ngày'; };
  const tre = (b, s) => { const x = han(b); return x && s.luc && Date.parse(s.luc) > Date.parse(x); };
  if (/^\d+$/.test(p || '') && baiCua(tt, p)) return motNhom({ kho, tt, d, n: +p, toi, gv, chuHan, tre });
  return [h('h1', {}, 'Thuyết trình đọc bài báo'),
    h('p', {}, 'Mỗi bài báo có hai nhóm cùng đọc và trình bày độc lập, rồi so sánh với nhau. Nhóm nộp slide trước buổi báo cáo ít nhất 2 ngày; các nhóm khác xem slide và đặt câu hỏi để nhóm chuẩn bị.'),
    h('p', {}, h('a', { href: '#/tuan/12' }, 'Hướng dẫn đọc bài, cách chạy buổi và tiêu chí chấm')),
    toi ? h('p', {}, h('a', { class: 'nut', href: `#/thuyet-trinh/${toi}` }, `Nhóm của em: nhóm ${toi}`)) : !gv && h('p', { class: 'mo' }, 'Em chưa được xếp nhóm trên web. Báo giảng viên nếu lớp đã chia nhóm.'),
    tt.bai.map(b => h('section', {}, h('h2', {}, `Buổi ${b.buoi}. Bài báo ${b.so}`), theBai(b), h('p', { class: 'mo nho' }, cd[b.buoi]?.ngayHoc ? `Báo cáo ngày ${ngay(cd[b.buoi].ngayHoc)}. ` : '', `Hạn nộp slide: ${chuHan(b)}.`),
      h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, ['Nhóm', 'Slide', 'Câu hỏi', ''].map(x => h('th', {}, x)))), h('tbody', {}, b.nhom.map(n => { const s = d.slide[n];
        return h('tr', {}, h('th', { scope: 'row' }, `Nhóm ${n}`), h('td', {}, s ? `Đã nộp${tre(b, s) ? ' (trễ)' : ''}` : 'Chưa nộp'), h('td', {}, String(d.hoi.filter(x => +x.den === n).length)), h('td', {}, h('a', { href: `#/thuyet-trinh/${n}` }, 'Mở'))); }))))))];
}

function motNhom({ kho, tt, d, n, toi, gv, chuHan, tre }) {
  const b = baiCua(tt, n), ban = b.nhom.find(x => x !== n), cua = toi === n, khung = h('div'), veLai = async () => { d = await kho.docTT(); ve(); };
  function ve() {
    const s = d.slide[n], ds = d.hoi.filter(x => +x.den === n);
    khung.replaceChildren(...[h('h1', {}, `Nhóm ${n}`), h('p', {}, h('a', { href: '#/thuyet-trinh' }, '← Tất cả các nhóm'), ' · ', h('a', { href: `#/thuyet-trinh/${ban}` }, `Nhóm ${ban} đọc cùng bài`)), theBai(b),
      h('h2', {}, 'Slide'), s ? h('div', {}, h('p', {}, `${s.ten} (${MB(s.co)}), nộp lúc ${ngayGio(s.luc)}${tre(b, s) ? ' (trễ hạn)' : ''}.`), h('p', {}, nutTai(kho, n, s))) : h('p', {}, 'Nhóm này chưa nộp slide.'),
      cua && nopSlide(!!s), h('h2', {}, `Câu hỏi của các nhóm khác (${ds.length})`),
      ds.length ? h('ol', { class: 'tt-hoi' }, ds.map(x => h('li', {}, h('p', {}, x.chu), h('p', { class: 'mo nho' }, `Nhóm ${x.tu}${x.ten ? `, ${x.ten}` : ''}, ${ngayGio(x.luc)} `, (x.cuaToi || gv) && nutXoa(x))))) : h('p', { class: 'mo' }, 'Chưa có câu hỏi.'),
      !cua && !gv && (!s ? h('p', { class: 'mo' }, 'Em đặt câu hỏi được sau khi nhóm này nộp slide.') : toi ? datHoi() : h('p', { class: 'mo' }, 'Em cần được xếp nhóm trước khi đặt câu hỏi.')),
      cua && hoiThay()].flat().filter(Boolean));
  }
  function nopSlide(daCo) {
    const bao = h('p', { role: 'status' }), o = h('input', { type: 'file', accept: '.pptx,.ppt,.pdf' });
    const nut = h('button', { type: 'button', class: 'nut', onclick: async () => {
      const f = o.files[0], noi = (x, loi) => { bao.className = loi ? 'loi' : ''; bao.textContent = x; };
      if (!f) return noi('Chọn file trước khi nộp.', 1);
      if (f.size > CO_TOI_DA) return noi(`File ${MB(f.size)}, lớn hơn mức 15 MB. Trong PowerPoint: File, Compress Pictures, chọn 150 ppi rồi lưu lại.`, 1);
      if (!loaiTep(f.name, new Uint8Array(await f.slice(0, 8).arrayBuffer()))) return noi('Chỉ nhận file PowerPoint (.pptx, .ppt) hoặc PDF.', 1);
      nut.disabled = o.disabled = true;
      try { await kho.nopSlide(n, f, p => noi(`Đang nộp, đã gửi ${p}%. Đừng đóng trang.`)); await veLai(); } catch (e) { noi(loiMang(e), 1); nut.disabled = o.disabled = false; }
    } }, daCo ? 'Nộp bản mới' : 'Nộp slide');
    return h('div', { class: 'bao' }, h('p', {}, `Hạn nộp: ${chuHan(b)}. ${daCo ? 'Bản mới thay bản cũ.' : 'Một bạn trong nhóm nộp là đủ.'}`), h('label', {}, 'File PowerPoint hoặc PDF, tối đa 15 MB ', o), h('p', {}, nut), bao);
  }
  function datHoi() {
    const o = h('textarea', { rows: 3, maxlength: 600 }), bao = h('p', { class: 'loi', role: 'alert' });
    const nut = h('button', { type: 'button', class: 'nut', onclick: async () => { const x = o.value.trim(); if (x.length < 10) { bao.textContent = 'Viết câu hỏi rõ hơn một chút.'; return; }
      nut.disabled = true; bao.textContent = ''; try { await kho.datHoi(n, x); await veLai(); } catch (e) { bao.textContent = loiMang(e); nut.disabled = false; } } }, 'Gửi câu hỏi');
    return h('div', { class: 'bao' }, h('label', {}, 'Câu hỏi của em cho nhóm này', o), h('p', { class: 'mo nho' }, 'Cả lớp thấy câu hỏi và số nhóm của em; chỉ giảng viên thấy tên em. Mỗi lần gửi một câu, tối đa 600 kí tự.'), nut, bao);
  }
  const nutXoa = x => { let hoi = false; const k = h('button', { type: 'button', class: 'nut phu be', onclick: async () => { if (!hoi) { hoi = true; k.textContent = 'Bấm lần nữa để xoá'; return; } k.disabled = true; try { await kho.xoaHoi(x.id); await veLai(); } catch (e) { k.disabled = false; k.textContent = loiMang(e); } } }, 'Xoá'); return k; };
  function hoiThay() { const o = h('div'); kho.hoiGV(n).then(x => { if (x?.cau?.length) o.replaceChildren(h('h2', {}, 'Câu hỏi của giảng viên'), h('ol', {}, x.cau.map(c => h('li', {}, c)))); }, console.error); return o; }
  ve(); return khung;
}

// ---------- Trang giảng viên ----------
export async function gvTT({ kho, kh }) {
  const tt = kh.thuyetTrinh; let d, sv, hoi;
  try { [d, sv, hoi] = await Promise.all([kho.docTT(), kho.danhSach(), Promise.all(dsNhom(tt).map(async n => [n, await kho.hoiGV(n) || { cau: [], mo: false }])).then(Object.fromEntries)]); }
  catch (e) { console.error(e); return [h('h2', {}, 'Thuyết trình'), h('p', { class: 'loi' }, e.code === 'permission-denied' ? 'Firebase chưa nhận phần này: cần đăng quy tắc Firestore mới.' : 'Chưa tải được. Kiểm tra mạng rồi tải lại trang.')]; }
  sv = sv.filter(s => !s.nghi); const ma = s => s.ma || s.mssv, nhom = Object.fromEntries(sv.map(s => [ma(s), s.nhom || null])), bao = h('span', { role: 'status' }), noi = (x, loi) => { bao.className = loi ? 'loi' : ''; bao.textContent = x; };
  const dem = h('p', { class: 'mo' }), o = new Map(), demLai = () => { const c = dsNhom(tt).map(n => Object.values(nhom).filter(x => +x === n).length), chua = Object.values(nhom).filter(x => !x).length; dem.textContent = `Số em mỗi nhóm: ${c.map((x, i) => `nhóm ${dsNhom(tt)[i]}: ${x}`).join(', ')}. Chưa có nhóm: ${chua}.`; };
  const hang = sv.map((s, i) => { const k = ma(s), c = h('select', { 'aria-label': `Nhóm của ${s.ho} ${s.ten}`, onchange: () => { nhom[k] = +c.value || null; demLai(); noi('Có thay đổi chưa lưu.'); } }, h('option', { value: '' }, 'Chưa có'), dsNhom(tt).map(n => h('option', { value: n, selected: n === s.nhom }, `Nhóm ${n}`))); o.set(k, c);
    return h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, `${s.ho} ${s.ten}`), h('td', {}, c), h('td', {}, String(d.hoi.filter(x => x.mssv === k).length))); });
  const luu = h('button', { type: 'button', class: 'nut', onclick: async () => { noi('Đang lưu…'); try { await kho.datNhom(nhom); noi('Đã lưu nhóm.'); } catch (e) { noi(loiMang(e), 1); } } }, 'Lưu nhóm');
  const chia = h('button', { type: 'button', class: 'nut phu', onclick: () => { Object.assign(nhom, chiaNhom(nhom, dsNhom(tt))); for (const [k, c] of o) c.value = nhom[k] || ''; demLai(); noi('Đã xếp ngẫu nhiên, chưa lưu.'); } }, 'Xếp ngẫu nhiên các em chưa có nhóm');
  demLai();
  const oHoi = Object.fromEntries(dsNhom(tt).map(n => { const x = hoi[n], t = h('textarea', { rows: 8 }), mo = h('input', { type: 'checkbox', checked: !!x.mo }), b = h('span', { role: 'status' }); t.value = x.cau.join('\n');
    const cau = () => t.value.split('\n').map(y => y.trim()).filter(Boolean);
    return [n, { t, cau, mo, e: h('details', {}, h('summary', {}, `Nhóm ${n}, bài ${baiCua(tt, n).so}`), h('label', {}, 'Mỗi dòng một câu hỏi', t), h('label', { class: 'hang' }, mo, 'Cho nhóm này xem trước'), h('div', { class: 'hang' }, h('button', { type: 'button', class: 'nut be', onclick: async () => { b.textContent = 'Đang lưu…'; try { await kho.luuHoiGV(n, { cau: cau(), mo: mo.checked }); b.textContent = 'Đã lưu.'; } catch (e) { b.textContent = loiMang(e); } } }, 'Lưu'), b)) }]; }));
  const baoNap = h('p', { role: 'status' });
  const nap = h('input', { type: 'file', accept: '.json', onchange: async () => { try { const f = JSON.parse(await nap.files[0].text()); let k = 0;
    for (const n of dsNhom(tt)) if (Array.isArray(f[n]) && !oHoi[n].cau().length) { await kho.luuHoiGV(n, { cau: f[n].map(String), mo: false }); oHoi[n].t.value = f[n].join('\n'); k++; }
    baoNap.textContent = `Đã nạp câu hỏi cho ${k} nhóm. Nhóm đã có câu hỏi thì giữ nguyên.`; } catch (e) { baoNap.textContent = e instanceof SyntaxError ? 'File không đúng định dạng.' : loiMang(e); } nap.value = ''; } });
  return [h('h2', {}, 'Thuyết trình'), h('p', {}, h('a', { href: '#/thuyet-trinh' }, 'Xem slide và câu hỏi của các nhóm')), h('p', { class: 'mo' }, 'Hạn nộp slide là 23:59, hai ngày trước ngày học của buổi báo cáo (đặt ở mục Cài đặt). Nộp trễ vẫn nhận và có ghi chú.'),
    h('h3', {}, 'Xếp nhóm'), dem, h('div', { class: 'hang' }, chia, luu, bao), h('details', {}, h('summary', {}, 'Danh sách và nhóm của từng em'), h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, ['STT', 'Họ và tên', 'Nhóm', 'Câu hỏi đã đặt'].map(x => h('th', {}, x)))), h('tbody', {}, hang)))),
    h('h3', {}, 'Câu hỏi của giảng viên cho từng nhóm'), h('p', {}, h('label', {}, 'Nạp bộ câu hỏi soạn sẵn (rieng/dap-an/vlvc/cau-hoi-thuyet-trinh.json) ', nap)), baoNap, dsNhom(tt).map(n => oHoi[n].e)];
}
