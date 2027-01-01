/* Perilaku bersama tema Basic (Minimalis, Islami, Vintage). Tiap tema memanggil window.BASIC(S, {usai, mulai, susun}). */
window.BASIC = (S, khas = {}) => {
  const { D, $, el } = S, menu = document.querySelector('nav');
  for (const s of ['wanita', 'pria']) if (!D[s].foto) $('foto-' + s).closest('.person').classList.add('tanpa-foto');
  const [thn, bln, hr] = (D.tanggal || '').split('-').map(Number);

  /* kalender satu bulan, hari acara ditandai */
  function kalender(bhs) {
    const K = $('kalender'); if (!hr) { K.hidden = true; return; }
    const lok = bhs === 'en' ? 'en-GB' : 'id-ID', tgl = (d, f) => new Date(Date.UTC(thn, bln - 1, d)).toLocaleDateString(lok, { ...f, timeZone: 'UTC' });
    const geser = (new Date(Date.UTC(thn, bln - 1, 1)).getUTCDay() + 6) % 7, banyak = new Date(Date.UTC(thn, bln, 0)).getUTCDate(), kotak = (tag, t, c = '') => el(tag, { textContent: t, className: c });
    K.replaceChildren(kotak('h3', tgl(1, { month: 'long', year: 'numeric' })), el('div', { className: 'kisi', ariaHidden: 'true' }, [
      ...Array.from({ length: 7 }, (_, i) => kotak('small', new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(lok, { weekday: bhs === 'en' ? 'narrow' : 'short', timeZone: 'UTC' }))),
      ...Array.from({ length: geser }, () => el('span')), ...Array.from({ length: banyak }, (_, i) => kotak('span', i + 1, i + 1 === hr ? 'hari-h' : ''))]));
  }
  let tiket = null;
  function susun() {
    tiket = S.kartuTiket(); document.querySelectorAll('.pass,.bank,.story li').forEach((n) => (n.dataset.io = ''));
    $('acara').hidden = !D.acara.length && !D.dress;
    khas.susun?.({ thn, bln, hr });
    const tujuan = [...menu.children].filter((b) => !(b.hidden = $(b.dataset.go).hidden));
    tujuan.forEach((b) => (b.onclick = () => $(b.dataset.go).scrollIntoView()));
    const tandai = () => { let kini = tujuan[0]; for (const b of tujuan) if ($(b.dataset.go).getBoundingClientRect().top < innerHeight * 0.45) kini = b; if (innerHeight + scrollY >= document.body.scrollHeight - 200) kini = tujuan.at(-1); tujuan.forEach((b) => b.classList.toggle('on', b === kini)); };
    addEventListener('scroll', tandai, { passive: true }); tandai();
  }
  /* teks dibesarkan sampai memenuhi lebar; nama yang sangat panjang boleh turun baris */
  function penuhi() {
    for (const p of document.querySelectorAll('.pas')) {
      const gaya = getComputedStyle(p), lebar = p.clientWidth - parseFloat(gaya.paddingLeft) - parseFloat(gaya.paddingRight), maks = parseFloat(gaya.getPropertyValue('--maks')) / 100 * innerHeight || 200;
      for (const n of p.querySelector('[data-k]') ? p.querySelectorAll('[data-k]') : [p]) {
        const ukur = (t) => { const c = el('span', { textContent: t }); c.style.cssText = 'font-size:100px;white-space:nowrap;position:absolute;visibility:hidden;transform:none;transition:none'; p.append(c); const w = c.offsetWidth || 1; c.remove(); return (lebar / w) * 98; };
        n.style.cssText = ''; const t = n.textContent.trim(), kata = t.split(/\s+/); let uk = Math.min(maks, ukur(t));
        if (uk < 46 && kata.length > 1) uk = Math.min(64, ...kata.map(ukur)); else n.style.whiteSpace = 'nowrap';
        n.style.fontSize = Math.max(14, uk).toFixed(1) + 'px';
      }
    }
  }
  return {
    galeriBiasa: true, buka: { hujan: null, usai: khas.usai ?? 900, auto: 0 },
    terjemah(bhs, T) { if (!tiket) susun(); tiket(bhs, T); kalender(bhs); khas.terjemah?.(bhs, T); },
    muat() { penuhi(); S.muatNama('.nama-home,.nama-akhir' + (khas.nama || '')); S.muatNama('.person h3', undefined, 20); },
    mulai(c, W) { c.classList.add('buka'); khas.mulai?.(c, W); },
  };
};
