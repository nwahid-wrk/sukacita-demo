/* Perilaku khusus tema Tirai Beludru: tirai dan segel di sampul, kalender, amplop digital. Dimuat sebelum undangan.js. */
window.GAYA = (S) => {
  const { D, $, el } = S;
  const inisial = ['wanita', 'pria'].map((s) => (D[s].panggilan || '').trim()[0] || '').join('');
  document.querySelectorAll('.segel i').forEach((i) => (i.dataset.i = inisial));
  for (const s of ['wanita', 'pria']) if (!D[s].foto) { $('foto-' + s).classList.add('polos'); $('foto-' + s).textContent = (D[s].panggilan || '').trim()[0] || ''; }

  /* kalender bulan acara, hari H ditandai hati */
  const HATI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.3A5.2 5.2 0 0112 5.6a5.2 5.2 0 019.5 2.7C21.5 15 12 21 12 21z"/></svg>';
  const HARI = { id: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };
  function kalender(bhs) {
    const f = (o) => new Intl.DateTimeFormat(bhs === 'en' ? 'en-GB' : 'id-ID', { timeZone: 'UTC', ...o }).format(new Date(D.tanggal + 'T00:00:00Z'));
    const [th, bl, hr] = D.tanggal.split('-').map(Number), awal = (new Date(Date.UTC(th, bl - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(th, bl, 0)).getUTCDate(), bulan = `${f({ month: 'long' })} ${th}`;
    $('t-hari').textContent = hr; $('t-nama').textContent = f({ weekday: 'long' }); $('t-bulan').textContent = bulan;
    const tb = el('tbody'); let tr;
    for (let i = 0; i < Math.ceil((awal + n) / 7) * 7; i++) { if (i % 7 === 0) tb.append((tr = el('tr'))); const d = i - awal + 1, td = el('td'); if (d === hr) { td.className = 'hari'; td.innerHTML = HATI + d; } else if (d > 0 && d <= n) td.textContent = d; tr.append(td); }
    $('kal').replaceChildren(el('h3', { textContent: bulan }), el('table', {}, [el('thead', {}, [el('tr', {}, HARI[bhs].map((x) => el('th', { textContent: x, scope: 'col' })))]), tb]));
  }
  function terjemah(bhs, T) {
    if (D.tanggal) return kalender(bhs);
    $('t-hari').hidden = $('kal').hidden = true; $('kal').parentElement.classList.add('satu'); $('t-nama').textContent = T.tgl;
  }
  /* nama panjang dikecilkan supaya tidak terpotong di tengah kata */
  function muat() {
    for (const h of document.querySelectorAll('.isi h1,#home h2,#akhir h2')) {
      h.style.fontSize = ''; const lebar = h.parentElement.clientWidth - (h.closest('.isi') ? 48 : 0); if (!(lebar > 0)) continue;
      const uk = parseFloat(getComputedStyle(h).fontSize), c = el('span'); c.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;max-width:none;font:${uk}px var(--script)`; document.body.append(c);
      const besar = Math.max(...[...h.querySelectorAll('[data-k]')].flatMap((n) => n.textContent.split(/\s+/)).map((k) => { c.textContent = k; return c.offsetWidth; })); c.remove();
      if (besar > lebar - 12) h.style.fontSize = Math.max(26, (uk * (lebar - 12)) / besar).toFixed(1) + 'px';
    }
  }

  $("amplop").onclick = () => { const a=$("amplop"), bk=$("banks"); if(a.ariaExpanded==="true")return;
    S.setAuto(false); a.ariaExpanded="true"; a.classList.add("pecah"); $("petunjuk").classList.add("pergi");
    const tutup=a.querySelector(".a-tutup"), surat=a.querySelector(".a-surat"), naikSurat="translateY(-98%)";
    if(S.reduksi){ tutup.style.cssText="transform:rotateX(180deg);z-index:1"; surat.style.transform=naikSurat; bk.hidden=false; return; }
    const lembut="cubic-bezier(.45,0,.2,1)";
    tutup.animate([{transform:"perspective(1100px) rotateX(0deg)",filter:"brightness(1)"},{transform:"perspective(1100px) rotateX(90deg)",filter:"brightness(1.35)",offset:.45},{transform:"perspective(1100px) rotateX(180deg)",filter:"brightness(.8)"}],{duration:1100,delay:420,easing:lembut,fill:"both"});
    setTimeout(()=>tutup.style.zIndex=1,1010);          /* tutup sudah tegak: pindah ke belakang kartu */
    setTimeout(()=>{ bk.hidden=false; keluarkan(a,bk,surat,naikSurat); },880); };

  /* Kartu diukur di posisi akhirnya, lalu dianimasikan dari dalam amplop (transform saja, jadi tetap mulus di HP) */
  function keluarkan(a,bk,surat,naikSurat){
    const E=a.getBoundingClientRect(), kartu=[...bk.children], n=kartu.length, ruang=E.width*.5, tinggi=bk.offsetHeight;
    const kotak=kartu.map(k=>k.getBoundingClientRect()), tMax=Math.max(...kotak.map(r=>r.height)), lMax=Math.max(...kotak.map(r=>r.width));
    const s=Math.min(E.width*.62/lMax,(ruang-4)/tMax,(E.height-24)/tMax), TOTAL=2700, TUNGGU=420, PUNCAK=.40;
    kartu.forEach((k,i)=>{ const r=kotak[i], m=n>1?i/(n-1)*2-1:0, dx=E.left+E.width/2-(r.left+r.width/2);
      const T=(x,bawah,sk,put)=>`translate3d(${dx+x}px,${bawah-r.height*sk/2-(r.top+r.height/2)}px,0) rotate(${put}deg) scale(${sk})`;
      const kipas=E.width*.19*m, atas=E.top-16+Math.abs(m)*5;
      k.animate([
        {transform:T(m*5,E.bottom-12,s,0),zIndex:3,easing:"cubic-bezier(.35,0,.25,1)"},
        {transform:T(kipas,atas,s,m*5),zIndex:3,offset:PUNCAK,easing:"cubic-bezier(.4,0,.6,1)"},
        {transform:T(kipas*1.08,atas-5,s,m*5.6),zIndex:7,offset:PUNCAK+.07,easing:"cubic-bezier(.6,0,.16,1)"},
        {transform:"translate3d(0,0,0) rotate(0deg) scale(1)",zIndex:7}
      ],{duration:TOTAL,delay:TUNGGU,fill:"backwards"}); });
    const jatuh=TUNGGU+TOTAL*(PUNCAK+.07), sisa=TOTAL*(1-PUNCAK-.07);
    /* halaman memanjang dan layar mengikuti kartu dengan irama yang sama */
    const H=bk.parentElement, penuh=H.offsetHeight, awal=penuh-tinggi-34;
    H.animate([{height:awal+"px"},{height:penuh+"px"}],{duration:sisa,delay:jatuh,easing:"cubic-bezier(.6,0,.16,1)",fill:"backwards"});
    surat.animate([{transform:"translateY(0)"},{transform:naikSurat}],{duration:900,delay:jatuh+sisa*.35,easing:"cubic-bezier(.22,.8,.24,1)",fill:"both"});
    const bawah=E.bottom+34+tinggi+24, geser=Math.max(0,Math.min(bawah-innerHeight,E.top-E.width*.42-12));
    if(geser>4) ikuti(geser,sisa,jatuh);
  }
  function ikuti(jarak,lama,tunda){ const y0=scrollY; let batal=false, t0=0; const stop=()=>batal=true, ev=["wheel","touchstart","keydown","pointerdown"];
    ev.forEach(e=>addEventListener(e,stop,{passive:true,once:true}));
    const f=t=>{ if(batal) return; t0||=t; const p=Math.min(1,(t-t0)/lama), q=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2; scrollTo(0,y0+jarak*q); if(p<1) requestAnimationFrame(f); else ev.forEach(e=>removeEventListener(e,stop)); };
    setTimeout(()=>requestAnimationFrame(f),tunda); }

  return {
    terjemah, muat, buka: { hujan: 450, usai: 2700, auto: 6500 },
    mulai(c, W) { c.classList.add('pecah'); setTimeout(() => { scrollTo(0, 0); c.classList.add('buka'); S.amati(); }, 450 * W); },
  };
};
