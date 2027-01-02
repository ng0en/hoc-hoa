// Phần chung của hai lớp dữ liệu: kho-thu.js (chạy thử trên máy) và kho-firebase.js.
// Hai file phải có cùng bộ hàm; giao diện không cần biết đang dùng cái nào.
import { chamBai } from './cham.js';
const nho = new Map();
export const tep = u => { if (!nho.has(u)) nho.set(u, fetch(u).then(r => { if (!r.ok) throw new Error('Không tải được ' + u); return r.json(); }).catch(e => { nho.delete(u); throw e; })); return nho.get(u); };

// ---------- Học phần và nội dung ----------
export const cacMon = () => tep('du-lieu/mon.json');
export const monTheoId = async id => (await cacMon()).find(m => m.id === id) || null;
// Học phần của một lớp, nhận ra từ mã học phần trong tên ("2621CHEM1803 - Hoá học đại cương 2").
export const maHocPhan = l => String(l?.hocPhan || '').match(/[A-Z]{3,5}\d{4}/)?.[0] || null;
export const monCuaLop = async l => { const ma = maHocPhan(l); return (await cacMon()).find(m => m.ma === ma) || null; };
export const noiDungBuoi = (mon, t) => tep(`du-lieu/${mon}/bai-${t}.json`);
export const nganHang = mon => tep(`du-lieu/${mon}/quiz.json`);
export const cauTuan = async (mon, t) => (await nganHang(mon)).filter(q => q.tuan === +t);
export const cham = async (mon, t, tl) => { const r = chamBai(await cauTuan(mon, t), tl); return { diem: r.diem, toiDa: r.toiDa }; };

// ---------- Học kì ----------
// "Học Kỳ 2" → 'HK2'; học kì hè (kì 3) → 'HK hè'.
export function kiCuaLop(l) {
  const s = String(l?.hocKi || '').toLowerCase();
  return /hè|he\b|3/.test(s) ? 'HK hè' : /1/.test(s) ? 'HK1' : /2/.test(s) ? 'HK2' : 'Khác';
}
const THU_TU_KI = { 'HK hè': 3, HK2: 2, HK1: 1, Khác: 0 };
// Danh mục [{ nam, lop }] → các kì, mới nhất trước: [{ khoa, nam, ki, ten, lop }]
export function cacKi(dm) {
  const m = new Map();
  for (const n of dm) for (const l of n.lop) { const ki = kiCuaLop(l), k = `${n.nam} ${ki}`; if (!m.has(k)) m.set(k, { khoa: k, nam: n.nam, ki, ten: `${ki}, năm học ${n.nam}`, lop: [] }); m.get(k).lop.push({ ...l, nam: n.nam }); }
  return [...m.values()].sort((a, b) => b.nam.localeCompare(a.nam) || THU_TU_KI[b.ki] - THU_TU_KI[a.ki]);
}

// ---------- Dữ liệu của một sinh viên trong một lớp ----------
// doc: mục đã đọc; bai: tự đánh dấu bài tập; sai: sổ câu sai; vd: ví dụ tương tác đã thử { id: { lan, dung } };
// nhap: quiz làm dở (chỉ trên máy); nop: quiz đã nộp; lam: bài tập làm trên web { buổi: { tl: { idCâu: trả lời } } }.
export const svTrong = () => ({ doc: {}, bai: {}, sai: {}, vd: {}, nhap: {}, nop: {}, lam: {} });
export const docMay = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const ghiMay = (k, d) => localStorage.setItem(k, JSON.stringify(d));
// Lớp xem lần trước nếu còn, không thì lớp đầu tiên của kì mới nhất.
export function lopMacDinh(dm) {
  const l = docMay('hh:lop');
  if (l && dm.some(n => n.nam === l.nam && n.lop.some(x => x.id === l.id))) return { nam: l.nam, id: l.id };
  const k = cacKi(dm)[0]?.lop[0]; return k ? { nam: k.nam, id: k.id } : null;
}
