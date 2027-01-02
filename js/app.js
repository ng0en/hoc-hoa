import { chayThu } from './cau-hinh.js';
import { cacMon, monCuaLop, noiDungBuoi, nganHang, cauTuan, cacKi } from './kho-chung.js';
import { trangGV } from './giang-vien.js';
import { trangDiemDanh } from './quet-ma.js';
import { trangTT, buoiCo } from './thuyet-trinh.js';
import { sangISO } from './danh-sach.js';
import { h, tho, so, ngayGio, ngay } from './dom.js';
import { veCau } from './cau.js';
import { chamCau, chamBaiTap, daTraLoi, xao } from './cham.js';
import * as lao from './lao.js';
import { quizNhanBai, quizCongBo, quizHetHan, daMoDapAn } from './cai-dat.js';

export const TEN_WEB = 'Hoá học ĐHSP';
const chinh = document.getElementById('chinh'), dau = document.getElementById('dau'), chan = document.getElementById('chan');
let kho, sauKhiGan = [], huyTheoDoi = null;
const M = () => kho.mon();                                   // học phần của lớp đang xem
const dv = () => M()?.donVi || 'Tuần', dvt = () => dv().toLowerCase();
const buoi = t => M()?.buoi.find(b => b.so === +t);
const coQuiz = () => !!M()?.buoi.some(b => b.soCau);
const tenLop = () => { const l = kho.lopDangXem(); return l ? `Lớp ${l.id}, năm học ${l.nam}` : ''; };
const LOAI_BUOI = { 'tham-quan': 'Tham quan', 'thuc-hanh': 'Thực hành', 'thuyet-trinh': 'Thuyết trình', 'on-tap': 'Ôn tập và kiểm tra' };

function veDau(trang) {
  const m = (d, t, k) => h('a', { href: d, 'aria-current': trang === k && 'page' }, t), tt = kho.trangThai(), trong = !CAN_VAO.includes(tt.loai);
  dau.replaceChildren(h('div', { class: 'dau-trong' }, h('a', { class: 'ten-web', href: '#/' }, TEN_WEB),
    trong && h('nav', { class: 'chinh', 'aria-label': 'Mục chính' }, m('#/', 'Môn học', 'nha'), M() && m('#/mon', M().ten, 'mon'), M() && coQuiz() && m('#/on-tap', 'Ôn tập', 'on'), M()?.thuyetTrinh && m('#/thuyet-trinh', 'Thuyết trình', 'tt'),
      tt.loai === 'sv' && M() ? m('#/diem-danh', 'Điểm danh', 'dd') : null, tt.laGV ? m('#/giang-vien', 'Giảng viên', 'gv') : null), trong && ['mon', 'tt'].includes(trang) && coLao() && h('button', { type: 'button', class: 'nut phu be doi-tieng', lang: lao.dangBat() ? 'vi' : 'lo', onclick: doiTieng }, lao.dangBat() ? 'Tiếng Việt' : 'ພາສາລາວ')));
  chan.replaceChildren(...(tt.email ? [h('p', {}, tt.ten ? `${tt.ten}, ` : '', tt.email), h('button', { type: 'button', class: 'nut phu be', onclick: () => kho.dangXuat() }, 'Đăng xuất')] : []));
}
// Bản tiếng Lào: học phần có bản dịch, và người xem là giảng viên hoặc sinh viên được bật.
const coLao = () => !!M()?.ngonNgu?.includes('lo') && kho.coLao();
async function doiTieng() { lao.chon(!lao.dangBat()); const k = scrollY / document.documentElement.scrollHeight; await dinhTuyen(); scrollTo(0, k * document.documentElement.scrollHeight); }
const CAN_VAO = ['chua-dang-nhap', 'chua-ghep'];

