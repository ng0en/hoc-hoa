// Hiểu file danh sách lớp của Phòng Đào tạo. Năm học và mã lớp đọc từ chính file.
import { docXlsx } from './doc-xlsx.js';
const sach = s => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
export const khoaMSSV = s => String(s).replace(/[^0-9A-Za-z]/g, '').toUpperCase();
export function sangISO(s) {
  const m = sach(s).match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (!m) return null;
  const d = new Date(Date.UTC(+m[3], m[2] - 1, +m[1]));
  return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : null;
}
export async function docDanhSach(u8) {
  const hang = (await docXlsx(u8)).map(h => h.map(sach));
  const sau = nhan => { for (const h of hang) { const i = h.findIndex(x => x.startsWith(nhan)); if (i >= 0) return h.slice(i + 1).find(Boolean) ?? null; } return null; };
  const iD = hang.findIndex(h => h.includes('Mã SV'));
  if (iD < 0) throw new Error('không thấy cột "Mã SV"');
  const cot = Object.fromEntries(['Mã SV', 'Lớp SV', 'Họ lót', 'Tên', 'Ngày sinh', 'Ghi chú'].map(t => {
    const i = hang[iD].indexOf(t); if (i < 0) throw new Error(`thiếu cột "${t}"`); return [t, i];
  }));
  const nam = (sau('Năm học') || '').replace(/\s/g, ''), id = sau('Lớp học phần');
  if (!/^\d{4}-\d{4}$/.test(nam) || !/^[A-Za-z0-9-]+$/.test(id || '')) throw new Error('không đọc được năm học hoặc mã lớp');
  const tg = hang.flat().find(x => x.startsWith('Thời gian học')) || '';
  const sv = hang.slice(iD + 1).filter(h => /^\d[\d.]{5,}$/.test(h[cot['Mã SV']] || '')).map(h => ({
    mssv: h[cot['Mã SV']], ho: h[cot['Họ lót']], ten: h[cot['Tên']], ngaySinh: sangISO(h[cot['Ngày sinh']]),
    lopSV: h[cot['Lớp SV']], khoa: +h[cot['Mã SV']].slice(0, 2), email: h[cot['Ghi chú']].includes('@') ? h[cot['Ghi chú']] : null, nghi: false,
  }));
  if (!sv.length) throw new Error('không có sinh viên nào');
  return { namHoc: nam, id, truong: hang[0].find(Boolean) || '', hocPhan: sau('Học phần') || '', hocKi: sau('Học kỳ') || '',
    batDau: sangISO(tg.match(/Bắt đầu: ([\d/]+)/)?.[1]), ketThuc: sangISO(tg.match(/Kết thúc: ([\d/]+)/)?.[1]),
    lich: hang.flat().find(x => /^(Thứ|Chủ)/.test(x)) || '', sv };
}
