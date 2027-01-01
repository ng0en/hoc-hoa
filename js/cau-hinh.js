// Cấu hình Firebase của web gộp, project hoc-hoa-dhsp (Console > Project settings > Your apps).
// Các giá trị này không phải mật khẩu: dữ liệu được bảo vệ bằng quy tắc Firestore. Không dùng cấu hình của ba web cũ.
export const firebaseConfig = {
  apiKey: 'AIzaSyC5lfzkADvSedejNjsfulG0zmPWSET5SO4',
  authDomain: 'hoc-hoa-dhsp.firebaseapp.com',
  projectId: 'hoc-hoa-dhsp',
  storageBucket: 'hoc-hoa-dhsp.firebasestorage.app',
  messagingSenderId: '112571007602',
  appId: '1:112571007602:web:1a683903232a7c04d5b8eb',
};

const trenMay = ['localhost', '127.0.0.1'].includes(location.hostname), co = new URLSearchParams(location.search);
export const giaLap = trenMay && co.has('gia-lap');         // ?gia-lap: dùng bộ giả lập Firebase trên máy
export const chayThu = !giaLap && (!firebaseConfig || (trenMay && co.has('thu'))); // ?thu: bỏ qua Firebase
