/* Perilaku khusus tema Floral: kartu acara dengan tanggal kecil, menu bawah, kelopak pelan. Dimuat sebelum undangan.js. */
window.GAYA = (S) => {
  const { D, $ } = S, menu = document.querySelector('nav');
  // tanpa foto, hanya nama mempelai yang tampil
  for (const s of ['wanita', 'pria']) if (!D[s].foto) $('foto-' + s).closest('.person').classList.add('tanpa-foto');
  S.kelopakPelan();

  let tiket = null;
  function susun() {
    tiket = S.kartuTiket();
    const tujuan = [...menu.children].filter((b) => !(b.hidden = $(b.dataset.go).hidden)); menu.style.gridTemplateColumns = `repeat(${tujuan.length},1fr)`;
    tujuan.forEach((b) => (b.onclick = () => $(b.dataset.go).scrollIntoView()));
    const tandai = () => { let kini = tujuan[0]; for (const b of tujuan) if ($(b.dataset.go).getBoundingClientRect().top < innerHeight * 0.45) kini = b; if (innerHeight + scrollY >= document.body.scrollHeight - 200) kini = tujuan.at(-1); tujuan.forEach((b) => b.classList.toggle('on', b === kini)); };
    addEventListener('scroll', tandai, { passive: true }); tandai();
  }
  return {
    galeriBiasa: true, buka: { hujan: null, usai: 700, auto: 0 },
    terjemah(bhs, T) { if (!tiket) susun(); tiket(bhs, T); },
    muat() { S.muatNama('#cover h1,#home h2,#akhir h2'); },
    mulai(c) { c.classList.add('buka'); },
  };
};
