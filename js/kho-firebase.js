// Lớp dữ liệu thật: đăng nhập Google, dữ liệu trên Firestore. Quyền đọc ghi do firebase/firestore.rules quyết định.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, connectAuthEmulator, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator, doc, collection, getDoc, getDocs, setDoc, deleteDoc, getDocFromServer, onSnapshot, writeBatch, runTransaction, query, where,
  serverTimestamp, deleteField, arrayUnion, arrayRemove, Bytes } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import { firebaseConfig, giaLap } from './cau-hinh.js';
import { caiDatMacDinh, daMoDapAn, duBuoi } from './cai-dat.js';
import { svTrong, docMay, ghiMay, lopMacDinh, cham, monCuaLop, cacMon } from './kho-chung.js';
import { khoaMSSV } from './danh-sach.js';
import { cat, noi, kieuTep, tenGon } from './tep-slide.js';
import { taoMa, maMay, dacDiem, DOI_MA, HAN_MA } from './diem-danh.js';

const app = initializeApp(giaLap ? { apiKey: 'gia-lap', projectId: 'demo-hoa-dhsp', authDomain: 'localhost' } : firebaseConfig);
const auth = getAuth(app), db = getFirestore(app);
auth.languageCode = 'vi';
if (giaLap) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8085); }

let tt = { loai: 'chua-dang-nhap' }, dm = [], lop = null, monNay = null, cd = null, D = svTrong(), daLuu = null, hen = null;
export const mon = () => monNay;
const dsBuoi = (m = monNay) => (m?.buoi || []).map(b => b.so);
const L = (l = lop) => `${l.nam}_${l.id}`;
const biChan = e => e?.code === 'permission-denied';
const docHoacNull = r => getDoc(r).then(s => s.exists() ? s.data() : null);

// ---------- Đăng nhập, ghép MSSV ----------
export const trangThai = () => tt;
export const danhMuc = () => dm;
// Bản tiếng Lào: giảng viên luôn xem được, sinh viên thì phải được bật trong danh sách lớp.
export const coLao = () => tt.loai === 'gv' || metaLop(L())?.ngonNgu === 'lo';
export const lopDangXem = () => lop;
export const dangNhap = () => signInWithPopup(auth, new GoogleAuthProvider());
export async function dangXuat() { await luuNgay(); await signOut(auth); }

async function napNguoi(u) {
  clearTimeout(hen); dm = []; lop = null; monNay = null; cd = null; D = svTrong(); daLuu = null;
  if (!u) { tt = { loai: 'chua-dang-nhap' }; return; }
  const chung = { email: u.email, uid: u.uid };
  if (await getDoc(doc(db, 'cauHinh', 'gv')).then(() => true, e => { if (biChan(e)) return false; throw e; })) {
    tt = { loai: 'gv', laGV: true, ...chung };
    nhanDanhMuc((await getDocs(collection(db, 'lop'))).docs.map(s => s.data()));
  } else {
    const n = await docHoacNull(doc(db, 'nguoi', u.uid));
    if (!n) { tt = { loai: 'chua-ghep', ...chung }; return; }
    const g = await docHoacNull(doc(db, 'ghep', n.mssv));
    tt = { loai: 'sv', mssv: n.mssv, ten: g.ten, ...chung };
    // Lớp mà em đã rời thì quy tắc không cho đọc hồ sơ của em ở đó; bỏ qua lớp đó.
    nhanDanhMuc((await Promise.all((g.lop || []).map(async x => {
      const hs = await docHoacNull(doc(db, 'lop', x, 'sv', n.mssv)).catch(e => { if (biChan(e)) return null; throw e; });
      const l = hs && await docHoacNull(doc(db, 'lop', x)); return l && { ...l, hocCung: hs.hocCung || null, ngonNgu: hs.ngonNgu || null, nhom: hs.nhom || null };
    }))).filter(Boolean));
  }
  const l = lopMacDinh(dm); if (l) await chonLop(l.nam, l.id);
}
function nhanDanhMuc(ds) {
  const m = new Map();
  for (const { caiDat, moCau, ...x } of ds) { if (!m.has(x.nam)) m.set(x.nam, []); m.get(x.nam).push(x); }
  dm = [...m].sort((a, b) => b[0].localeCompare(a[0])).map(([nam, l]) => ({ nam, lop: l.sort((a, b) => a.id.localeCompare(b.id)) }));
}
export const khoiDong = doiNguoi => new Promise((xong, hong) => {
  let dau = true;
  onAuthStateChanged(auth, async u => {
    try { await napNguoi(u); if (dau) xong(); else doiNguoi(); } catch (e) { if (dau) hong(e); else { console.error(e); doiNguoi(e); } }
    dau = false;
  });
});
export async function ghep(mssvNhap, ngaySinh) {
  const u = auth.currentUser, m = khoaMSSV(mssvNhap), b = writeBatch(db);
  b.set(doc(db, 'nguoi', u.uid), { mssv: m });
  b.update(doc(db, 'ghep', m), { uid: u.uid, email: u.email, xacNhan: ngaySinh, luc: serverTimestamp() });
  try { await b.commit(); } catch (e) { if (biChan(e) || e.code === 'not-found') return false; throw e; }
  await napNguoi(u); return true;
}

