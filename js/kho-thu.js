// Lớp dữ liệu chạy thử: cài đặt nằm ở máy chủ trên máy, bài làm nằm trong trình duyệt, không đăng nhập.
import { kieuTep, tenGon } from './tep-slide.js';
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
export const danhSach = async () => { const n = dTT().nhom; return (await api('danh-sach/' + duongLop())).map(s => ({ ...s, nhom: n[s.ma || s.mssv] || null })); };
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

// Thuyết trình: bản chạy thử giữ trong trình duyệt, chỉ nhận file nhỏ. Thêm &nhom=3 để xem như sinh viên nhóm 3.
const khoaTT = () => 'hh:tt:' + duongLop(), dTT = () => ({ slide: {}, hoi: [], gv: {}, nhom: {}, ...docMay(khoaTT()) }), suaTT = f => { const d = dTT(); f(d); ghiMay(khoaTT(), d); };
export const nhomCuaToi = () => trangThai().laGV ? null : +new URLSearchParams(location.search).get('nhom') || null;
export const docTT = async () => { const d = dTT(), la = trangThai().laGV; return { slide: d.slide, hoi: d.hoi.map(x => ({ ...x, cuaToi: !la && +x.tu === nhomCuaToi(), ...(la ? { ten: 'Sinh viên thử' } : {}) })) }; };
export async function nopSlide(n, f, tien) { tien(0); const du = await new Promise(x => { const r = new FileReader(); r.onload = () => x(r.result); r.readAsDataURL(f); }); suaTT(d => { d.slide[n] = { ten: tenGon(f.name), co: f.size, phan: 1, ban: 'thu', luc: new Date().toISOString(), du }; }); tien(100); }
export const taiSlide = async (n, s) => new Blob([await (await fetch(s.du)).arrayBuffer()], { type: kieuTep(s.ten) });
export const datHoi = async (den, chu) => suaTT(d => { d.hoi.push({ id: String(Date.now()), den: String(den), tu: String(nhomCuaToi()), chu, luc: new Date().toISOString() }); });
export const xoaHoi = async id => suaTT(d => { d.hoi = d.hoi.filter(x => x.id !== id); });
export const hoiGV = async n => { const x = dTT().gv[n] || null; return trangThai().laGV || x?.mo ? x : null; };
export const luuHoiGV = async (n, x) => suaTT(d => { d.gv[n] = x; });
export const datNhom = async nhom => suaTT(d => { d.nhom = nhom; });
export const docBC = async () => { const d = dTT().bc || {}, mo = d.mo || [], ph = d.phieu || {}; return trangThai().laGV ? { mo, phieu: Object.fromEntries(Object.entries(ph).map(([n, x]) => [n, Object.values(x)])) } : { mo, cuaToi: Object.fromEntries(mo.filter(n => ph[n]?.[nhomCuaToi()]).map(n => [n, ph[n][nhomCuaToi()]])) }; };
export const guiBC = async diem => suaTT(d => { const ph = (d.bc ||= {}).phieu ||= {}; for (const [n, x] of Object.entries(diem)) (ph[n] ||= {})[nhomCuaToi()] = x; });
export const moBC = async mo => suaTT(d => { (d.bc ||= {}).mo = mo.map(String); });
export const docCham = async () => dTT().cham || {};
export const luuCham = async (n, x) => suaTT(d => { (d.cham ||= {})[n] = { c: x.c, r: x.r }; });
