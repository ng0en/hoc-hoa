// Gắn mô hình 3D vào các chỗ <figure data-3d="phân tử; phep|daodong; lớp1, lớp2">; chỉ dựng khi cuộn tới gần.
export function ganHinh(goc) {
  const io = new IntersectionObserver(ds => ds.filter(x => x.isIntersecting).forEach(async x => {
    io.unobserve(x.target);
    const [pt, che, lop] = x.target.dataset['3d'].split(';').map(t => t.trim()), { gan3D } = await import('./ba-chieu.js');
    await gan3D(x.target.querySelector('.cho'), { pt, che: che || 'phep', lop: lop?.split(',').map(t => t.trim()).filter(Boolean), gon: true });
  }), { rootMargin: '300px' });
  goc.querySelectorAll('[data-3d]').forEach(f => io.observe(f));
}
