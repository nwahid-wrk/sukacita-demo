document.documentElement.classList.add('js');
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tampak'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.muncul').forEach((n) => io.observe(n));
const mb = document.querySelector('.buka-menu'), mn = document.querySelector('.nav nav');
if (mb) { const s = (v) => { mn.classList.toggle('buka', v); mb.setAttribute('aria-expanded', v); }; mb.onclick = () => s(!mn.classList.contains('buka')); mn.onclick = () => s(false); addEventListener('keydown', (e) => e.key === 'Escape' && s(false)); }
// strip amplop bergeser halus saat digulir
const st = [...document.querySelectorAll('.strip img')];
if (st.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let t = 0; const g = () => { t = 0; st.forEach((n, i) => (n.style.translate = `0 ${-Math.min(10, scrollY / (i % 2 ? 60 : 90))}%`)); };
  addEventListener('scroll', () => (t ||= requestAnimationFrame(g)), { passive: true });
}
// halaman detail: hitung tambahan dan susun pesan order
const f = document.getElementById('order');
if (f) {
  const d = JSON.parse(f.dataset.isi), rp = (n) => 'Rp' + n.toLocaleString('id-ID');
  const hitung = () => {
    const p = [...f.querySelectorAll('input:checked')].map((n) => d.tambah[n.value]);
    document.getElementById('total').textContent = rp(d.harga + p.reduce((a, x) => a + x.rp, 0));
    document.getElementById('rincian').textContent = `Undangan ${rp(d.harga)}` + p.map((x) => ` + ${x.nama.toLowerCase()} ${rp(x.rp)}`).join('');
    const a = document.getElementById('kirim-order');
    if (d.wa) a.href = `https://wa.me/${d.wa}?text=` + encodeURIComponent(`Halo SUKACITA, aku mau order undangan ${d.nama}${p.length ? ' dengan tambahan ' + p.map((x) => x.nama).join(', ') : ''}. Totalnya ${rp(d.harga + p.reduce((s, x) => s + x.rp, 0))}, ya?`);
  };
  f.addEventListener('change', hitung); hitung();
}