// ---------- Lớp và cài đặt ----------
export async function chonLop(nam, id) {
  await luuNgay(); lop = { nam, id }; cd = null; ghiMay('hh:lop', lop); monNay = await monCuaLop(metaLop(L()));
  D = svTrong(); daLuu = null;
  if (tt.loai !== 'sv') return;                    // giảng viên xem thử: bài làm chỉ nằm trong bộ nhớ
  const [td, bl] = await Promise.all([docHoacNull(doc(db, 'lop', L(), 'tienDo', tt.mssv)), getDocs(query(collection(db, 'lop', L(), 'baiLam'), where('mssv', '==', tt.mssv))), napNop()]);
  for (const k of KHOA_TD) D[k] = td?.[k] || {};
  D.lam = Object.fromEntries(bl.docs.map(x => x.data()).map(x => [x.tuan, { tl: x.tl, luc: x.luc?.toDate().toISOString() }]));
  D.nhap = docMay(khoaNhap()) || {};
  daLuu = chup();
}
async function napNop() {
  const s = await getDocs(query(collection(db, 'lop', L(), 'nop'), where('mssv', '==', tt.mssv)));
  D.nop = await xepNop(s.docs.map(x => x.data()));
}
async function xepNop(ds) {
  const ra = {};
  for (const x of ds.sort((a, b) => a.lan - b.lan)) (ra[x.tuan] ||= []).push({ luc: x.luc?.toDate().toISOString(), tl: x.tl, ...await cham(monNay.id, x.tuan, x.tl) });
  return ra;
}
const KHOA_TD = ['doc', 'bai', 'sai', 'vd'];
const lopTheo = () => dm.find(n => n.nam === lop.nam)?.lop.find(x => x.id === lop.id)?.hocCung || L();
export async function caiDat() {
  if (!lop) return caiDatMacDinh(dsBuoi());
  if (!cd || Date.now() - cd.luc > 60000) cd = { luc: Date.now(), d: duBuoi((await getDoc(doc(db, 'lop', lopTheo()))).data().caiDat, dsBuoi()) };
  return cd.d;
}
const ms = x => x ? Date.parse(x) : null;
const themMs = d => Object.fromEntries(Object.entries(d).map(([t, c]) => [t, { ...c, quizHanMs: ms(c.quizHan), dapAnTuMs: ms(c.dapAnTu) }]));
export async function luuCaiDat(d) { const x = themMs(d); await setDoc(doc(db, 'lop', L()), { caiDat: x }, { mergeFields: ['caiDat'] }); cd = { luc: Date.now(), d: x }; }
export async function dapAn(t) {
  if (tt.loai !== 'gv' && !daMoDapAn((await caiDat())[t])) return null;
  try { const d = await docHoacNull(doc(db, 'lop', L(), 'dapAn', String(t))); return d ? { html: d.html || {}, khoa: d.khoa || {}, lo: d.lo || null } : null; } catch (e) { if (biChan(e)) return null; throw e; }
}