// ---------- Đăng nhập ----------
function trangDangNhap() {
  const bao = h('p', { class: 'loi', role: 'alert' });
  // Google chặn đăng nhập trong trình duyệt nhúng của Zalo, Facebook, Messenger, Instagram.
  const nhung = /Zalo|FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(navigator.userAgent);
  const nut = h('button', { type: 'button', class: 'nut', onclick: async () => {
    bao.textContent = ''; nut.disabled = true;
    try { await kho.dangNhap(); } catch (e) {
      console.error(e); nut.disabled = false;
      bao.textContent = { 'auth/popup-blocked': 'Trình duyệt đã chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi bấm lại.', 'auth/popup-closed-by-user': 'Cửa sổ đăng nhập đã đóng trước khi xong. Bấm lại để thử.', 'auth/cancelled-popup-request': '',
        'auth/network-request-failed': 'Không có mạng. Kiểm tra kết nối rồi bấm lại.', 'auth/unauthorized-domain': 'Địa chỉ web này chưa được thêm vào Firebase (Authentication, mục Authorized domains).' }[e.code] ?? `Chưa đăng nhập được (${e.code || 'lỗi lạ'}). Thử lại sau.`;
    }
  } }, 'Đăng nhập bằng Google');
  return h('div', { class: 'quiz' }, h('h1', {}, 'Học, luyện tập và điểm danh ở một nơi'), h('p', {}, 'Đăng nhập bằng tài khoản Google cá nhân. Lần đầu em nhập thêm MSSV và ngày sinh; web sẽ tự hiện các môn em đang học.'),
    nhung && h('div', { class: 'bao' }, h('p', {}, 'Em đang mở web bên trong một ứng dụng khác nên Google sẽ không cho đăng nhập. Bấm nút menu của ứng dụng, chọn mở bằng Chrome hoặc Safari.')), nut, bao);
}
function trangGhep() {
  const bao = h('p', { class: 'loi', role: 'alert' }), o1 = h('input', { type: 'text', autocomplete: 'off', inputmode: 'decimal', placeholder: '52.01.106.000' }), o2 = h('input', { type: 'text', autocomplete: 'bday', placeholder: '25/01/2008' });
  const nut = h('button', { class: 'nut' }, 'Xác nhận');
  return h('form', { class: 'quiz', onsubmit: async e => {
    e.preventDefault(); const ns = sangISO(o2.value);
    if (!o1.value.trim()) { bao.textContent = 'Nhập MSSV của em.'; o1.focus(); return; }
    if (!ns) { bao.textContent = 'Nhập ngày sinh theo dạng ngày/tháng/năm, ví dụ 25/01/2008.'; o2.focus(); return; }
    bao.textContent = ''; nut.disabled = true;
    try { if (await kho.ghep(o1.value, ns)) return dinhTuyen(); bao.textContent = 'Không ghép được. Kiểm tra lại MSSV và ngày sinh; nếu đã đúng, có thể em chưa có trong danh sách lớp hoặc MSSV này đã ghép với tài khoản khác. Báo giảng viên để được gỡ.'; }
    catch (er) { console.error(er); bao.textContent = 'Chưa kết nối được. Kiểm tra mạng rồi thử lại.'; }
    nut.disabled = false;
  } }, h('h1', {}, 'Em là ai trong danh sách lớp?'), h('p', {}, `Tài khoản ${kho.trangThai().email} sẽ gắn với MSSV này từ nay về sau.`), h('div', { class: 'o' }, h('label', {}, 'MSSV', o1), h('label', {}, 'Ngày sinh', o2)), h('p', {}), nut, bao);
}

// ---------- Dữ liệu dẫn xuất ----------
const caoNhat = ds => ds.reduce((a, b) => b.diem > a.diem ? b : a);
// Câu sai chỉ vào sổ sau khi quiz buổi đó đã công bố đáp án, để không lộ câu nào sai giữa các lần làm.
async function capNhatSoSai(cd) {
  const nh = await nganHang(M().id);
  return kho.suaSV(d => {
    for (const [t, ds] of Object.entries(d.nop)) {
      if (!cd[t] || !quizCongBo(cd[t], ds.length)) continue;
      for (const q of nh) if (q.tuan === +t && q.loai !== 'tu_luan_hoan_thanh' && !d.sai[q.id]
        && ds.some(n => !chamCau(q, n.tl[q.id]).dung)) d.sai[q.id] = { lien: 0, xong: false };
    }
  });
}
const conSai = d => Object.keys(d.sai).filter(k => !d.sai[k].xong);

// ---------- Trang các môn: mỗi lớp học phần của kì là một thẻ ----------
async function trangMon() {
  const ki = cacKi(kho.danhMuc()), laSV = kho.trangThai().loai === 'sv', khung = h('div');
  if (!ki.length) return [h('h1', {}, 'Chưa có lớp nào'), h('p', {}, laSV ? 'Tài khoản đã ghép nhưng em không còn trong danh sách lớp nào. Báo giảng viên kiểm tra giúp.' : 'Vào mục Giảng viên để nhập danh sách lớp.')];
  const chon = h('select', { onchange: () => ve() }, ki.map((k, i) => h('option', { value: i }, k.ten)));
  async function ve() {
    const k = ki[chon.value], the = await Promise.all(k.lop.map(async l => ({ l, m: await monCuaLop(l) })));
    khung.replaceChildren(h('ol', { class: 'tuan-ds' }, the.sort((a, b) => (a.m?.ten || '').localeCompare(b.m?.ten || '', 'vi') || a.l.id.localeCompare(b.l.id)).map(({ l, m }, i) =>
      h('li', { class: 'tuan-the mon-the', 'data-tuan': i % 4 + 1 }, h('div', {},
        h('h2', {}, m ? m.ten : l.hocPhan), h('p', { class: 'mo' }, m ? m.moTa : 'Học phần này chưa có nội dung trên web.'),
        h('dl', {}, h('dt', {}, 'Lớp'), h('dd', {}, l.id, laSV ? '' : ` (${l.siSo} sinh viên)`), l.batDau && [h('dt', {}, 'Thời gian'), h('dd', {}, `${ngay(l.batDau)} đến ${ngay(l.ketThuc)}`)],
          l.lich && [h('dt', {}, 'Lịch học'), h('dd', {}, l.lich.split('||')[0].split(',').slice(0, 2).join(', '))]),
        m && h('a', { class: 'nut be', href: `#/mon/${l.nam}/${l.id}` }, 'Vào học'))))));
  }
  await ve();
  return [h('h1', {}, laSV ? 'Các môn của em' : 'Các lớp học phần'), ki.length > 1 ? h('label', { class: 'hang' }, 'Học kì ', chon) : h('p', { class: 'mo' }, ki[0].ten), khung];
}

