// Giảng viên: mở phiên điểm danh, chiếu mã QR, xem và sửa danh sách.
import { h } from './dom.js';
import qrcode from './thu-vien/qrcode.js';
import { TRANG_THAI, lienKet, dauHieu } from './diem-danh.js';

const gio = ms => ms ? new Date(ms).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
function veQR(canvas, chu) {
  const q = qrcode(0, 'M'); q.addData(chu); q.make();
  const n = q.getModuleCount(), o = Math.max(4, Math.floor(900 / (n + 8))), c = canvas.getContext('2d');
  canvas.width = canvas.height = o * (n + 8); c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.width); c.fillStyle = '#000';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) c.fillRect((j + 4) * o, (i + 4) * o, o, o);
}

export async function trangPhien({ kho, kh, lop }) {
  const [sv, cd] = await Promise.all([kho.danhSach().then(d => d.filter(s => !s.nghi)), kho.caiDat()]);
  const L = kho.khoaLop(), tenL = Object.fromEntries(kho.lopAnhEm().map(l => [l.L, l.id])), khung = h('div'), bao = h('p', { role: 'status' });
  const hom = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const chon = h('select', { onchange: () => nghe() }, kh.buoi.map(t => h('option', { value: t.so, selected: cd[t.so].ngayHoc === hom }, `${kh.donVi} ${t.so}. ${t.chuDe}`)));
  let huy = null, truoc = {}, ds = [], capNhat = null;

  const oSua = (mssv, r) => { const n = h('select', { 'aria-label': 'Trạng thái', onchange: async () => { n.disabled = true; try { await kho.suaChuyenCan(mssv, chon.value, n.value); } catch (e) { console.error(e); bao.className = 'loi'; bao.textContent = 'Chưa sửa được, thử lại.'; } n.disabled = false; } },
    h('option', { value: '' }, 'Chưa điểm danh'), Object.entries(TRANG_THAI).map(([k, t]) => h('option', { value: k, selected: r?.trangThai === k }, t))); return n; };
  function ve() {
    const nha = new Map(ds.filter(d => d.lopGoc === L).map(d => [d.mssv, d])), khach = ds.filter(d => d.lopGoc !== L);
    const co = [...nha.values()].filter(d => ['co_mat', 'muon'].includes(d.trangThai)).length;
    const dh = dauHieu(ds.filter(d => d.lopDu === L).map(d => ({ ...d, mayTruoc: truoc[d.mssv] })));
    capNhat?.([...nha.values()].filter(d => d.lopDu === L && ['co_mat', 'muon'].includes(d.trangThai)).length + khach.length);
    const bang = (dau, hang) => h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, dau.map(x => h('th', {}, x)))), h('tbody', {}, hang.map(r => h('tr', {}, r.map(x => h('td', {}, x ?? '')))))));
    khung.replaceChildren(h('p', {}, h('strong', {}, `${co}/${sv.length} em của lớp có mặt`), khach.length ? `, ${khach.length} em lớp khác học ghép` : ''),
      Object.keys(dh).length ? h('p', {}, 'Cột "Cần đối chiếu" chỉ là dấu hiệu, không phải kết luận. Thầy cô gọi tên các em này để kiểm tra.') : '',
      khach.length ? h('div', {}, h('h3', {}, 'Học ghép từ lớp khác'), bang(['Họ và tên', 'Lớp gốc', 'Lúc', 'Cần đối chiếu'], khach.map(d => [d.ten, tenL[d.lopGoc], gio(d.luc), dh[d.mssv]]))) : '',
      h('h3', {}, 'Sinh viên của lớp'), bang(['STT', 'Họ và tên', 'Trạng thái', 'Lúc', 'Ghi chú', 'Cần đối chiếu'], sv.map((s, i) => { const r = nha.get(s.ma);
        return [String(i + 1), `${s.ho} ${s.ten}`, oSua(s.ma, r), r?.tay ? '' : gio(r?.luc), r && r.lopDu !== L ? `học ở lớp ${tenL[r.lopDu] || r.lopDu}` : r?.tay ? 'sửa tay' : s.hocCung ? `đã đổi sang ${tenL[s.hocCung]}` : '', dh[s.ma]]; })));
  }
  async function nghe() {
    huy?.(); ds = []; truoc = {}; ve(); const t = chon.value;
    huy = kho.theoDoi(t, d => { if (!khung.isConnected && daGan) { huy(); return; } daGan ||= khung.isConnected; ds = d; ve(); });
    kho.mayTruoc(t).then(x => { if (chon.value === t) { truoc = x; ve(); } }).catch(console.error);
  }
  let daGan = false;
  const nut = h('button', { type: 'button', class: 'nut', onclick: async () => {
    nut.disabled = true; bao.className = ''; bao.textContent = 'Đang mở…';
    try { await chieu(); bao.textContent = ''; } catch (e) { console.error(e); bao.className = 'loi'; bao.textContent = 'Chưa mở được phiên. Kiểm tra mạng rồi thử lại.'; }
    nut.disabled = false;
  } }, 'Mở điểm danh');
  async function chieu() {
    const canh = h('p', { class: 'loi', role: 'alert' }), p = await kho.moPhien(chon.value, e => { if (e) console.error(e); canh.textContent = e ? 'Mất kết nối: mã có thể sắp hết hiệu lực. Kiểm tra mạng.' : ''; });
    const cv = h('canvas', { role: 'img', 'aria-label': 'Mã QR điểm danh' }), dem = h('strong', {}, '0'); let cu = null, song = true, khoaMan = null;
    navigator.wakeLock?.request('screen').then(k => { khoaMan = k; if (!song) k.release(); }, () => {});
    const xong = h('button', { type: 'button', class: 'nut', onclick: async () => {
      xong.disabled = true; try { await p.dong(); } catch (e) { console.error(e); canh.textContent = 'Chưa đóng được trên máy chủ, nhưng mã sẽ tự hết hiệu lực trong khoảng một phút.'; await new Promise(r => setTimeout(r, 2500)); } don();
    } }, 'Đóng điểm danh');
    const man = h('dialog', { class: 'man-chieu', oncancel: e => e.preventDefault() }, h('div', { class: 'mc-chu' }, h('h2', {}, `Điểm danh ${kh.donVi.toLowerCase()} ${p.tuan}`), h('p', { class: 'mo' }, `${kh.ten}, lớp ${lop.id}`),
      h('ol', {}, h('li', {}, 'Mở web, đăng nhập.'), h('li', {}, 'Vào mục Điểm danh, bấm Quét mã.'), h('li', {}, 'Đưa camera vào mã này.')), h('p', { class: 'mc-dem' }, dem, ' em đã điểm danh'), canh, xong), cv);
    const nhip = setInterval(() => { const m = p.maHienTai(); if (m && m !== cu) { cu = m; veQR(cv, lienKet(p.L, p.tuan, m)); } }, 100);
    const don = () => { song = false; clearInterval(nhip); capNhat = null; khoaMan?.release(); man.close(); man.remove(); };
    capNhat = n => { dem.textContent = n; };
    document.body.append(man); man.showModal(); ve();
  }
  nghe();
  return [h('h2', {}, 'Điểm danh'), h('div', { class: 'hang' }, h('label', { class: 'hang' }, 'Buổi ', chon), nut), bao, khung];
}