// Câu đào sâu, thảo luận: lời giải gốc nằm ở dapAnGoc (chỉ giảng viên đọc được). Khi giảng viên mở một câu, lời giải của riêng câu đó
// được chép vào tài liệu lớp, nơi sinh viên của học phần đọc được; đóng lại thì xoá khỏi đó.
export async function cauKin(t) { return tt.loai === 'gv' ? (await docHoacNull(doc(db, 'dapAnGoc', `${monNay.id}_${t}_cau`)))?.moRong || {} : {}; }
export const datMoCau = (t, id, html) => setDoc(doc(db, 'lop', L()), { moCau: { [t]: { [id]: html || deleteField() } } }, { merge: true });
export const theoDoiMoCau = (t, bao) => lop ? onSnapshot(doc(db, 'lop', tt.loai === 'sv' ? lopTheo() : L()), s => bao(s.data()?.moCau?.[t] || {}), console.error) : () => {};

// ---------- Dữ liệu của sinh viên ----------
const khoaNhap = () => `hh:nhap:${tt.mssv}:${L()}`;
const chup = () => JSON.parse(JSON.stringify(Object.fromEntries(KHOA_TD.map(k => [k, D[k]]))));
export const sv = () => D;
export function suaSV(f) {
  f(D);
  if (tt.loai === 'sv') { ghiMay(khoaNhap(), D.nhap); clearTimeout(hen); hen = setTimeout(() => luuNgay(), 1200); }
  return D;
}
// Chỉ gửi phần thay đổi, để hai máy cùng mở không xóa tiến độ của nhau.
async function luuNgay() {
  clearTimeout(hen);
  if (tt.loai !== 'sv' || !daLuu) return;
  const nay = chup(), sua = {};
  for (const k of KHOA_TD) for (const x of new Set([...Object.keys(nay[k]), ...Object.keys(daLuu[k])]))
    if (JSON.stringify(nay[k][x]) !== JSON.stringify(daLuu[k][x])) (sua[k] ||= {})[x] = nay[k][x] ?? deleteField();
  if (!Object.keys(sua).length) return;
  const truoc = daLuu; daLuu = nay;
  try { await setDoc(doc(db, 'lop', L(), 'tienDo', tt.mssv), sua, { merge: true }); }
  catch (e) { console.error(e); daLuu = truoc; dispatchEvent(new CustomEvent('hh:loi-luu')); }
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') luuNgay(); });

export async function nopBai(t, tl) {
  if (tt.loai !== 'sv') { const k = await cham(monNay.id, t, tl); suaSV(d => { (d.nop[t] ||= []).push({ luc: new Date().toISOString(), tl, ...k }); delete d.nhap[t]; }); return; }
  const lan = (D.nop[t]?.length || 0) + 1, r = doc(db, 'lop', L(), 'nop', `${tt.mssv}_${t}_${lan}`);
  try {
    // Giao dịch báo lỗi ngay khi mất mạng, không treo như setDoc.
    await runTransaction(db, async g => { g.set(r, { mssv: tt.mssv, tuan: String(t), lan, tl, luc: serverTimestamp() }); });
  } catch (e) {
    if (!biChan(e)) throw new Error('Chưa nộp được, có thể do mất mạng. Bài làm vẫn được lưu trên máy này, em thử lại.', { cause: e });
    cd = null; await napNop();
    throw new Error('Hệ thống không nhận bài: quiz đã đóng, hết lượt, hoặc em vừa nộp trên máy khác. Tải lại trang để xem.', { cause: e });
  }
  const k = await cham(monNay.id, t, tl);
  suaSV(d => { (d.nop[t] ||= []).push({ luc: new Date().toISOString(), tl, ...k }); delete d.nhap[t]; });
}

// Bài tập làm trên web: mỗi em một bản ghi cho mỗi buổi, sửa được cho tới khi đáp án mở (quy tắc Firestore chặn sau đó).
export async function luuBaiLam(t, tl) {
  const luc = new Date().toISOString();
  if (tt.loai !== 'sv') { D.lam[t] = { tl, luc }; return; }
  try { await setDoc(doc(db, 'lop', L(), 'baiLam', `${tt.mssv}_${t}`), { mssv: tt.mssv, tuan: String(t), tl, luc: serverTimestamp() }); }
  catch (e) { if (biChan(e)) { cd = null; throw new Error('Hệ thống không nhận: đáp án đã mở nên bài làm đã khoá. Tải lại trang để xem.', { cause: e }); } throw new Error('Chưa lưu được bài làm, có thể do mất mạng. Sửa một câu bất kì để web lưu lại.', { cause: e }); }
  D.lam[t] = { tl, luc };
}

// ---------- Giảng viên ----------
export async function danhSach() {
  const [s, g] = await Promise.all([getDocs(collection(db, 'lop', L(), 'sv')), getDocs(query(collection(db, 'ghep'), where('lop', 'array-contains', L())))]);
  const email = new Map(g.docs.filter(x => x.data().uid).map(x => [x.id, x.data().email]));
  return s.docs.map(x => ({ ma: x.id, ...x.data(), daGhep: email.get(x.id) || null })).sort((a, b) => a.stt - b.stt);
}
export async function goGhep(ma) {
  const g = await docHoacNull(doc(db, 'ghep', ma)), b = writeBatch(db);
  if (g?.uid) b.delete(doc(db, 'nguoi', g.uid));
  b.update(doc(db, 'ghep', ma), { uid: null, email: null, xacNhan: null }); await b.commit();
}
export async function nhapLop(l) {
  const x = `${l.namHoc}_${l.id}`, r = doc(db, 'lop', x), b = writeBatch(db);
  const [cu, svCu, goc] = await Promise.all([docHoacNull(r), getDocs(collection(r, 'sv')), getDocs(collection(db, 'dapAnGoc'))]);
  const { sv: ds, namHoc, ...meta } = l, co = new Set(ds.map(s => khoaMSSV(s.mssv))), m = await monCuaLop(meta);
  b.set(r, { ...meta, nam: namHoc, siSo: ds.length, caiDat: cu?.caiDat || themMs(caiDatMacDinh(m ? dsBuoi(m) : [1])), moCau: cu?.moCau || {} });
  ds.forEach((s, i) => { const m = khoaMSSV(s.mssv); b.set(doc(r, 'sv', m), { ...s, stt: i + 1 }, { merge: true });
    b.set(doc(db, 'ghep', m), { ngaySinh: s.ngaySinh, ten: `${s.ho} ${s.ten}`, lop: arrayUnion(x) }, { merge: true }); });
  const nghi = svCu.docs.filter(s => !co.has(s.id));
  for (const s of nghi) { b.update(s.ref, { nghi: true }); b.set(doc(db, 'ghep', s.id), { lop: arrayRemove(x) }, { merge: true }); }
  for (const g of goc.docs) if (m && g.id.startsWith(m.id + '_') && !g.id.endsWith('_cau')) b.set(doc(r, 'dapAn', g.id.slice(m.id.length + 1)), g.data());
  await b.commit();
  nhanDanhMuc((await getDocs(collection(db, 'lop'))).docs.map(s => s.data()));
  await chonLop(namHoc, l.id);
  return { so: ds.length, nghi: nghi.length, moi: !cu };
}
// Đáp án nạp một lần, chép vào mọi lớp; mỗi lớp mở theo cài đặt riêng.
export async function napDapAn(idMon, t, { html, khoa, moRong = {}, lo = null }) {
  const ma = (await cacMon()).find(x => x.id === idMon)?.ma; if (!ma) throw new Error('không có học phần ' + idMon);
  const b = writeBatch(db), goc = { html, khoa, ...(lo ? { lo: { html: lo.html, khoa: lo.khoa } } : {}) }; b.set(doc(db, 'dapAnGoc', `${idMon}_${t}`), goc); b.set(doc(db, 'dapAnGoc', `${idMon}_${t}_cau`), { moRong });
  const lops = (await getDocs(collection(db, 'lop'))).docs.filter(l => String(l.data().hocPhan).includes(ma));
  for (const l of lops) b.set(doc(l.ref, 'dapAn', String(t)), goc);
  await b.commit(); return lops.length;
}
export async function bangDiem() {
  const [sv, cc, phien, nop, td, bl] = await Promise.all([danhSach(), chuyenCan(), getDocs(collection(db, 'lop', L(), 'diemDanh')), getDocs(collection(db, 'lop', L(), 'nop')), getDocs(collection(db, 'lop', L(), 'tienDo')), getDocs(collection(db, 'lop', L(), 'baiLam'))]);
  const vd = new Map(td.docs.map(x => [x.id, x.data().vd || {}])), lam = new Map();
  for (const x of bl.docs.map(x => x.data())) { if (!lam.has(x.mssv)) lam.set(x.mssv, {}); lam.get(x.mssv)[x.tuan] = { tl: x.tl }; }
  // Em đổi hẳn thì xét buổi đã dạy của lớp mới.
  const daDay = { [L()]: new Set(phien.docs.map(p => p.id)) };
  for (const x of new Set(sv.map(s => s.hocCung).filter(Boolean))) daDay[x] ||= new Set((await getDocs(collection(db, 'lop', x, 'diemDanh'))).docs.map(p => p.id));
  const theo = new Map(), doc = new Map(td.docs.map(x => [x.id, Object.keys(x.data().doc || {}).length]));
  for (const x of nop.docs.map(x => x.data())) { if (!theo.has(x.mssv)) theo.set(x.mssv, []); theo.get(x.mssv).push(x); }
  return Promise.all(sv.map(async s => ({ ...s, nop: await xepNop(theo.get(s.ma) || []), soDoc: doc.get(s.ma) || 0, vd: vd.get(s.ma) || {}, lam: lam.get(s.ma) || {},
    // Lớp đã điểm danh tuần đó mà em không có bản ghi thì là vắng; tuần chưa dạy thì để trống.
    cc: Object.fromEntries(dsBuoi().map(String).map(t => [t, cc.find(x => x.mssv === s.ma && x.tuan === t) || (daDay[s.hocCung || L()]?.has(t) ? { trangThai: 'vang' } : null)])) })));
}

export const datHocCung = (ma, x) => setDoc(doc(db, 'lop', L(), 'sv', ma), { hocCung: x || null }, { merge: true });

export const datNgonNgu = (ma, x) => setDoc(doc(db, 'lop', L(), 'sv', ma), { ngonNgu: x || null }, { merge: true });

// ---------- Thuyết trình: slide/{nhóm} + các phần của file; câu hỏi không kèm MSSV, người hỏi ghi riêng ở hoiAi ----------
export const nhomCuaToi = () => tt.loai === 'sv' ? metaLop(L())?.nhom || null : null;
const r = (...x) => doc(db, 'lop', L(), ...x.map(String)), luc = x => x?.toDate().toISOString() || null;
export async function docTT() {
  const la = tt.loai === 'gv', ai = collection(db, 'lop', L(), 'hoiAi');
  const [s, q, a, ds] = await Promise.all([getDocs(collection(db, 'lop', L(), 'slide')), getDocs(collection(db, 'lop', L(), 'hoi')), getDocs(la ? ai : query(ai, where('mssv', '==', tt.mssv))), la ? danhSach() : []]);
  const chu = new Map(a.docs.map(x => [x.id, x.data().mssv])), ten = new Map(ds.map(x => [x.ma, `${x.ho} ${x.ten}`]));
  return { slide: Object.fromEntries(s.docs.map(x => [x.id, { ...x.data(), luc: luc(x.data().luc) }])),
    hoi: q.docs.map(x => ({ id: x.id, ...x.data(), luc: luc(x.data().luc), cuaToi: !la && chu.has(x.id), ...(la ? { mssv: chu.get(x.id), ten: ten.get(chu.get(x.id)) } : {}) })).sort((a, b) => (a.luc || '').localeCompare(b.luc || '')) };
}
export async function nopSlide(n, f, tien) {
  const b = new Uint8Array(await f.arrayBuffer()), ds = cat(b), ban = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => (x % 36).toString(36)).join(''); let xong = 0; tien(0);
  for (let i = 0; i < ds.length; i += 3) await Promise.all(ds.slice(i, i + 3).map(async (x, j) => { await setDoc(r('slide', n, 'phan', `${ban}_${i + j}`), { b: Bytes.fromUint8Array(x) }); tien(Math.round(++xong / ds.length * 100)); }));
  await setDoc(r('slide', n), { ten: tenGon(f.name), co: b.length, phan: ds.length, ban, luc: serverTimestamp() });
  // Bản cũ (và phần còn sót của lần nộp dở) xoá sau khi bản mới đã trọn; xoá hỏng thì cũng không ảnh hưởng bài nộp.
  getDocs(collection(db, 'lop', L(), 'slide', String(n), 'phan')).then(s => Promise.all(s.docs.filter(x => !x.id.startsWith(ban + '_')).map(x => deleteDoc(x.ref)))).catch(console.error);
}
export async function taiSlide(n, s) {
  const ds = await Promise.all(Array.from({ length: s.phan }, (_, i) => docHoacNull(r('slide', n, 'phan', `${s.ban}_${i}`)))), b = ds.every(Boolean) ? noi(ds.map(x => x.b.toUint8Array())) : null;
  if (b?.length !== s.co) throw Object.assign(new Error('Nhóm vừa nộp bản mới. Tải lại trang rồi bấm lại.'), { hien: true });
  return new Blob([b], { type: kieuTep(s.ten) });
}
export async function datHoi(den, chu) {
  const q = doc(collection(db, 'lop', L(), 'hoi')), b = writeBatch(db);
  b.set(q, { den: String(den), tu: String(nhomCuaToi()), chu, luc: serverTimestamp() }); b.set(r('hoiAi', q.id), { mssv: tt.mssv }); await b.commit();
}
export async function xoaHoi(id) { const b = writeBatch(db); b.delete(r('hoi', id)); b.delete(r('hoiAi', id)); await b.commit(); }
export const hoiGV = n => docHoacNull(r('hoiGV', n)).catch(e => { if (tt.loai === 'sv' && biChan(e)) return null; throw e; });
export const luuHoiGV = (n, d) => setDoc(r('hoiGV', n), d);