// ---------- Trang chủ của một môn ----------
async function trangChu() {
  const kh = M(), cd = await kho.caiDat();
  const d = coQuiz() ? await capNhatSoSai(cd) : kho.sv(), nSai = conSai(d).length;
  const nhac = kh.buoi.filter(t => { const c = cd[t.so]; return t.soCau && c.quizHan && quizNhanBai(c, 0) && !(d.nop[t.so] || []).length; })
    .sort((a, b) => Date.parse(cd[a.so].quizHan) - Date.parse(cd[b.so].quizHan))[0];
  return [h('h1', {}, kh.ten), h('p', { class: 'mo' }, tenLop()),
    nhac && h('div', { class: 'bao' }, h('p', {}, `Quiz ${dvt()} ${nhac.so} đóng lúc ${ngayGio(cd[nhac.so].quizHan)}. `, h('a', { href: `#/quiz/${nhac.so}` }, 'Làm quiz'))),
    nSai > 0 && h('div', { class: 'bao' }, h('p', {}, `Sổ câu sai còn ${nSai} câu. `, h('a', { href: '#/on-tap/so-sai' }, 'Làm lại'))),
    h('ol', { class: 'tuan-ds' }, kh.buoi.map(t => {
      const c = cd[t.so], nop = d.nop[t.so] || [], doc = Object.keys(d.doc).filter(k => k.startsWith(t.so + '/')).length;
      const pt = t.coLiThuyet ? Math.min(100, Math.round(doc / t.soMuc * 100)) : 0, lam = Object.values(d.lam[t.so]?.tl || {}).filter(x => x !== null && x !== '').length;
      return h('li', { class: 'tuan-the', 'data-tuan': (t.so - 1) % 4 + 1 },
        h('div', { class: 'ong', role: 'img', 'aria-label': `Đã đọc ${pt}%` }, h('i', { style: `height:${pt}%` })),
        h('div', {}, h('h2', {}, `${dv()} ${t.so}. ${t.chuDe}`), t.cauHoi && h('p', { class: 'mo' }, t.cauHoi),
          h('dl', {}, c.ngayHoc && [h('dt', {}, 'Buổi học'), h('dd', {}, ngay(c.ngayHoc))],
            LOAI_BUOI[t.loai] ? [h('dt', {}, 'Hình thức'), h('dd', {}, LOAI_BUOI[t.loai])] : [h('dt', {}, 'Lí thuyết'), h('dd', {}, t.coLiThuyet ? `đã đọc ${doc}/${t.soMuc} mục` : 'đang soạn')],
            t.soCauBT ? [h('dt', {}, 'Bài tập'), h('dd', {}, `đã làm ${lam}/${t.soCauBT} câu${daMoDapAn(c) ? ', đã mở đáp án' : ''}`)] : null,
            t.soCau ? [h('dt', {}, 'Quiz'), h('dd', {}, nop.length ? `${so(caoNhat(nop).diem)}/${t.soCau} điểm` : !c.quizMo ? 'chưa mở' : quizHetHan(c) ? 'đã đóng' : c.quizHan ? `đóng lúc ${ngayGio(c.quizHan)}` : 'đang mở')] : null),
          h('div', { class: 'hang' }, t.coLiThuyet && h('a', { class: 'nut be', href: `#/tuan/${t.so}` }, 'Đọc bài'),
            M().thuyetTrinh && buoiCo(M().thuyetTrinh, t.so) ? h('a', { class: 'nut be phu', href: '#/thuyet-trinh' }, 'Nộp slide, đặt câu hỏi') : null,
            t.soCau ? h('a', { class: 'nut be' + (t.coLiThuyet ? ' phu' : ''), href: `#/quiz/${t.so}` }, 'Quiz') : null,
            t.soBai ? h('a', { class: 'nut be phu', href: `#/tuan/${t.so}/bai-tap` }, 'Bài tập') : null)));
    }))];
}

// ---------- Trang đọc ----------
const LOAI = { 'cau-chuyen': 'Câu chuyện', 'li-thuyet': 'Lí thuyết', meo: 'Dành cho người dạy', 'thi-nghiem': 'Thí nghiệm' };
// Công cụ riêng của từng môn, dùng được trong mọi bài: chỉ tải khi bài có dùng.
const CONG_CU = { '[data-mo-phong^="vlvc-"]': () => import('./mon/vlvc/cong-cu.js').then(m => m.ganMoPhong), '[data-mo-phong="pho-rut-gon"]': () => import('./mon/pho/rut-gon.js').then(m => m.ganMoPhong),
  '[data-mo-phong^="pho-mp-"]': () => import('./mon/pho/mo-phong.js').then(m => m.ganMP),
  '[data-mo-phong^="pho-do-"]': () => import('./mon/pho/pho-do.js').then(m => m.ganPhoDo),
  '[data-mo-phong]:not([data-mo-phong^="vlvc-"]):not([data-mo-phong^="pho-"])': () => import('./mon/hdc2/mo-phong.js').then(m => m.ganMoPhong), '[data-3d]': () => import('./mon/pho/gan.js').then(m => m.ganHinh) };
