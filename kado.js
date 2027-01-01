/* Kado terbuka: tutup terangkat, tumpukan kartu naik dari dalam kotak, lalu menyebar ke tempatnya. Dimuat sebelum undangan.js. */
window.KADO = ({ reduksi, setAuto }) => {
  const a = document.getElementById('kado'), bk = document.getElementById('banks'), pt = document.getElementById('petunjuk'), [kotak, depan, tutup] = a.querySelectorAll('img'), [X, DALAM, BERDIRI, LEPAS_] = a.dataset.posisi.split(',').map(Number);
  const SINGGAH = 'translate(23%,-24%) rotate(15deg) scale(.94)', lembut = 'cubic-bezier(.45,0,.2,1)';
  a.onclick = () => {
    if (a.getAttribute('aria-expanded') === 'true') return;
    setAuto(false); const kini = getComputedStyle(tutup).transform; a.setAttribute('aria-expanded', 'true'); pt.classList.add('pergi');
    if (reduksi) { tutup.style.cssText = `transform:${SINGGAH};z-index:0`; bk.hidden = false; return; }
    for (const g of [kotak, depan, tutup]) g.animate([{ transform: kini }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(2.5deg)' }, { transform: 'rotate(-1.5deg)' }, { transform: 'none' }], { duration: 430, easing: 'ease-in-out' });
    /* tutup naik lurus dulu, baru bergeser dan bersandar di belakang kotak */
    tutup.animate([
      { transform: 'none', easing: 'cubic-bezier(.3,0,.3,1)' },
      { transform: 'translate(1%,-44%) rotate(-5deg)', offset: .48, easing: 'cubic-bezier(.45,0,.3,1)' },
      { transform: 'translate(21%,-46%) rotate(8deg) scale(.96)', offset: .7, easing: 'cubic-bezier(.5,0,.3,1)' },
      { transform: SINGGAH },
    ], { duration: 1500, delay: 400, fill: 'forwards' });
    setTimeout(() => (tutup.style.zIndex = 0), 400 + 1500 * .7);
    setTimeout(() => { bk.hidden = false; keluar(); }, 820);
  };
  /* kartu diukur di posisi akhirnya, lalu dianimasikan dari dalam kotak (transform saja, jadi tetap mulus di HP) */
  function keluar() {
    const E = a.getBoundingClientRect(), W = E.width, K = [...bk.children], n = K.length, R = K.map((k) => k.getBoundingClientRect()), TOTAL = 3000, PUNCAK = .42, LEPAS = .5;
    const lebar = Math.max(...R.map((r) => r.width)), tinggi = Math.max(...R.map((r) => r.height)), besar = Math.min(W * .44 / lebar, W * .62 / tinggi), kecil = Math.min(W * .34 / lebar, W * .3 / tinggi);
    K.forEach((k, i) => {
      const r = R[i], m = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, dx = E.left + W * X - (r.left + r.width / 2);
      const T = (x, bawah, s, put) => `translate3d(${dx + x}px,${E.top + bawah - (r.height * s) / 2 - (r.top + r.height / 2)}px,0) rotate(${put}deg) scale(${s})`;
      k.animate([
        { transform: T(m * 2, W * DALAM, kecil, 0), zIndex: 3, easing: 'cubic-bezier(.35,0,.25,1)' },
        { transform: T(m * W * .13, W * (BERDIRI + Math.abs(m) * .015), besar, m * 7), zIndex: 3, offset: PUNCAK, easing: 'cubic-bezier(.4,0,.6,1)' },
        { transform: T(m * W * .2, W * LEPAS_, besar, m * 9), zIndex: 3, offset: LEPAS, easing: 'steps(1)' },
        { transform: T(m * W * .2, W * LEPAS_, besar, m * 9), zIndex: 7, offset: LEPAS + .001, easing: 'cubic-bezier(.6,0,.16,1)' },
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', zIndex: 7 },
      ], { duration: TOTAL, fill: 'backwards' });
    });
    /* halaman memanjang dan layar mengikuti kartu dengan irama yang sama */
    const H = bk.parentElement, penuh = H.offsetHeight, jarak = bk.offsetHeight + 26, jeda = TOTAL * LEPAS, sisa = TOTAL - jeda;
    H.animate([{ height: penuh - jarak + 'px' }, { height: penuh + 'px' }], { duration: sisa, delay: jeda, easing: 'cubic-bezier(.6,0,.16,1)', fill: 'backwards' });
    const geser = Math.max(0, Math.min(bk.getBoundingClientRect().bottom + 24 - innerHeight, E.top - W * .4 - 12)); if (geser > 4) ikuti(geser, sisa, jeda);
  }
  function ikuti(jarak, lama, tunda) {
    const y0 = scrollY, ev = ['wheel', 'touchstart', 'keydown', 'pointerdown']; let batal = false, t0 = 0; const stop = () => (batal = true); ev.forEach((e) => addEventListener(e, stop, { passive: true, once: true }));
    const f = (t) => { if (batal) return; t0 ||= t; const p = Math.min(1, (t - t0) / lama), q = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; scrollTo(0, y0 + jarak * q); if (p < 1) requestAnimationFrame(f); else ev.forEach((e) => removeEventListener(e, stop)); };
    setTimeout(() => requestAnimationFrame(f), tunda);
  }
};
