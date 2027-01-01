/* Minimalis: tanggal acara ditulis sebagai angka besar. */
window.GAYA = (S) => window.BASIC(S, {
  usai: 1150,
  susun({ thn, bln, hr }) { const a = S.$('angka'); if (!hr) a.hidden = true; else a.textContent = [hr, bln, thn % 100].map((n) => String(n).padStart(2, '0')).join('.'); },
});
