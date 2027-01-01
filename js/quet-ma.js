// Sinh viên: quét mã QR trên màn chiếu ngay trong web.
import { h } from './dom.js';
import { docLienKet, TRANG_THAI } from './diem-danh.js';

let taiJsQR;
const jsQR = () => taiJsQR ||= new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'js/thu-vien/jsQR.js'; s.onload = () => ok(window.jsQR); s.onerror = () => { taiJsQR = null; loi(new Error('tai-thu-vien')); }; document.head.append(s); });

export async function trangDiemDanh(kho) {
  const khung = h('div', { class: 'quiz' }), bao = h('div', { role: 'status' }), cho = h('div'), ls = h('div');
  const nut = h('button', { type: 'button', class: 'nut', onclick: () => quet() }, 'Quét mã');
  const noi = (chu, ok) => bao.replaceChildren(h('div', { class: 'bao' + (ok ? ' tot' : ok === false ? ' hong' : '') }, h('p', {}, chu)));
  async function lichSu() {
    const ds = await kho.chuyenCanCuaToi();
    ls.replaceChildren(h('h2', {}, 'Chuyên cần của em'), ds.length ? h('ul', {}, ds.sort((a, b) => a.tuan - b.tuan).map(x => h('li', {}, `${kho.mon().donVi} ${x.tuan}: ${TRANG_THAI[x.trangThai].toLowerCase()}${x.lopDu !== kho.khoaLop() ? `, học ở lớp ${x.lopDu.split('_')[1]}` : ''}`))) : h('p', { class: 'mo' }, 'Chưa có buổi nào.'));
  }
  async function gui(m) {
    noi('Đang điểm danh…'); const r = await kho.diemDanh(m); noi(r.chu, r.ok);
    if (r.ok) lichSu().catch(console.error); return r;
  }
  async function quet() {
    nut.disabled = true; bao.replaceChildren(); let luong;
    const video = h('video', { playsinline: true, muted: true, autoplay: true, 'aria-label': 'Hình từ camera' }); video.muted = true;
    const tat = () => { luong?.getTracks().forEach(t => t.stop()); cho.replaceChildren(); nut.disabled = false; };
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'KhongHoTro' });
      const [doc, l] = await Promise.all([jsQR(), navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 } } })]);
      luong = l; video.srcObject = l; cho.replaceChildren(video, h('p', { class: 'hang' }, h('button', { type: 'button', class: 'nut phu', onclick: tat }, 'Tắt camera'))); await video.play();
      const cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true }); let daThu = '';
      while (video.isConnected) {
        if (video.videoWidth) {
          const k = Math.min(1, 800 / Math.max(video.videoWidth, video.videoHeight)); cv.width = video.videoWidth * k; cv.height = video.videoHeight * k;
          c.drawImage(video, 0, 0, cv.width, cv.height);
          const q = doc(c.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' });
          if (q?.data && q.data !== daThu) {
            daThu = q.data; const m = docLienKet(q.data);
            if (!m) noi('Đây không phải mã điểm danh của web này.', false);
            else { const r = await gui(m); if (r.ok || !r.thuLai) return tat(); }
          }
        }
        await new Promise(r => setTimeout(r, 120));
      }
      luong.getTracks().forEach(t => t.stop()); nut.disabled = false;
    } catch (e) {
      console.error(e); tat();
      noi({ NotAllowedError: 'Web chưa được phép dùng camera. Mở cài đặt của trình duyệt cho trang này, cho phép Camera rồi bấm lại.', NotFoundError: 'Máy này không có camera. Báo giảng viên điểm danh tay.', NotReadableError: 'Ứng dụng khác đang dùng camera. Đóng ứng dụng đó rồi bấm lại.',
        KhongHoTro: 'Trình duyệt này không mở được camera. Mở web bằng Chrome hoặc Safari.' }[e.name] || 'Chưa mở được camera. Thử lại, hoặc báo giảng viên điểm danh tay.', false);
    }
  }
  khung.append(h('h1', {}, 'Điểm danh'), h('p', {}, 'Bấm Quét mã rồi đưa camera vào mã trên màn chiếu. Em học ghép ở lớp khác cùng học phần vẫn quét được như thường.'), bao, cho, h('p', {}, nut), ls);
  // Mở từ ứng dụng camera của máy: liên kết đã có sẵn mã.
  const m = docLienKet(location.href);
  if (m) { history.replaceState(null, '', location.pathname + location.search + '#/diem-danh'); gui(m).catch(console.error); }
  await lichSu(); return khung;
}
