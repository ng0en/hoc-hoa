// Cài đặt theo buổi do giảng viên đặt cho từng lớp. Dùng chung cho trình duyệt và máy chủ chạy thử.
export const buoiMacDinh = () => ({
  ngayHoc: null,      // 'YYYY-MM-DD'
  quizMo: true,
  quizHan: null,      // ISO, hoặc null = không hạn
  quizLan: 2,
  dapAn: 'an',        // 'an' | 'mo_theo_lich' | 'mo'
  dapAnTu: null,      // ISO, dùng khi mo_theo_lich
});
export const caiDatMacDinh = (ds = [1, 2, 3, 4]) => Object.fromEntries(ds.map(t => [t, buoiMacDinh()]));
// Buổi mới thêm vào học phần sau khi lớp đã tạo thì lấy cài đặt mặc định.
export const duBuoi = (cd, ds) => Object.fromEntries(ds.map(t => [t, { ...buoiMacDinh(), ...(cd?.[t] || {}) }]));
const laNgay = x => x === null || (typeof x === 'string' && !isNaN(Date.parse(x)));
export const hopLeCaiDat = d => !!d && Object.keys(d).length > 0 && Object.keys(d).length <= 40 && Object.entries(d).every(([t, c]) =>
  /^[1-9]\d?$/.test(t) && c && laNgay(c.ngayHoc) && laNgay(c.quizHan) && laNgay(c.dapAnTu) && typeof c.quizMo === 'boolean'
    && Number.isInteger(c.quizLan) && c.quizLan >= 1 && c.quizLan <= 20 && ['an', 'mo_theo_lich', 'mo'].includes(c.dapAn));
export const daMoDapAn = (c, luc = Date.now()) => !!c && (c.dapAn === 'mo' || (c.dapAn === 'mo_theo_lich' && !!c.dapAnTu && luc >= Date.parse(c.dapAnTu)));
export const quizHetHan = (c, luc = Date.now()) => !!c.quizHan && luc > Date.parse(c.quizHan);
export const quizNhanBai = (c, daNop, luc = Date.now()) => c.quizMo && !quizHetHan(c, luc) && daNop < c.quizLan;
// Có hạn: công bố đáp án sau hạn. Không hạn: công bố khi đã dùng hết số lần làm.
export const quizCongBo = (c, daNop, luc = Date.now()) => c.quizHan ? quizHetHan(c, luc) : daNop >= c.quizLan;
// 22:00 tối hôm trước buổi học, giờ trên máy giảng viên.
export function hanMacDinh(ngayHoc) {
  const [n, t, d] = ngayHoc.split('-').map(Number);
  return new Date(n, t - 1, d - 1, 22, 0).toISOString();
}