function ganCongCu(goc) { for (const [s, tai] of Object.entries(CONG_CU)) if (goc.querySelector(s)) tai().then(f => f(goc)).catch(console.error); }

// Thay các ô <div data-cau> bằng câu hỏi làm được ngay.
//  - Ví dụ, tự kiểm tra (đáp án công khai): bấm Kiểm tra là biết đúng sai, web ghi lại số lần thử.
//  - Bài tập (q.an): tự lưu câu trả lời; đáp án và điểm chỉ hiện khi giảng viên đã mở (khoa khác null).
function ganCau(goc, t, nd, khoa, trangThaiLuu) {
  const tl = { ...(kho.sv().lam[t]?.tl || {}) }; let hen = null, dangLuu = Promise.resolve();
  const luu = () => { clearTimeout(hen); hen = setTimeout(() => { trangThaiLuu('Đang lưu…');
    dangLuu = dangLuu.then(() => kho.luuBaiLam(t, { ...tl })).then(() => trangThaiLuu('Đã lưu bài làm.'), e => { console.error(e); trangThaiLuu(e.message || 'Chưa lưu được bài làm. Kiểm tra mạng.', true); }); }, 1500); };
  goc.querySelectorAll('[data-cau]').forEach(o => {
    const q = nd.cau[o.dataset.cau]; if (!q) return;
    if (q.an) {
      const k = khoa?.[q.id];
      o.replaceWith(veCau(k ? { ...q, ...k } : q, { tl: tl[q.id], khoa: !!khoa, hien: !!k, doi: v => { tl[q.id] = v; luu(); } }));
    } else {
      const khung = h('div', { class: 'vd-tt' });
      const ve = (traLoi, hien) => { let moi = traLoi; const bao = h('span', { class: 'loi', role: 'alert' });
        khung.replaceChildren(veCau(q, { tl: traLoi, khoa: hien, hien, doi: v => { moi = v; } }), hien
          ? h('button', { type: 'button', class: 'nut phu be', onclick: () => ve(undefined, false) }, 'Làm lại')
          : h('div', { class: 'hang' }, h('button', { type: 'button', class: 'nut be', onclick: () => {
            if (!daTraLoi(q, moi)) { bao.textContent = 'Em trả lời đủ rồi hãy kiểm tra.'; return; }
            const dung = chamCau(q, moi).dung; kho.suaSV(d => { const c = d.vd[q.id] || { lan: 0, dung: false }; d.vd[q.id] = { lan: Math.min(99, c.lan + 1), dung: c.dung || dung }; });
            ve(moi, true); } }, 'Kiểm tra'), bao)); };
      ve(undefined, false); o.replaceWith(khung);
    }
  });
}