// ---------- Bình chọn: phieu không có MSSV; daBau/{mssv}_{nhóm} trỏ tới phiếu, chỉ em đó đọc được ----------
export async function docBC() {
  const la = tt.loai === 'gv', c = await docHoacNull(r('binhChon', 'chung')), mo = c?.mo || [];
  if (la) { const phieu = {}; for (const x of (await getDocs(collection(db, 'lop', L(), 'phieu'))).docs) (phieu[x.data().den] ||= []).push(x.data().diem); return { mo, phieu }; }
  const cuaToi = {}; await Promise.all(mo.filter(n => +n !== +nhomCuaToi()).map(async n => { const b = await docHoacNull(r('daBau', `${tt.mssv}_${n}`)); if (b) cuaToi[n] = (await docHoacNull(r('phieu', b.p)))?.diem; }));
  return { mo, cuaToi };
}
export async function guiBC(diem) { // mỗi lượt ghi 3 nhóm: quy tắc Firestore giới hạn số lần tra cứu trong một lượt
  const ds = Object.entries(diem); for (let i = 0; i < ds.length; i += 3) await guiBC3(ds.slice(i, i + 3));
}
async function guiBC3(ds) {
  const b = writeBatch(db);
  await Promise.all(ds.map(async ([n, x]) => { const k = r('daBau', `${tt.mssv}_${n}`), cu = await docHoacNull(k);
    if (cu) b.update(r('phieu', cu.p), { diem: x }); else { const p = doc(collection(db, 'lop', L(), 'phieu')); b.set(p, { den: String(n), diem: x }); b.set(k, { p: p.id }); } }));
  await b.commit();
}
// Điểm chấm theo tiêu chí: cham/{nhóm} = { c: của nhóm, r: { mssv: của riêng em } }.
export const docCham = async () => Object.fromEntries((await getDocs(collection(db, 'lop', L(), 'cham'))).docs.map(x => [x.id, { c: {}, r: {}, ...x.data() }]));
export const luuCham = (n, d) => setDoc(r('cham', n), { c: d.c, r: d.r, luc: serverTimestamp() });
export const moBC = mo => setDoc(r('binhChon', 'chung'), { mo: mo.map(String) });
export async function datNhom(nhom) { const b = writeBatch(db); for (const [m, n] of Object.entries(nhom)) b.set(r('sv', m), { nhom: n || null }, { merge: true }); await b.commit(); }

