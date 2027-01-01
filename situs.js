document.documentElement.classList.add('js');
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tampak'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.muncul').forEach((n) => io.observe(n));
const mb = document.querySelector('.buka-menu'), mn = document.querySelector('.nav nav');
if (mb) { const s = (v) => { mn.classList.toggle('buka', v); mb.setAttribute('aria-expanded', v); }; mb.onclick = () => s(!mn.classList.contains('buka')); mn.onclick = (e) => e.target.closest('a') && s(false); addEventListener('keydown', (e) => e.key === 'Escape' && s(false)); }
// dropdown Template: kursor cukup diarahkan, sentuhan dan keyboard lewat tombolnya
const tr = document.querySelector('.turun');
if (tr) {
  const b = tr.querySelector('button'), s = (v) => { tr.classList.toggle('buka', v); b.setAttribute('aria-expanded', v); }, kursor = (e) => e.pointerType === 'mouse' && matchMedia('(min-width:761px)').matches; let t;
  b.onclick = (e) => s(e.detail && tr.dataset.arah ? true : !tr.classList.contains('buka'));
  tr.addEventListener('pointerenter', (e) => { if (!kursor(e)) return; clearTimeout(t); tr.dataset.arah = '1'; s(true); }); tr.addEventListener('pointerleave', (e) => { if (!kursor(e)) return; delete tr.dataset.arah; t = setTimeout(() => s(false), 160); });
  tr.querySelector('.panel').onclick = (e) => e.target.closest('a') && s(false); tr.addEventListener('focusout', (e) => e.relatedTarget && !tr.contains(e.relatedTarget) && s(false));
  addEventListener('pointerdown', (e) => tr.contains(e.target) || s(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape' && tr.classList.contains('buka')) { s(false); b.focus(); } });
}
const garis = () => document.querySelector('.nav')?.classList.toggle('gulir', scrollY > 8); addEventListener('scroll', garis, { passive: true }); garis();
// animasi: judul per kata, bagian yang tertahan lalu bergeser ke samping, undangan yang membesar, kursor panah
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, batas = (v) => Math.min(1, Math.max(0, v));
if (!tenang) {
  document.documentElement.classList.add('gerak');
  for (const j of document.querySelectorAll('h2.besar,h2.sedang,.penutup h2')) {
    j.replaceChildren(...j.textContent.trim().split(/\s+/).flatMap((k, i) => { const l = document.createElement('span'), d = document.createElement('span'); l.className = 'kata'; d.textContent = k; d.style.setProperty('--i', i); l.append(d); return i ? [' ', l] : [l]; }));
    io.observe(j);
  }
  const st = [...document.querySelectorAll('.strip img')], pg = document.querySelector('.pengalaman'), rel = pg?.querySelector('.rel'), lu = document.querySelector('.luas'), lebar = matchMedia('(min-width:901px) and (min-height:600px)');
  let t = 0;
  const nav = document.querySelector('.nav'), tinggi = () => nav?.offsetHeight || 0, maju = (n) => { const r = n.getBoundingClientRect(), a = tinggi(); return batas((a - r.top) / Math.max(1, r.height - innerHeight + a)); };
  const g = () => {
    t = 0; st.forEach((n, i) => (n.style.translate = `0 ${-Math.min(10, scrollY / (i % 2 ? 60 : 90))}%`));
    if (pg) { const p = lebar.matches ? maju(pg) : 0; rel.style.translate = lebar.matches ? `${-batas((p - .06) / .86) * Math.max(0, rel.scrollWidth - document.documentElement.clientWidth)}px 0` : ''; const m = p > .3; pg.classList.toggle('malam', m); nav?.classList.toggle('malam', m && pg.getBoundingClientRect().bottom > tinggi()); }
    if (lu) { const r = lu.getBoundingClientRect(); lu.style.setProperty('--p', batas((innerHeight * .45 - r.top) / (r.height - innerHeight * .75)).toFixed(4)); }
  };
  addEventListener('scroll', () => (t ||= requestAnimationFrame(g)), { passive: true }); addEventListener('resize', g); addEventListener('load', g); g();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  const v = document.querySelector('.luas video');
  if (v) new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.src ||= matchMedia('(max-width:760px)').matches ? v.dataset.hp : v.dataset.lebar; v.play().then(() => v.classList.add('main'), () => {}); } else v.pause(); }, { rootMargin: '200px 0px' }).observe(v);
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && document.querySelector('.panggung,.strip')) {
    const k = document.createElement('div'); k.className = 'kursor'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>'; document.body.append(k);
    let x = 0, y = 0, a = 0, b = 0, aktif = false, jalan = 0;
    const ikut = () => { a += (x - a) * .2; b += (y - b) * .2; k.style.transform = `translate3d(${a}px,${b}px,0)`; jalan = aktif || Math.abs(x - a) + Math.abs(y - b) > .5 ? requestAnimationFrame(ikut) : 0; };
    const cek = (n) => { const s = !!n?.closest?.('a.panggung,.kartu5 a,.strip a,.bingkai'); if (s && !aktif) { if (!k.classList.contains('ada')) { a = x; b = y; } } aktif = s; k.classList.toggle('ada', s); jalan ||= requestAnimationFrame(ikut); };
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; cek(e.target); }, { passive: true });
    addEventListener('scroll', () => aktif && cek(document.elementFromPoint(x, y)), { passive: true }); document.documentElement.addEventListener('pointerleave', () => cek(null));
  }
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
    if (d.wa) a.href = `https://wa.me/${d.wa}?text=` + encodeURIComponent(`Halo SUKACITA, aku mau order undangan ini:\n\nTemplate: ${d.nama}\nTambahan: ${p.map((x) => x.nama).join(', ') || 'Tidak ada'}\nTotal: ${rp(d.harga + p.reduce((s, x) => s + x.rp, 0))}${d.demo ? `\n\nLihat template: ${location.origin + location.pathname.replace('/template/', '/contoh/')}` : ''}`);
    document.getElementById('order-menu').href = a.href;
  };
  f.addEventListener('change', hitung); hitung();
}
// halaman request: 1-3 referensi menjadi pesan WhatsApp
const fr = document.getElementById('request');
if (fr) {
  const k = document.getElementById('hitung-ref'), a = document.getElementById('kirim-request'), L = [...fr.querySelectorAll('[name=link]')], C = [...fr.querySelectorAll('[name=ref]')], awal = a.href;
  const sah = (v) => { try { const u = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v); return /\.[a-z]{2,}$/i.test(u.hostname) ? u.href : ''; } catch { return ''; } };
  const susun = () => {
    const isi = L.map((n) => n.value.trim()), link = isi.map((v) => v && sah(v)), P = C.filter((n) => n.checked), n = link.filter(Boolean).length + P.length, salah = isi.some((v, i) => v && !link[i]);
    L.forEach((x, i) => { x.setAttribute('aria-invalid', !!(isi[i] && !link[i])); x.disabled = !isi[i] && n >= 3; }); C.forEach((x) => (x.disabled = !x.checked && n >= 3));
    const siap = n > 0 && n <= 3 && !salah; k.classList.remove('salah'); k.textContent = salah ? 'Ada link yang belum benar' : n > 3 ? 'Maksimal 3 referensi' : n ? `${n} dari 3 referensi` : 'Belum ada referensi';
    const R = [...link.filter(Boolean), ...P.map((x) => x.dataset.nama + (x.dataset.demo ? `: ${fr.dataset.asal}/contoh/${x.value}` : ''))], suka = fr.suka.value.trim(), tgl = fr.tanggal.value && new Date(fr.tanggal.value + 'T00:00:00Z').toLocaleDateString('id-ID', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
    a.href = fr.dataset.wa && siap ? `https://wa.me/${fr.dataset.wa}?text=` + encodeURIComponent(`Halo SUKACITA, aku mau request template undangan.\n\nReferensi:\n${R.map((x, i) => `${i + 1}. ${x}`).join('\n')}${suka ? `\n\nYang aku suka: ${suka}` : ''}${tgl ? `\n\nTanggal acara: ${tgl}` : ''}`) : awal;
    return siap;
  };
  fr.addEventListener('input', susun); fr.addEventListener('submit', (e) => e.preventDefault());
  a.addEventListener('click', (e) => { if (!susun()) { e.preventDefault(); k.classList.add('salah'); if (/Belum/.test(k.textContent)) k.textContent = 'Masukkan minimal 1 referensi dulu'; } });
  addEventListener('pageshow', susun); susun();
}
