// Phần tính toán của việc nộp slide, không đụng tới trang hay mạng nên kiểm thử được bằng node.
// Firestore giới hạn 1 MiB mỗi tài liệu nên file được cắt thành nhiều phần.
export const CO_PHAN = 900000, CO_TOI_DA = 15 * 1048576;
const MO = { pptx: [0x50, 0x4b, 3, 4], ppt: [0xd0, 0xcf, 0x11, 0xe0], pdf: [0x25, 0x50, 0x44, 0x46] };
const KIEU = { pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppt: 'application/vnd.ms-powerpoint', pdf: 'application/pdf' };
const duoi = ten => ten.toLowerCase().match(/\.(pptx|ppt|pdf)$/)?.[1];
/** Đuôi file và các byte đầu phải khớp nhau. */
export const loaiTep = (ten, dau) => { const d = duoi(ten); return d && MO[d].every((x, i) => dau[i] === x) ? KIEU[d] : null; };
export const kieuTep = ten => KIEU[duoi(ten)] || 'application/octet-stream';
export const tenGon = ten => { const d = duoi(ten); return ten.slice(0, -d.length - 1).replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').trim().slice(0, 100) + '.' + d; };
export const cat = b => Array.from({ length: Math.ceil(b.length / CO_PHAN) }, (_, i) => b.subarray(i * CO_PHAN, (i + 1) * CO_PHAN));
export const noi = ds => { const r = new Uint8Array(ds.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of ds) { r.set(x, i); i += x.length; } return r; };
/** 23:59, hai ngày trước ngày báo cáo. */
export const hanSlide = ngayHoc => { if (!ngayHoc) return null; const [n, t, d] = ngayHoc.split('-').map(Number); return new Date(n, t - 1, d - 2, 23, 59, 59).toISOString(); };
/** Xếp ngẫu nhiên các em chưa có nhóm, luôn vào nhóm đang ít người nhất. */
export function chiaNhom(nhom, ds, ngau = Math.random) {
  const ra = { ...nhom }, dem = Object.fromEntries(ds.map(n => [n, 0])); for (const x of Object.values(ra)) if (x in dem) dem[x]++;
  const con = Object.keys(ra).filter(k => !ra[k]); for (let i = con.length - 1; i > 0; i--) { const j = Math.floor(ngau() * (i + 1)); [con[i], con[j]] = [con[j], con[i]]; }
  for (const k of con) { const it = Math.min(...ds.map(n => dem[n])), ung = ds.filter(n => dem[n] === it), n = ung[Math.floor(ngau() * ung.length)]; ra[k] = n; dem[n]++; }
  return ra;
}

// Điểm bình chọn (thang 1–5): bỏ 10% phiếu cao nhất và 10% thấp nhất rồi lấy trung bình; quy ra thang 10 bằng cách nhân 2.
export const diemBC = ds => { if (!ds?.length) return null; const x = [...ds].sort((a, b) => a - b), c = Math.floor(x.length / 10), y = x.slice(c, x.length - c); return y.reduce((a, b) => a + b, 0) / y.length; };