// ---------- Điểm danh ----------
const metaLop = x => dm.flatMap(n => n.lop).find(l => L({ nam: l.nam, id: l.id }) === x);
export const khoaLop = () => L();
// Các lớp cùng năm học, cùng học phần: sinh viên được học ghép qua lại.
export function lopAnhEm() { const m = metaLop(L()); return dm.flatMap(n => n.lop).filter(l => l.nam === m.nam && l.hocPhan === m.hocPhan).map(l => ({ L: L({ nam: l.nam, id: l.id }), id: l.id })); }
const banGhi = s => s.docs.map(x => ({ ...x.data(), luc: x.data().luc?.toMillis() ?? null }));
async function chuyenCan() { return banGhi(await getDocs(collection(db, 'lop', L(), 'chuyenCan'))); }

// Mở phiên: phát trước mã cho khoảng một phút, 20 giây nạp thêm một lần, nên mạng chậm vẫn đổi mã đều.
export async function moPhien(tuan, khiLoi) {
  const r = doc(db, 'lop', L(), 'diemDanh', String(tuan)), x = L();
  const t0 = Date.now(); await setDoc(r, { mo: true, ma: {}, luc: serverTimestamp() });
  const lech = (await getDocFromServer(r)).data().luc.toMillis() - (t0 + Date.now()) / 2; // giờ máy chủ trừ giờ máy này
  const gio = () => Date.now() + lech; let ma = [], dong = false;
  const nap = async () => {
    if (dong) return;
    const n = gio(); ma = ma.filter(m => m.tu > n - HAN_MA - 2000);
    let k = ma.length ? ma.at(-1).tu + DOI_MA : Math.floor(n); if (k < n) k = Math.floor(n);
    for (; k < n + 60000; k += DOI_MA) ma.push({ ma: taoMa(), tu: Math.floor(k) });
    await setDoc(r, { mo: true, ma: Object.fromEntries(ma.map(m => [m.ma, m.tu])), luc: serverTimestamp() });
  };
  await nap();
  const hen = setInterval(() => nap().then(() => khiLoi(null), khiLoi), 20000);
  return { L: x, tuan: String(tuan), maHienTai: () => { const n = gio(); return ma.findLast(m => m.tu <= n && n < m.tu + DOI_MA)?.ma || null; },
    dong: async () => { dong = true; clearInterval(hen); await setDoc(r, { mo: false, ma: {}, luc: serverTimestamp() }); } };
}
// Theo dõi trực tiếp: em của lớp này (dù học ở đâu) và em lớp khác đang ngồi ở lớp này.
export function theoDoi(tuan, bao) {
  const goc = L(), t = String(tuan), phan = {}, ten = new Map(); let song = true;
  const gui = async () => {
    const ds = Object.entries(phan).flatMap(([lopGoc, d]) => d.map(x => ({ ...x, lopGoc })));
    await Promise.all(ds.filter(d => d.lopGoc !== goc && !ten.has(d.mssv)).map(async d => ten.set(d.mssv, (await docHoacNull(doc(db, 'ghep', d.mssv)))?.ten || d.mssv)));
    if (song) bao(ds.map(d => ({ ...d, ten: ten.get(d.mssv) })));
  };
  const huy = lopAnhEm().map(l => onSnapshot(l.L === goc ? query(collection(db, 'lop', goc, 'chuyenCan'), where('tuan', '==', t))
    : query(collection(db, 'lop', l.L, 'chuyenCan'), where('tuan', '==', t), where('lopDu', '==', goc)), s => { phan[l.L] = banGhi(s); gui().catch(console.error); }, console.error));
  return () => { song = false; huy.forEach(f => f()); };
}
// Mã máy ở tuần gần nhất trước đó, để biết em nào đổi máy.
export async function mayTruoc(tuan) {
  const ra = {}; for (const l of lopAnhEm()) for (const x of banGhi(await getDocs(collection(db, 'lop', l.L, 'chuyenCan'))).sort((a, b) => a.tuan - b.tuan)) if (x.may && +x.tuan < +tuan) ra[x.mssv] = x.may;
  return ra;
}
export async function suaChuyenCan(mssv, tuan, trangThai) {
  const r = doc(db, 'lop', L(), 'chuyenCan', `${mssv}_${tuan}`);
  if (!trangThai) return deleteDoc(r);
  await runTransaction(db, async g => { const c = await g.get(r); if (c.exists()) g.update(r, { trangThai }); else g.set(r, { mssv, tuan: String(tuan), lopDu: L(), trangThai, luc: serverTimestamp(), tay: true }); });
}
export async function chuyenCanCuaToi() {
  if (tt.loai !== 'sv') return [];
  return banGhi(await getDocs(query(collection(db, 'lop', L(), 'chuyenCan'), where('mssv', '==', tt.mssv))));
}
// Trả { ok, chu, thuLai }
export async function diemDanh({ L: du, tuan, ma }) {
  if (tt.loai !== 'sv') return { ok: false, chu: 'Chỉ tài khoản sinh viên mới điểm danh được.' };
  const lopDu = metaLop(du) || await docHoacNull(doc(db, 'lop', du)).catch(() => null);
  const cua = dm.flatMap(n => n.lop), nha = cua.find(l => L({ nam: l.nam, id: l.id }) === du) || cua.find(l => lopDu && l.nam === lopDu.nam && l.hocPhan === lopDu.hocPhan);
  if (!nha) return { ok: false, chu: 'Em không thuộc lớp nào của học phần này.' };
  const goc = L({ nam: nha.nam, id: nha.id }), r = doc(db, 'lop', goc, 'chuyenCan', `${tt.mssv}_${tuan}`), may = maMay();
  const daCo = async () => { const c = await docHoacNull(r).catch(() => null); return c && { ok: true, chu: `Tuần ${tuan} em đã được điểm danh rồi.` }; };
  const nho = `hh:dd:${du}_${tuan}`, truoc = localStorage.getItem(nho);
  if (truoc && truoc !== tt.mssv) return { ok: false, chu: 'Trình duyệt này đã điểm danh cho một bạn khác trong buổi này. Em dùng máy của mình, hoặc báo giảng viên điểm danh tay.' };
  try {
    await runTransaction(db, async g => {
      g.set(r, { mssv: tt.mssv, tuan, lopDu: du, ma, may, dd: dacDiem(), luc: serverTimestamp(), trangThai: 'co_mat' });
      g.set(doc(db, 'lop', du, 'diemDanh', tuan, 'may', may), { mssv: tt.mssv, lopGoc: goc });
    });
  } catch (e) {
    if (!biChan(e)) return { ok: false, thuLai: true, chu: 'Chưa gửi được, có thể do mạng. Quét lại mã đang hiện.' };
    return await daCo() || { ok: false, thuLai: true, chu: 'Mã này không còn hiệu lực. Quét lại mã đang hiện trên màn chiếu.' };
  }
  localStorage.setItem(nho, tt.mssv);
  return { ok: true, chu: `Đã điểm danh tuần ${tuan}, lớp ${lopDu.id}${goc === du ? '' : `. Em học ghép, chuyên cần vẫn tính ở lớp ${nha.id}`}.` };
}