function veBai(b, da, c) {
  const tt = kho.sv().bai[b.id];
  const nut = (k, t) => { const n = h('button', { type: 'button', class: 'nut phu be', 'aria-pressed': String(tt === k), 'data-k': k, onclick: () => {
    const moi = kho.suaSV(d => { d.bai[b.id] === k ? delete d.bai[b.id] : d.bai[b.id] = k; }).bai[b.id];
    n.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === moi)));
  } }, t); return n; };
  return h('article', { class: 'bai', id: b.id },
    h('div', { class: 'bai-dau' }, h('h3', {}, b.tl ? `Thảo luận ${b.ma}` : `Bài ${b.ma}`, b.ten ? ['. ', tho(b.ten)] : null), b.muc && h('span', { class: 'muc-do' }, `mức ${b.muc}`)),
    tho(b.html), !b.tl && !b.cau && h('div', { class: 'hang' }, nut('xong', 'Đã làm'), nut('chua', 'Chưa chắc')),
    b.kin ? h('div', { 'data-mo-loi': b.id }) : da?.html?.[b.id] ? h('details', {}, h('summary', {}, 'Xem lời giải'), tho(da.html[b.id]))
      : h('p', { class: 'khoa' }, c.dapAn === 'mo_theo_lich' && c.dapAnTu && !daMoDapAn(c) ? `Đáp án mở lúc ${ngayGio(c.dapAnTu)}.` : 'Đáp án mở khi giảng viên cho phép.'));
}
// Lời giải câu đào sâu, thảo luận: sinh viên thấy ngay khi giảng viên mở, không cần tải lại trang.
// Trang của giảng viên cũng không tự hiện lời giải, vì trang này thường đang được chiếu.
function ganMoLoi(goc, t) {
  if (!goc.querySelector('[data-mo-loi]')) return () => {};
  const gv = kho.trangThai().laGV; let mo = {}, kin = null;
  const ve = () => goc.querySelectorAll('[data-mo-loi]').forEach(o => {
    const id = o.dataset.moLoi, html = mo[id], tt = `${!!html}${!!kin}`; if (o.dataset.tt === tt) return; o.dataset.tt = tt; o.className = 'mo-loi';
    const bao = h('span', { class: 'loi', role: 'alert' }), dat = x => async e => { e.target.disabled = true; bao.textContent = ''; try { await kho.datMoCau(t, id, x); mo = { ...mo }; if (x) mo[id] = x; else delete mo[id]; ve(); } catch (er) { console.error(er); e.target.disabled = false; bao.textContent = 'Chưa lưu được. Kiểm tra mạng rồi bấm lại.'; } };
    const nut = (x, f, lop) => h('button', { type: 'button', class: 'nut be ' + lop, onclick: f }, x);
    o.replaceChildren(...[html ? h('details', { open: true }, h('summary', {}, 'Lời giải'), tho(html)) : !gv && h('p', { class: 'khoa' }, 'Lời giải được mở trong buổi học.'),
      gv && h('div', { class: 'hang' }, html ? nut('Đóng lại với lớp', dat(null), 'phu') : kin?.[id] ? nut('Mở lời giải cho lớp', dat(kin[id]), '') : h('span', { class: 'mo nho' }, kin ? 'Chưa có lời giải câu này. Nạp lại file đáp án ở trang Giảng viên.' : 'Đang tải…'), bao)].filter(Boolean));
  });
  huyTheoDoi?.(); huyTheoDoi = kho.theoDoiMoCau(t, d => { mo = d; ve(); });
  if (gv) kho.cauKin(t).then(d => { kin = d; ve(); }, e => { console.error(e); kin = {}; ve(); });
  ve(); return ve;
}
async function trangDoc(t, p) {
  if (!buoi(t)?.coLiThuyet) return h('div', {}, h('h1', {}, `${dv()} ${t}`), h('p', {}, 'Bài này đang được soạn.'), h('a', { class: 'nut', href: '#/mon' }, 'Về trang môn học'));
  const [nd, cd] = [await (lao.dangBat() ? lao.noiDung : noiDungBuoi)(M().id, t), await kho.caiDat()];
  const da = lao.dapAn(daMoDapAn(cd[t]) || kho.trangThai().laGV ? await kho.dapAn(t) : null), daMo = daMoDapAn(cd[t]);
  chinh.dataset.tuan = (t - 1) % 4 + 1;
  const ds = [{ so: null, ten: 'Mở đầu' }, ...nd.phan], baiTap = p === 'bai-tap';
  const i = baiTap ? -1 : Math.max(0, ds.findIndex(x => x.so === (p || null))), ph = ds[i];
  const duong = x => `#/tuan/${t}${x.so ? '/' + x.so : ''}`, nhan = x => [/^\d/.test(x.so || '') ? x.so + '. ' : '', tho(x.ten)];
  const tatCaBai = nd.phan.flatMap(x => x.muc).flatMap(m => m.bai || []), cauAn = Object.values(nd.cau).filter(q => q.an);
  const ml = h('details', { open: matchMedia('(min-width:900px)').matches }, h('summary', {}, `Mục lục ${dvt()} ${t}`),
    h('ol', {}, ds.map(x => h('li', {}, h('a', { href: duong(x), 'aria-current': x === ph && 'page' }, nhan(x)))),
      tatCaBai.length ? h('li', {}, h('a', { href: `#/tuan/${t}/bai-tap`, 'aria-current': baiTap && 'page' }, 'Tất cả bài tập')) : null, buoi(t).soCau ? h('li', {}, h('a', { href: `#/quiz/${t}` }, `Quiz ${dvt()} ${t}`)) : null));
  // Dòng trạng thái của bài tập làm trên web.
  const luuBao = h('p', { class: 'mo nho luu-bao', role: 'status' }), trangThaiLuu = (chu, loi) => { luuBao.textContent = chu; luuBao.classList.toggle('loi', !!loi); };
  const tongKet = () => { if (!cauAn.length) return null; const r = chamBaiTap(cauAn, daMo ? da?.khoa : null, kho.sv().lam[t]?.tl);
    return h('div', { class: 'bao' }, h('p', {}, daMo ? `Đáp án đã mở, bài làm đã khoá. Em đã làm ${r.daLam}/${r.tong} câu${r.toiDa ? `; phần chấm máy: ${so(r.diem ?? 0)}/${r.toiDa} điểm` : ''}.`
      : `Bài tập làm ngay trên web: câu trả lời tự lưu, sửa được cho tới khi giảng viên mở đáp án. Em đã làm ${r.daLam}/${r.tong} câu.`)); };
  let than, veLoi = () => {};
  if (baiTap) {
    const bai = tatCaBai.filter(b => !b.tl), khung = h('div', { 'aria-live': 'polite' }), coMuc = bai.some(b => b.muc);
    const loc = h('select', { onchange: () => ve() }, [['', 'Mọi bài'], ...(coMuc ? [['1', 'Mức 1: áp dụng trực tiếp'], ['2', 'Mức 2: kết hợp hai bước'], ['3', 'Mức 3: bài toán thực tế'], ['4', 'Mức 4: nâng cao']] : []),
      ...(bai.some(b => !b.cau) ? [['chua', 'Bài đánh dấu chưa chắc'], ['moi', 'Bài chưa đánh dấu']] : [])].map(([v, x]) => h('option', { value: v }, x)));
    const ve = () => { const tt = kho.sv().bai, v = loc.value, r = bai.filter(b => !v || (v === 'chua' ? tt[b.id] === 'chua' : v === 'moi' ? !b.cau && !tt[b.id] : b.muc === +v));
      khung.replaceChildren(h('p', { class: 'mo nho' }, `${r.length} bài`), ...r.map(b => veBai(b, da, cd[t]))); ganCau(khung, t, nd, daMo ? da?.khoa : null, trangThaiLuu); ganCongCu(khung); veLoi(); };
    ve(); than = [h('h1', {}, `Bài tập ${dvt()} ${t}`), tongKet(), h('label', { class: 'hang', style: 'font-family:var(--ui)' }, 'Hiện ', loc), khung, luuBao];
  } else if (!ph.so) than = [h('h1', {}, nd.tieuDe), tho(nd.moDau)];
  else than = [h('h1', {}, nhan(ph)), ph.muc.some(m => (m.bai || []).some(b => b.cau)) ? tongKet() : null, ph.muc.map(m => {
    const k = `${t}/${m.ma}`, doc = !!kho.sv().doc[k];
    const n = h('button', { type: 'button', class: 'nut phu be', 'aria-pressed': String(doc), onclick: () => { const x = !!kho.suaSV(d => { d.doc[k] ? delete d.doc[k] : d.doc[k] = 1; }).doc[k]; n.setAttribute('aria-pressed', String(x)); n.textContent = x ? '✓ Đã đọc' : 'Đánh dấu đã đọc'; } }, doc ? '✓ Đã đọc' : 'Đánh dấu đã đọc');
    return h('section', { class: 'muc ' + m.loai }, LOAI[m.loai] && m.ten && h('p', { class: 'nhan' }, `${m.ma} ${LOAI[m.loai]}`),
      m.ten && h('h2', {}, LOAI[m.loai] ? tho(m.ten.replace(/^(Câu chuyện|Lí thuyết): (.)/, (_, a, c) => c.toUpperCase())) : [/^\d/.test(m.ma) ? m.ma + ' ' : '', tho(m.ten)]),
      tho(m.html), (m.bai || []).map(b => veBai(b, da, cd[t])), !['tham-khao', 'bai-tap'].includes(m.loai) && h('p', { class: 'da-doc' }, n));
  }), luuBao];
  const tr = ds[i - 1], s = ds[i + 1];
  const trang = h('div', { class: 'doc-luoi' }, h('nav', { class: 'muc-luc', 'aria-label': 'Mục lục' }, ml), h('div', { class: 'noi-dung' }, than,
    !baiTap && h('div', { class: 'truoc-sau' }, tr ? h('a', { class: 'nut phu', href: duong(tr) }, '← Phần trước') : h('span'), s ? h('a', { class: 'nut', href: duong(s) }, 'Phần sau →') : buoi(t).soCau ? h('a', { class: 'nut', href: `#/quiz/${t}` }, 'Làm quiz') : h('a', { class: 'nut', href: '#/mon' }, 'Về trang môn học'))));
  if (!baiTap) { ganCau(trang, t, nd, daMo ? da?.khoa : null, trangThaiLuu); sauKhiGan.push(() => ganCongCu(trang)); }
  sauKhiGan.push(() => { if (trang.isConnected) veLoi = ganMoLoi(trang, t); });
  return trang;
}

