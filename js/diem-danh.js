// Luật chung của điểm danh. Các con số phải khớp firebase/firestore.rules.
export const DOI_MA = 2000;        // mã đổi mỗi 2 giây
export const HAN_MA = 10000;       // nhận mã trong 10 giây kể từ lúc hiện
export const TRANG_THAI = { co_mat: 'Có mặt', muon: 'Đến muộn', phep: 'Vắng có phép', vang: 'Vắng' };
const CHU = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const taoMa = () => [...crypto.getRandomValues(new Uint8Array(10))].map(x => CHU[x % 32]).join('');
// Liên kết trong mã QR: …#/diem-danh/<lớp>/<buổi>/<mã>
export const lienKet = (L, tuan, ma) => `${location.origin}${location.pathname}${location.search}#/diem-danh/${L}/${tuan}/${ma}`;
export function docLienKet(s) { const m = String(s).match(/#\/diem-danh\/([\w-]+)\/([1-9]\d?)\/([A-Z2-9]{10})$/); return m && { L: m[1], tuan: m[2], ma: m[3] }; }

// Mỗi trình duyệt một mã máy. Xóa dữ liệu trình duyệt thì mã đổi, nên đây chỉ là lớp chặn thông thường.
export function maMay() { let m = localStorage.getItem('hh:may'); if (!/^[\w-]{36}$/.test(m || '')) localStorage.setItem('hh:may', m = crypto.randomUUID()); return m; }
export function dacDiem() {
  const u = navigator.userAgent, s = [screen.width, screen.height].sort((a, b) => a - b).join('x');
  const he = u.match(/(?:iPhone )?OS (\d+[_\d]*)/)?.[0] || u.match(/Android [\d.]+/)?.[0] || navigator.platform || 'khác';
  const td = ['CriOS', 'FxiOS', 'EdgiOS', 'EdgA', 'Edg', 'SamsungBrowser', 'coc_coc', 'OPR', 'Firefox', 'Chrome', 'Safari'].find(x => u.includes(x)) || 'khác';
  return { may: `${s}@${devicePixelRatio}|${he}`.slice(0, 80), trinhDuyet: td };
}
// Dấu hiệu cần gọi tên đối chiếu, không phải kết luận: ds = [{ mssv, may, dd:{may,trinhDuyet}, luc(ms), mayTruoc }]
export function dauHieu(ds) {
  const ra = {}, them = (m, t) => (ra[m] ||= new Set()).add(t), x = ds.filter(d => d.dd && d.luc).sort((a, b) => a.luc - b.luc);
  for (const d of x) if (d.mayTruoc && d.may !== d.mayTruoc) them(d.mssv, 'khác máy lần trước');
  for (let i = 0; i < x.length; i++) for (let j = i + 1; j < x.length && x[j].luc - x[i].luc <= 300000; j++)
    if (x[i].dd.may === x[j].dd.may && x[i].dd.trinhDuyet !== x[j].dd.trinhDuyet) { them(x[i].mssv, 'nghi chung máy'); them(x[j].mssv, 'nghi chung máy'); }
  return Object.fromEntries(Object.entries(ra).map(([k, v]) => [k, [...v].join(', ')]));
}
