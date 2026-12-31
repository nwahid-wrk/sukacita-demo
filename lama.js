// Dipakai contoh template Floral, Adat, dan Game: gambar tidak bisa disalin, tombol kembali.
for (const j of ['contextmenu', 'dragstart']) addEventListener(j, (e) => { if (!e.target.closest?.('input,textarea')) e.preventDefault(); }, true);
(() => {
  const k = document.querySelector('.kembali'); if (!k) return;
  document.querySelector('#openBtn,#start')?.addEventListener('click', () => k.classList.add('ringkas'));
  if (!document.referrer) return;
  const r = new URL(document.referrer), a = new URL(k.href), dasar = a.pathname.replace(/template\/[^/]+\/?$/, '');
  if (r.origin === a.origin && r.pathname.startsWith(dasar) && r.pathname !== location.pathname) k.href = r.href;
})();
