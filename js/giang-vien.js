// Các trang của giảng viên.
import { h, html, tho, so, ngay, choO } from './dom.js';
import { chamCau, chamBaiTap } from './cham.js';
import { hanMacDinh } from './cai-dat.js';
import { docDanhSach } from './danh-sach.js';
import { nganHang, noiDungBuoi, cacKi, monCuaLop } from './kho-chung.js';
import { trangPhien } from './man-chieu.js';
import { gvTT } from './thuyet-trinh.js';
import { gvCham } from './cham-tt.js';
import { TRANG_THAI } from './diem-danh.js';

const caoNhat = ds => Math.max(...ds.map(x => x.diem));
export async function trangGV(kho, trang, veLai) {
  const that = kho.trangThai().loai === 'gv', KI = cacKi(kho.danhMuc()), l = kho.lopDangXem();
  if (!KI.length || !l) return [h('h1', {}, 'Bảng điều khiển giảng viên'), that ? nhap(kho, veLai) : h('p', {}, 'Chưa có lớp nào. Nhập danh sách lớp bằng cong-cu/nhap-danh-sach.mjs.')];
  const ki = KI.find(k => k.lop.some(x => x.nam === l.nam && x.id === l.id)), lop = ki.lop.find(x => x.id === l.id), kh = kho.mon();
  const tenMon = Object.fromEntries(await Promise.all(ki.lop.map(async x => [x.id, (await monCuaLop(x))?.ten || x.hocPhan])));
  const doi = async (n, id) => { await kho.chonLop(n, id); veLai(); };
  if (!kh) return [h('h1', {}, 'Bảng điều khiển giảng viên'), h('p', {}, `Lớp ${lop.id} (${lop.hocPhan}) thuộc học phần chưa có trên web.`), h('a', { class: 'nut', href: '#/' }, 'Chọn lớp khác')];
  const cac = [['', 'Cài đặt'], ...(that ? [['diem-danh', 'Điểm danh'], ['diem', 'Bảng điểm'], ['thong-ke', 'Thống kê']] : []), ...(kh.thuyetTrinh ? [['thuyet-trinh', 'Thuyết trình'], ['cham-tt', 'Chấm thuyết trình']] : []), ['lop', 'Danh sách lớp']];
  if (!cac.some(([k]) => k === (trang || ''))) trang = '';
  const ve = { '': caiDatTuan, 'diem-danh': trangPhien, diem: bangDiem, 'thong-ke': thongKe, 'thuyet-trinh': gvTT, 'cham-tt': gvCham, lop: danhSach }[trang || ''] || caiDatTuan;
  return [h('h1', {}, 'Bảng điều khiển giảng viên'), !that && h('div', { class: 'bao' }, h('p', {}, 'Bản chạy thử trên máy, chưa có đăng nhập. Lớp chọn ở đây cũng là lớp mà các trang sinh viên đang hiện.')),
    h('div', { class: 'o', style: 'max-width:620px' },
      h('label', {}, 'Học kì', h('select', { onchange: e => { const k = KI[e.target.value]; doi(k.lop[0].nam, k.lop[0].id); } }, KI.map((k, i) => h('option', { value: i, selected: k === ki }, k.ten)))),
      h('label', {}, 'Lớp học phần', h('select', { onchange: e => doi(l.nam, e.target.value) }, ki.lop.map(x => h('option', { value: x.id, selected: x === lop }, `${tenMon[x.id]}: ${x.id} (${x.siSo} sinh viên)`))))),
    h('nav', { class: 'the-con', 'aria-label': 'Mục giảng viên' }, cac.map(([k, t]) => h('a', { href: '#/giang-vien' + (k && '/' + k), 'aria-current': (trang || '') === k && 'page' }, t))),
    await ve({ kho, kh, lop, that, veLai })];
}

