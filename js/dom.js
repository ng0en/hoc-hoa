import { chu } from './dinh-dang.js';
export function h(the, tt = {}, ...con) {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(tt)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  const them = c => Array.isArray(c) ? c.forEach(them) : (c === null || c === undefined || c === false) ? 0 : e.append(c);
  them(con); return e;
}
// tho: HTML do script tạo nội dung sinh ra từ file của giảng viên. html: chữ thường, được thoát kí tự.
export const tho = s => document.createRange().createContextualFragment(s);
export const html = s => tho(chu(s));
export const so = x => String(x).replace('-', '−').replace('.', ',');
const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const hai = n => String(n).padStart(2, '0');
export const ngayGio = s => { const d = new Date(s); return `${hai(d.getHours())}:${hai(d.getMinutes())} ${THU[d.getDay()]}, ${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}`; };
export const ngay = s => s ? s.split('-').reverse().join('/') : '';
export const choO = s => { if (!s) return ''; const d = new Date(s); return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}T${hai(d.getHours())}:${hai(d.getMinutes())}`; };