// ---------- Quiz ----------
async function trangQuiz(t) {
  const [cau, cd] = [await cauTuan(M().id, t), await kho.caiDat()];
  chinh.dataset.tuan = (t - 1) % 4 + 1;
  const c = cd[t], tuan = buoi(t), khung = h('div', { class: 'quiz' });
  if (!cau.length) return h('p', {}, `${dv()} này không có quiz. `, h('a', { href: '#/mon' }, 'Về trang môn học'));
  const d0 = () => kho.sv(), nop = () => d0().nop[t] || [];
  const dauTrang = () => [h('h1', {}, `Quiz ${dvt()} ${t}: ${tuan.chuDe}`), h('p', { class: 'mo' }, tuan.coLiThuyet ? `Em đọc lí thuyết ${dvt()} này trên web trước khi làm. ` : '', tuan.doc ? `Đọc thêm, không bắt buộc: ${tuan.doc}. ` : '', c.quizHan ? `Đóng lúc ${ngayGio(c.quizHan)}. ` : '', `Được nộp ${c.quizLan} lần, lấy điểm cao nhất.`)];

  function ketQua(moiNop) {
    const ds = nop(), n = ds.length, con = c.quizLan - n, cb = quizCongBo(c, n);
    const tot = n ? caoNhat(ds) : null;
    khung.replaceChildren(...dauTrang(),
      tot ? h('div', { class: 'cau', role: 'status' }, h('p', { class: 'mo' }, moiNop ? 'Đã nộp. Điểm cao nhất của em:' : 'Điểm cao nhất của em:'), h('p', { class: 'diem' }, `${so(tot.diem)}/${tot.toiDa}`),
        h('p', { class: 'mo' }, ds.map((x, i) => `Lần ${i + 1}: ${so(x.diem)}`).join(' · ')),
        !cb && h('p', {}, c.quizHan ? 'Đáp án và giải thích hiện sau hạn nộp.' : `Đáp án và giải thích hiện khi em dùng hết ${c.quizLan} lần làm.`),
        quizNhanBai(c, n) && h('button', { type: 'button', class: 'nut', onclick: () => { lam(); scrollTo(0, 0); } }, `Làm lại (còn ${con} lần)`))
        : h('div', { class: 'bao' }, h('p', {}, !c.quizMo ? 'Quiz này chưa mở.' : 'Quiz đã hết hạn nộp và em chưa nộp bài. Em vẫn xem được đáp án để ôn.')),
      ...(cb && (tot || quizHetHan(c)) ? [h('h2', {}, tot ? 'Bài làm điểm cao nhất và giải thích' : 'Đáp án và giải thích'), ...cau.map((q, i) => veCau(q, { stt: i + 1, tl: tot?.tl[q.id], khoa: true, hien: true }))] : []));
  }
  function lam() {
    let nh = d0().nhap[t];
    if (!nh) nh = kho.suaSV(d => { d.nhap[t] = { tl: {}, thuTu: Object.fromEntries(cau.filter(q => q.phuong_an).map(q => [q.id, xao(q.phuong_an.length)])) }; }).nhap[t];
    const tl = { ...nh.tl }, bao = h('p', { class: 'loi', role: 'alert' });
    const thieu = () => cau.map((q, i) => daTraLoi(q, tl[q.id]) ? 0 : i + 1).filter(Boolean);
    let hoi = false;
    const nut = h('button', { type: 'button', class: 'nut', onclick: async () => {
      if (!quizNhanBai(c, nop().length)) { ketQua(); return; }
      const m = thieu();
      if (m.length && !hoi) { hoi = true; bao.textContent = `Còn câu ${m.join(', ')} chưa trả lời đủ. Bấm lần nữa nếu em vẫn muốn nộp.`; nut.textContent = 'Vẫn nộp'; return; }
      nut.disabled = true; nut.textContent = 'Đang nộp…'; bao.textContent = '';
      try { await kho.nopBai(t, tl); } catch (e) { console.error(e.cause || e); nut.disabled = false; nut.textContent = 'Nộp bài'; bao.textContent = e.message; return; }
      ketQua(true); scrollTo(0, 0); chinh.focus({ preventScroll: true });
    } }, 'Nộp bài');
    khung.replaceChildren(...dauTrang(), ...cau.map((q, i) => veCau(q, { stt: i + 1, tl: tl[q.id], thuTu: nh.thuTu[q.id], doi: v => { tl[q.id] = v; hoi = false; bao.textContent = ''; nut.textContent = 'Nộp bài'; kho.suaSV(d => { d.nhap[t].tl = tl; }); } })),
      bao, h('div', { class: 'hang' }, nut, h('span', { class: 'mo nho' }, 'Bài làm dở được tự lưu trên máy này.')));
  }
  const n = nop().length;
  quizNhanBai(c, n) && (!n || d0().nhap[t]) ? lam() : ketQua();
  return khung;
}