async function caiDatTuan({ kho, kh }) {
  const cd = await kho.caiDat(), bao = h('span', { role: 'status' });
  const the = kh.buoi.map(t => {
    const c = cd[t.so], o = {}, q = !!t.soCau, an = e => { if (!q) e.hidden = true; return e; };
    const f = (ten, k, e) => h('label', {}, ten, o[k] = e);
    const e = h('section', { class: 'gv-tuan', 'data-tuan': t.so }, h('h3', {}, `${kh.donVi} ${t.so}. ${t.chuDe}`), h('div', { class: 'o' },
      f('Ngày học', 'ngayHoc', h('input', { type: 'date', value: c.ngayHoc || '', onchange: () => { if (o.ngayHoc.value) o.quizHan.value = choO(hanMacDinh(o.ngayHoc.value)); } })),
      an(f('Hạn nộp quiz (tự đặt 22:00 hôm trước)', 'quizHan', h('input', { type: 'datetime-local', value: choO(c.quizHan) }))),
      an(f('Số lần nộp quiz', 'quizLan', h('input', { type: 'number', min: 1, max: 20, value: c.quizLan }))),
      an(f('Quiz đang mở', 'quizMo', h('input', { type: 'checkbox', checked: c.quizMo }))),
      f('Đáp án bài tập', 'dapAn', h('select', {}, [['an', 'Ẩn, sinh viên còn làm bài'], ['mo_theo_lich', 'Mở theo lịch'], ['mo', 'Mở ngay, khoá bài làm']].map(([v, x]) => h('option', { value: v, selected: v === c.dapAn }, x)))),
      f('Mở đáp án lúc (khi chọn mở theo lịch)', 'dapAnTu', h('input', { type: 'datetime-local', value: choO(c.dapAnTu) }))));
    const iso = x => x.value ? new Date(x.value).toISOString() : null;
    return { t: t.so, e, doc: () => ({ ngayHoc: o.ngayHoc.value || null, quizMo: o.quizMo.checked, quizHan: iso(o.quizHan), quizLan: +o.quizLan.value, dapAn: o.dapAn.value, dapAnTu: iso(o.dapAnTu) }) };
  });
  const noi = (t, loi) => { bao.className = loi ? 'loi' : ''; bao.textContent = t; };
  const luu = async () => {
    const d = Object.fromEntries(the.map(x => [x.t, x.doc()]));
    for (const x of the) {
      if (d[x.t].dapAn === 'mo_theo_lich' && !d[x.t].dapAnTu) return noi(`${kh.donVi} ${x.t}: chọn thời điểm mở đáp án.`, 1);
      if (!Number.isInteger(d[x.t].quizLan) || d[x.t].quizLan < 1 || d[x.t].quizLan > 20) return noi(`${kh.donVi} ${x.t}: số lần nộp phải từ 1 đến 20.`, 1);
    }
    noi('Đang lưu…'); try { await kho.luuCaiDat(d); noi('Đã lưu.'); } catch (e) { console.error(e); noi('Chưa lưu được. Kiểm tra mạng rồi thử lại.', 1); }
  };
  return [h('h2', {}, `Cài đặt theo ${kh.donVi.toLowerCase()}`), h('p', { class: 'mo' }, 'Khi đáp án được mở, sinh viên thấy lời giải và điểm, và không sửa được bài làm của buổi đó nữa.'), the.map(x => x.e), h('div', { class: 'hang' }, h('button', { type: 'button', class: 'nut', onclick: luu }, 'Lưu cài đặt'), bao)];
}

const bang = (dau, hang) => h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, dau.map(x => h('th', {}, x)))), h('tbody', {}, hang.map(r => h('tr', {}, r.map(x => h('td', {}, x ?? '')))))));

