// Lớp dữ liệu chạy thử: cài đặt nằm ở máy chủ trên máy, bài làm nằm trong trình duyệt, không đăng nhập.
import { caiDatMacDinh, duBuoi } from './cai-dat.js';
import { svTrong, docMay, ghiMay, lopMacDinh, cham, monCuaLop } from './kho-chung.js';

const api = async (duong, o) => { const r = await fetch('api/' + duong, o); if (!r.ok) throw Object.assign(new Error('Lỗi máy chủ ' + r.status), { ma: r.status }); return r.json(); };
let lop = null, dm = [], monNay = null;
export async function khoiDong() { dm = await api('danh-muc').catch(() => []); const l = lopMacDinh(dm); if (l) await chonLop(l.nam, l.id); }
// Thêm &sv vào địa chỉ để xem trang như sinh viên.
export const trangThai = () => ({ loai: 'thu', laGV: !new URLSearchParams(location.search).has('sv') });
// Giảng viên luôn xem được bản tiếng Lào; thêm &lo để thử như sinh viên được bật.
export const coLao = () => trangThai().laGV || new URLSearchParams(location.search).has('lo');
export const danhMuc = () => dm;
export const lopDangXem = () => lop;
export const mon = () => monNay;
const metaLop = () => dm.find(n => n.nam === lop.nam)?.lop.find(x => x.id === lop.id);
export async function chonLop(nam, id) { lop = { nam, id }; ghiMay('hh:lop', lop); monNay = await monCuaLop(metaLop()); }
const duongLop = () => `${lop.nam}/${lop.id}`, dsBuoi = () => (monNay?.buoi || []).map(b => b.so);
export const caiDat = async () => duBuoi(await api('cai-dat/' + duongLop()).catch(() => caiDatMacDinh(dsBuoi())), dsBuoi());
export const luuCaiDat = d => api('cai-dat/' + duongLop(), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
export const danhSach = () => api('danh-sach/' + duongLop());
export const dapAn = t => api(`dap-an/${duongLop()}/${t}`).catch(e => { if (e.ma === 403 || e.ma === 404) return null; throw e; });
// Câu đào sâu, thảo luận: lời giải do giảng viên mở từng câu trong buổi học.
export const cauKin = t => api(`cau-kin/${duongLop()}/${t}`).catch(() => ({}));
export const datMoCau = (t, id, html) => api(`mo-cau/${duongLop()}/${t}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, mo: !!html }) });
export function theoDoiMoCau(t, bao) { const hoi = () => api(`mo-cau/${duongLop()}/${t}`).then(bao, () => {}); hoi(); const hen = setInterval(hoi, 3000); return () => clearInterval(hen); }
const khoaSV = () => 'hh:sv:' + duongLop();
export const sv = () => ({ ...svTrong(), ...docMay(khoaSV()) });
export function suaSV(f) { const d = sv(); f(d); ghiMay(khoaSV(), d); return d; }
export async function nopBai(t, tl) { const k = await cham(monNay.id, t, tl); suaSV(d => { (d.nop[t] ||= []).push({ luc: new Date().toISOString(), tl, ...k }); delete d.nhap[t]; }); }
export async function luuBaiLam(t, tl) { suaSV(d => { d.lam[t] = { tl, luc: new Date().toISOString() }; }); }