// ---------- Ôn tập ----------
async function trangOn(che) {
  const [cd, nh] = [await kho.caiDat(), await nganHang(M().id)];
  let d = await capNhatSoSai(cd);
  const khung = h('div', { class: 'quiz' });
  const daQua = nh.filter(q => q.loai !== 'tu_luan_hoan_thanh' && cd[q.tuan] && quizCongBo(cd[q.tuan], (d.nop[q.tuan] || []).length));
  if (!che) return khung.append(h('h1', {}, `Ôn tập ${M().ten}`),
    h('h2', {}, 'Sổ câu sai'), h('p', {}, conSai(d).length ? `Còn ${conSai(d).length} câu. Làm đúng một câu 2 lần liên tiếp thì câu đó rời sổ.` : 'Chưa có câu nào. Câu làm sai trong quiz sẽ vào đây sau khi quiz công bố đáp án.'),
    conSai(d).length ? h('a', { class: 'nut', href: '#/on-tap/so-sai' }, 'Làm lại câu sai') : '',
    h('h2', {}, 'Ôn tổng hợp'), h('p', {}, daQua.length ? `Rút ngẫu nhiên 10 câu từ ${new Set(daQua.map(q => q.tuan)).size} ${dvt()} đã công bố đáp án.` : 'Mở khi có ít nhất một quiz đã công bố đáp án.'),
    daQua.length ? h('a', { class: 'nut', href: '#/on-tap/tong-hop' }, 'Bắt đầu ôn') : ''), khung;

  const soSai = che === 'so-sai', nguon = soSai ? nh.filter(q => conSai(d).includes(q.id)) : daQua;
  const ds = xao(nguon.length).slice(0, 10).map(i => nguon[i]); let i = 0, dung = 0;
  const ve = () => {
    const q = ds[i], tieuDe = h('h1', {}, soSai ? 'Sổ câu sai' : 'Ôn tổng hợp');
    if (!q) return khung.replaceChildren(tieuDe, h('p', {}, ds.length ? `Xong lượt này: đúng ${dung}/${ds.length} câu.${soSai ? ` Sổ còn ${conSai(kho.sv()).length} câu.` : ''}` : 'Không có câu nào để làm.'), h('a', { class: 'nut', href: '#/on-tap' }, 'Về trang ôn tập'));
    let tl; const thuTu = q.phuong_an && xao(q.phuong_an.length);
    khung.dataset.tuan = (q.tuan - 1) % 4 + 1;
    const bao = h('p', { class: 'loi', role: 'alert' });
    khung.replaceChildren(tieuDe, h('p', { class: 'mo' }, `Câu ${i + 1}/${ds.length}, ${dvt()} ${q.tuan}`), veCau(q, { thuTu, doi: v => { tl = v; } }), bao,
      h('button', { type: 'button', class: 'nut', onclick: () => {
        if (!daTraLoi(q, tl)) { bao.textContent = 'Em trả lời đủ rồi hãy kiểm tra.'; return; }
        const ok = chamCau(q, tl).dung; if (ok) dung++;
        const moi = kho.suaSV(x => { const s = x.sai[q.id]; if (s && !s.xong) { s.lien = ok ? s.lien + 1 : 0; s.xong = s.lien >= 2; } else if (!ok) x.sai[q.id] = { lien: 0, xong: false }; }).sai[q.id];
        const tiep = h('button', { type: 'button', class: 'nut', onclick: () => { i++; ve(); scrollTo(0, 0); } }, i + 1 < ds.length ? 'Câu tiếp' : 'Kết thúc');
        khung.replaceChildren(tieuDe, h('p', { class: 'mo' }, `Câu ${i + 1}/${ds.length}, ${dvt()} ${q.tuan}`), veCau(q, { thuTu, tl, khoa: true, hien: true }),
          moi && h('p', { role: 'status' }, moi.xong ? 'Câu này đã rời sổ câu sai.' : ok ? 'Đúng thêm một lần nữa thì câu này rời sổ.' : 'Câu này nằm trong sổ câu sai.') || '', tiep); tiep.focus();
      } }, 'Kiểm tra'));
  };
  ve(); return khung;
}