// Một dòng mỗi sinh viên. Điểm không lưu sẵn: luôn tính lại từ bài làm và đáp án.
async function bangDiem({ kho, kh, lop }) {
  const ds = (await kho.bangDiem()).filter(s => !s.nghi), D = kh.donVi[0], B = kh.buoi;
  const coBT = B.filter(t => t.soCauBT), coQ = B.filter(t => t.soCau), coVD = B.filter(t => t.soVD), soMuc = B.reduce((s, t) => s + (t.soMuc || 0), 0);
  const nd = Object.fromEntries(await Promise.all(coBT.map(async t => [t.so, { cau: Object.values((await noiDungBuoi(kh.id, t.so)).cau).filter(q => q.an), khoa: (await kho.dapAn(t.so))?.khoa || null }])));
  const vdCua = Object.fromEntries(await Promise.all(coVD.map(async t => [t.so, Object.values((await noiDungBuoi(kh.id, t.so)).cau).filter(q => !q.an).map(q => q.id)])));
  const quiz = (s, t) => s.nop[t]?.length ? caoNhat(s.nop[t]) : null, bt = (s, t) => chamBaiTap(nd[t].cau, nd[t].khoa, s.lam[t]?.tl);
  const vd = (s, t) => vdCua[t].filter(id => s.vd[id]).length;
  const cot = [['STT', (s, i) => i + 1], ['MSSV', s => s.mssv], ['Họ lót', s => s.ho], ['Tên', s => s.ten], ['Lớp sinh viên', s => s.lopSV],
    ...B.map(t => [`Chuyên cần ${D}${t.so}`, s => TRANG_THAI[s.cc[t.so]?.trangThai] ?? '']),
    ['Số buổi có mặt', s => B.filter(t => ['co_mat', 'muon'].includes(s.cc[t.so]?.trangThai)).length], ['Điểm cộng', s => s.diemCong || ''],
    ...coQ.map(t => [`Quiz ${D}${t.so} (/${t.soCau})`, s => quiz(s, t.so)]),
    ...coBT.flatMap(t => [[`Bài tập ${D}${t.so}: đã làm (/${nd[t.so].cau.length})`, s => bt(s, t.so).daLam], ...(bt({ lam: {} }, t.so).toiDa ? [[`Bài tập ${D}${t.so}: điểm chấm máy (/${bt({ lam: {} }, t.so).toiDa})`, s => nd[t.so].khoa ? bt(s, t.so).diem : '']] : [])]),
    ...coVD.map(t => [`Ví dụ ${D}${t.so}: đã thử (/${vdCua[t.so].length})`, s => vd(s, t.so)]),
    [`Mục đã đọc (/${soMuc})`, s => s.soDoc]];
  const o = x => x === null || x === undefined ? '' : typeof x === 'number' ? so(x) : String(x);
  const xuat = () => {
    const ma = x => { const s = o(x); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const dong = [cot.map(c => c[0]), ...ds.map((s, i) => cot.map(c => c[1](s, i)))];
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + dong.map(r => r.map(ma).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: `diem-${lop.id}.csv` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  return [h('h2', {}, 'Bảng điểm'), h('p', { class: 'mo' }, 'Điểm quiz lấy lần cao nhất. Bài tập chấm máy theo đáp án đã nạp, kể cả khi chưa mở cho sinh viên. Ô chuyên cần trống là lớp chưa điểm danh buổi đó. Chưa có cột tổng vì chưa đặt tỉ trọng.'),
    h('p', {}, h('button', { type: 'button', class: 'nut phu', onclick: xuat }, 'Tải bảng điểm (CSV, mở bằng Excel)')),
    bang(cot.filter(c => c[0] !== 'Họ lót' && c[0] !== 'Lớp sinh viên').map(c => c[0] === 'Tên' ? 'Họ và tên' : c[0]), ds.map((s, i) => cot.filter(c => c[0] !== 'Họ lót' && c[0] !== 'Lớp sinh viên').map(c => c[0] === 'Tên' ? `${s.ho} ${s.ten}` : o(c[1](s, i)))))];
}

async function thongKe({ kho, kh }) {
  const ds = (await kho.bangDiem()).filter(s => !s.nghi), nh = await nganHang(kh.id), khung = h('div', { 'aria-live': 'polite' });
  const co = kh.buoi.filter(t => t.soCau || t.soCauBT);
  if (!co.length) return [h('h2', {}, 'Thống kê'), h('p', {}, 'Học phần này chưa có quiz hay bài tập làm trên web.')];
  const chon = h('select', { onchange: () => ve() }, co.map(t => h('option', { value: t.so }, `${kh.donVi} ${t.so}. ${t.chuDe}`)));
  const thanh = (n, tong) => { const p = tong ? Math.round(n / tong * 100) : 0; return h('span', { class: 'tl' + (p < 50 ? ' thap' : '') }, `${p}% đúng (${n}/${tong})`, p < 50 ? ', cần giảng kĩ' : ''); };
  const mot = (q, i, dau, ten, N) => { const dem = f => dau.filter(tl => f(chamCau(q, tl[q.id]))).length, H = q.html ? tho : html;
    return h('section', { class: 'cau' }, h('p', { class: 'de' }, h('strong', {}, `${ten} `), H(q.de || '')),
      q.loai === 'dung_sai' ? h('ol', { type: 'a' }, q.y.map((y, j) => h('li', { style: 'margin-bottom:10px' }, H(y), h('br'), thanh(dem(k => k.y[j]), N))))
        : q.loai.startsWith('tu_luan') ? h('p', { class: 'mo' }, `${dau.filter(tl => String(tl[q.id] ?? '').trim()).length}/${N} em có trả lời.`)
          : h('p', {}, thanh(dem(k => k.dung), N))); };
  async function ve() {
    const t = +chon.value, ra = [];
    const nop = ds.filter(s => s.nop[t]?.length), cauQ = nh.filter(q => q.tuan === t);
    if (cauQ.length) ra.push(h('h3', {}, 'Quiz'), h('p', { class: 'mo' }, `${nop.length}/${ds.length} em đã nộp. Tỉ lệ tính theo lần nộp đầu tiên của mỗi em.`), ...(nop.length ? cauQ.map((q, i) => mot(q, i, nop.map(s => s.nop[t][0].tl), `Câu ${i + 1}.`, nop.length)) : []),
      ...cauQ.filter(q => q.loai === 'tu_luan_hoan_thanh').map(q => h('ul', {}, nop.map(s => [s, s.nop[t].map(x => String(x.tl[q.id] ?? '').trim()).filter(Boolean).pop()]).filter(x => x[1]).map(([s, x]) => h('li', { style: 'margin-bottom:8px' }, x, h('span', { class: 'mo nho' }, ` (${s.ho} ${s.ten})`))))));
    const b = kh.buoi.find(x => x.so === t);
    if (b.soCauBT) {
      const cau = Object.values((await noiDungBuoi(kh.id, t)).cau).filter(q => q.an), khoa = (await kho.dapAn(t))?.khoa, lam = ds.filter(s => Object.keys(s.lam[t]?.tl || {}).length);
      ra.push(h('h3', {}, 'Bài tập làm trên web'), h('p', { class: 'mo' }, `${lam.length}/${ds.length} em đã bắt đầu làm.${khoa ? '' : ' Chưa nạp đáp án nên chưa chấm được.'}`),
        ...(khoa && lam.length ? cau.map((q, i) => mot({ ...q, ...khoa[q.id] }, i, lam.map(s => s.lam[t].tl), q.id.replace(/^t\d+-/, 'Bài ') + '.', lam.length)) : []));
    }
    khung.replaceChildren(...ra);
  }
  await ve(); return [h('h2', {}, 'Thống kê'), h('p', {}, h('label', { class: 'hang' }, 'Xem ', chon)), khung];
}

async function danhSach({ kho, lop, that, veLai }) {
  const ds = await kho.danhSach();
  const go = s => { let hoi = false; const n = h('button', { type: 'button', class: 'nut phu be', onclick: async () => {
    if (!hoi) { hoi = true; n.textContent = 'Bấm lần nữa để gỡ'; return; }
    n.disabled = true; try { await kho.goGhep(s.ma); veLai(); } catch (e) { console.error(e); n.disabled = false; n.textContent = 'Chưa gỡ được, thử lại'; }
  } }, 'Gỡ'); return n; };
  const goc = that && kho.khoaLop(), anhEm = that ? kho.lopAnhEm().filter(l => l.L !== goc) : [];
  const doiLop = s => { const n = h('select', { 'aria-label': `Lớp học thực tế của ${s.ho} ${s.ten}`, onchange: async () => {
    n.disabled = true; try { await kho.datHocCung(s.ma, n.value); } catch (e) { console.error(e); n.value = s.hocCung || ''; alert('Chưa lưu được, thử lại.'); } n.disabled = false;
  } }, h('option', { value: '' }, 'Lớp này'), anhEm.map(l => h('option', { value: l.L, selected: l.L === s.hocCung }, l.id))); return n; };
  const coLao = that && !!kho.mon()?.ngonNgu?.includes('lo');
  const oLao = s => h('input', { type: 'checkbox', checked: s.ngonNgu === 'lo', 'aria-label': `Cho ${s.ho} ${s.ten} xem bản tiếng Lào`, onchange: async e => {
    const o = e.target; o.disabled = true; try { await kho.datNgonNgu(s.ma, o.checked ? 'lo' : null); } catch (er) { console.error(er); o.checked = !o.checked; alert('Chưa lưu được, thử lại.'); } o.disabled = false; } });
  return [h('h2', {}, `Danh sách lớp (${lop.siSo})`), h('p', { class: 'mo nho' }, `${lop.truong}. ${lop.hocPhan}.${lop.batDau ? ` Từ ${ngay(lop.batDau)} đến ${ngay(lop.ketThuc)}.` : ''}`, h('br'), lop.lich.split('||').map(x => x.trim()).join(' | ')),
    that && h('p', {}, `${ds.filter(s => s.daGhep).length} em đã đăng nhập. Nếu em nào ghép nhầm hoặc đổi tài khoản, bấm Gỡ để em ấy đăng nhập lại; điểm vẫn giữ.`),
    anhEm.length > 0 && h('p', {}, 'Cột "Học cùng lớp" chỉ dùng cho em đổi hẳn: hạn quiz và lịch mở đáp án của em theo lớp mới, điểm vẫn ở lớp này. Em chỉ thỉnh thoảng học lớp khác thì không cần chọn.'),
    coLao && h('p', {}, 'Đánh dấu cột "Bản tiếng Lào" thì em đó thấy nút chuyển sang tiếng Lào trong học phần này. Các em khác không thấy nút.'),
    bang(['STT', 'MSSV', 'Họ và tên', 'Ngày sinh', 'Lớp sinh viên', 'Khóa', ...(coLao ? ['Bản tiếng Lào'] : []), ...(anhEm.length ? ['Học cùng lớp'] : []), ...(that ? ['Tài khoản Google', ''] : [])],
      ds.map((s, i) => [String(i + 1), s.mssv, `${s.ho} ${s.ten}${s.nghi ? ' (không còn trong danh sách)' : ''}`, ngay(s.ngaySinh), s.lopSV, 'K' + s.khoa, ...(coLao ? [oLao(s)] : []), ...(anhEm.length ? [doiLop(s)] : []), ...(that ? [s.daGhep, s.daGhep && go(s)] : [])])),
    that && nhap(kho, veLai)];
}

let hangDoi = Promise.resolve(); // nhập lần lượt: đáp án và danh sách lớp phụ thuộc nhau
function nhap(kho, veLai) {
  const bao = h('ul', { role: 'status' }), dong = (t, loi) => bao.append(h('li', { class: loi && 'loi' }, t));
  const xuLi = f => async e => {
    const o = e.target, files = [...o.files]; o.disabled = true;
    await (hangDoi = hangDoi.then(async () => { for (const x of files) try { await f(x); } catch (er) { console.error(er); dong(`${x.name}: ${er.code ? 'chưa ghi được lên Firebase (' + er.code + ')' : er.message}`, 1); } }));
    o.disabled = false; o.value = '';
  };
  return h('section', {}, h('h2', {}, 'Nhập dữ liệu'), h('div', { class: 'o' },
    h('label', {}, 'Danh sách lớp (.xlsx của Phòng Đào tạo, chọn được nhiều file)', h('input', { type: 'file', accept: '.xlsx', multiple: true, onchange: xuLi(async x => {
      const l = await docDanhSach(new Uint8Array(await x.arrayBuffer())), r = await kho.nhapLop(l);
      dong(`${l.namHoc}, ${l.id}: ${r.so} sinh viên, ${r.moi ? 'lớp mới' : 'đã cập nhật'}${r.nghi ? `, ${r.nghi} em không còn trong danh sách` : ''}.`);
    }) })),
    h('label', {}, 'Đáp án bài tập (các file trong rieng/dap-an/, chọn được nhiều file)', h('input', { type: 'file', accept: '.json', multiple: true, onchange: xuLi(async x => {
      const m = x.name.match(/^dap-an-([a-z0-9]+)-([1-9]\d?)\.json$/); if (!m) throw new Error('tên file phải có dạng dap-an-<môn>-<buổi>.json');
      const d = JSON.parse(await x.text());
      if (!d.html || !d.khoa || ![...Object.keys(d.html), ...Object.keys(d.khoa), ...Object.keys(d.moRong || {})].every(k => k.startsWith(`t${m[2]}-`))) throw new Error('nội dung file không đúng');
      const n = await kho.napDapAn(m[1], m[2], d); dong(`Đáp án ${m[1]} buổi ${m[2]}: ${Object.keys(d.html).length} lời giải, ${Object.keys(d.khoa).length} đáp án chấm máy, ${Object.keys(d.moRong || {}).length} câu mở trong buổi học, ${n ? `đã chép vào ${n} lớp` : 'sẽ tự chép khi bạn nhập lớp'}.`);
    }) }))), bao, h('button', { type: 'button', class: 'nut phu', onclick: veLai }, 'Tải lại trang này'));
}
