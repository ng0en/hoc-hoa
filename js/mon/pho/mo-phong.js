// Gắn các mô phỏng của Phổ vô cơ: [[mo-phong: pho-mp-<tên> | chú thích]]
import { MP1 } from './mo-phong-1.js';
import { MP2 } from './mo-phong-2.js';
export const MP = { ...MP1, ...MP2 };
export const MP_TEN = Object.keys(MP);
export const ganMP = goc => goc.querySelectorAll('[data-mo-phong^="pho-mp-"]').forEach(async o => { const d = document.createElement('div'); d.className = 'pho-do'; o.replaceChildren(d); try { const f = MP[o.dataset.moPhong.slice(7)]; if (!f) throw new Error('Không có mô phỏng ' + o.dataset.moPhong); await f(d); } catch (e) { console.error(e); d.textContent = 'Chưa dựng được mô phỏng.'; } });