// ---------- Định tuyến ----------
let luot = 0;
async function dinhTuyen() {
  const l = ++luot, [, a, b, c] = location.hash.split('/');
  delete chinh.dataset.tuan; sauKhiGan = []; huyTheoDoi?.(); huyTheoDoi = null;
  let ra;
  try {
    const t = +b, loai = kho.trangThai().loai, laGV = kho.trangThai().laGV, ve = () => veDau({ mon: 'mon', tuan: 'mon', quiz: 'mon', 'on-tap': 'on', 'thuyet-trinh': 'tt', 'giang-vien': 'gv', 'diem-danh': 'dd' }[a] || (a ? '' : 'nha'));
    // #/mon/<năm học>/<mã lớp>: chọn lớp rồi vào trang môn.
    if (a === 'mon' && b && c && !CAN_VAO.includes(loai)) { await kho.chonLop(b, c); history.replaceState(null, '', location.pathname + location.search + '#/mon'); }
    await lao.dat(['mon', 'tuan', 'quiz', 'on-tap', 'diem-danh', 'thuyet-trinh'].includes(a) && !CAN_VAO.includes(loai) && coLao() && lao.laChon() ? M().id : null);
    ve();
    const canLop = h('div', {}, h('h1', {}, 'Chọn môn học trước'), h('a', { class: 'nut', href: '#/' }, 'Xem các môn'));
    ra = loai === 'chua-dang-nhap' ? trangDangNhap() : loai === 'chua-ghep' ? trangGhep()
      : a === 'giang-vien' && laGV ? await trangGV(kho, b, dinhTuyen)
      : !a ? await trangMon()
      : !M() ? canLop
      : a === 'mon' ? await trangChu() : a === 'tuan' && buoi(t) ? await trangDoc(t, c) : a === 'quiz' && buoi(t) ? await trangQuiz(t)
      : a === 'thuyet-trinh' && M().thuyetTrinh ? await trangTT(kho, b)
      : a === 'on-tap' ? await trangOn(b) : a === 'diem-danh' && loai === 'sv' ? await trangDiemDanh(kho)
      : h('p', {}, 'Không có trang này. ', h('a', { href: '#/' }, 'Về trang chủ'));
  } catch (e) { console.error(e); ra = h('div', {}, h('h1', {}, 'Chưa tải được trang'), h('p', {}, 'Kiểm tra kết nối mạng rồi tải lại trang.'), h('a', { href: '#/' }, 'Về trang chủ')); }
  if (l !== luot) return;
  chinh.replaceChildren(...[ra].flat(3).filter(Boolean)); lao.quet(document.body);
  import('./mon/pho/ki-hieu.js').then(m => m.ganKiHieu(chinh, M()?.id !== 'pho'));
  sauKhiGan.forEach(f => f());
  document.title = (chinh.querySelector('h1')?.textContent || 'Trang') + ' | ' + TEN_WEB;
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { if (kho) dinhTuyen().then(() => chinh.focus({ preventScroll: true })); });
addEventListener('hh:loi-luu', () => { document.getElementById('bao-loi').textContent = 'Chưa lưu được tiến độ lên hệ thống. Web sẽ thử lại khi em thao tác tiếp.'; });
try {
  await cacMon();
  const k = await import(chayThu ? './kho-thu.js' : './kho-firebase.js');
  await k.khoiDong(() => dinhTuyen()); kho = k; dinhTuyen();
} catch (e) {
  console.error(e); chinh.replaceChildren(h('h1', {}, 'Chưa kết nối được'), h('p', {}, 'Kiểm tra mạng rồi tải lại trang.'), h('button', { type: 'button', class: 'nut', onclick: () => location.reload() }, 'Tải lại'));
}
