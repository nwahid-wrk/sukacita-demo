/* Gaya Arcade: game piksel klasik, tiap bagian undangan adalah satu stage. Dimuat setelah gaya-game.js. */
window.GAYA = (S_) => {
const { D, $, el, reduksi } = S_;
/* ----- Sprite pixel ----- */
const BODY={
  raka:["..hhhh..",".hhhhhh.",".ssssss.",".sesses.",".ssssss.","..bbbb..",".bbbbbb.","sbbbbbbs","sbbbbbbs",".bbbbbb.",".pppppp."],
  alya:["..hhhh..",".hhhhhh.",".hssssh.",".hesseh.",".hssssh.",".hhhhhh.","hhbbbbhh","hbbbbbbh",".bbbbbb.","bbbbbbbb","bbbbbbbb"]};
const LEGS={
  raka:[[".pp..pp.",".pp..pp.",".kk..kk."],["..pppp..","..pppp..","..kkkk.."]],
  alya:[[".bbbbbb.",".bbbbbb.",".kk..kk."],["..bbbb..","..bbbb..","..kkkk.."]]};
const PAL={
  raka:{h:"#2b2d42",s:"#ffd2a8",e:"#1b1f3b",b:"#4d8bff",p:"#2f3e6b",k:"#2a2a2a"},
  alya:{h:"#8a4f7d",s:"#ffd2a8",e:"#1b1f3b",b:"#ff6b9d",k:"#2a2a2a"}};
function spr(g,who,x,y,sc,fr,flip){
  BODY[who].concat(LEGS[who][fr]).forEach((r,j)=>{for(let i=0;i<8;i++){const c=r[i];if(c===".")continue;g.fillStyle=PAL[who][c];g.fillRect(Math.round(x+(flip?7-i:i)*sc),Math.round(y+j*sc),sc,sc)}});
}
const HT=[".xx.xx.","xxxxxxx","xxxxxxx",".xxxxx.","..xxx..","...x..."];
function heart(g,x,y,sc,c){HT.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==="x"){g.fillStyle=(j===1&&i===1)?"#fff":c;g.fillRect(Math.round(x+i*sc),Math.round(y+j*sc),sc,sc)}})}

function lukis(w) {
const { st, S, END, hx, mx, cs, g, kata, A, B } = w;
let W, H, GY, tt, cam = 0, HS, fx;
function judul(){const g=$("tc").getContext("2d"),k=g.createLinearGradient(0,0,0,100);k.addColorStop(0,"#7ec8ff");k.addColorStop(1,"#ffe2b0");
  g.fillStyle=k;g.fillRect(0,0,240,100);g.fillStyle="#8fd07a";g.fillRect(0,100,240,40);g.fillStyle="#d9c9a0";g.fillRect(0,112,240,16);
  spr(g,"raka",40,44,6,0,false);spr(g,"alya",152,44,6,0,true);heart(g,109,52,3,"#ff6b9d")}

/* ---------- tempat di tiap bab ---------- */
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x-cam),Math.round(y),w,h)};
const T=(s,x,y,c,z)=>{g.fillStyle=c;g.font=`${z}px "Press Start 2P",monospace`;g.textAlign="center";g.fillText(s,Math.round(x-cam),y)};
const L={
  taman(x){
    R(x-200,GY-80,12,80,"#7a4b2a");R(x-224,GY-130,60,56,"#2f9e57");R(x-214,GY-146,40,24,"#3fb96a");
    R(x-70,GY-38,140,38,"#b5651d");R(x-76,GY-110,152,20,"#ff6b9d");for(let i=0;i<7;i++)R(x-76+i*22,GY-110,11,20,"#fff");
    R(x-70,GY-92,6,56,"#6b4423");R(x+64,GY-92,6,56,"#6b4423");R(x-40,GY-138,80,20,"#1b1f3b");T(kata("taman").toUpperCase(),x,GY-123,"#ffd23f",7);
    ["#4d8bff","#ffd23f","#ff6b6b","#4ecdc4"].forEach((c,i)=>R(x-56+i*14,GY-54,10,16,c));
    R(x+92,GY-34,34,34,"#c98f4f");R(x+98,GY-66,28,32,"#d9a066");R(x+104,GY-66,16,4,"#8a5a2b");
  },
  kedai(x){
    R(x-90,GY-160,180,160,"#7b4a3a");R(x-100,GY-120,200,22,"#ff6b6b");for(let i=0;i<9;i++)if(i%2)R(x-100+i*22,GY-120,22,22,"#fff");
    R(x-72,GY-92,60,64,"#ffe08a");R(x-72,GY-62,60,3,"#b5801f");R(x+12,GY-86,44,86,"#3a2a2a");R(x+46,GY-44,4,4,"#ffd23f");
    R(x-56,GY-156,112,28,"#1b1f3b");T(kata("kedai").toUpperCase(),x,GY-135,"#ffd23f",10);
    R(x+120,GY-96,70,6,"#4d8bff");R(x+124,GY-90,4,90,"#8a99b8");R(x+184,GY-90,4,90,"#8a99b8");R(x+130,GY-30,50,6,"#a0643a");
    R(x-130,GY-70,4,70,"#333");R(x-138,GY-78,20,10,"#ffd23f");
  },
  stasiun(x){
    const tx=x-520+((tt*70)%1100);
    R(tx,GY-96,260,64,"#e34a4a");R(tx,GY-70,260,8,"#fff");for(let i=0;i<6;i++)R(tx+14+i*40,GY-88,26,16,"#bfe3ff");R(tx+250,GY-90,14,50,"#b83a3a");
    R(x-130,GY-140,260,14,"#5a6b8c");R(x-120,GY-126,8,126,"#8a99b8");R(x+112,GY-126,8,126,"#8a99b8");
    R(x-58,GY-186,116,32,"#2b6cb0");T(kata("stasiun").toUpperCase(),x,GY-164,"#fff",9);R(x-2,GY-154,4,14,"#2b6cb0");
    R(x+36,GY-34,56,6,"#a0643a");R(x+40,GY-28,6,28,"#6b4423");R(x+84,GY-28,6,28,"#6b4423");
  },
  rumah(x){
    R(x-80,GY-100,160,100,"#ffd9a8");for(let i=0;i<10;i++)R(x-100+i*10,GY-108-i*8,200-i*20,8,"#c0392b");
    R(x-14,GY-64,28,64,"#7a4b2a");R(x-64,GY-78,34,32,"#9ad0ff");R(x+30,GY-78,34,32,"#9ad0ff");R(x-64,GY-62,34,3,"#fff");R(x+30,GY-62,34,3,"#fff");
    for(let i=0;i<7;i++)R(x-190+i*10,GY-28,6,28,"#fff");R(x-192,GY-20,72,4,"#fff");
    for(let i=0;i<5;i++)R(x+90+i*12,GY-12+(i%2)*4,8,8,"#ff6b9d");R(x+110,GY-100,4,100,"#333");R(x+104,GY-106,16,10,"#ffd23f");
  },
  gedung(x){
    R(x-130,GY-150,260,150,"#fff3df");R(x-130,GY-150,260,10,"#ffd23f");for(let i=0;i<5;i++)R(x-120+i*50,GY-136,12,136,"#f0dfc0");
    R(x-72,GY-132,16,132,"#ffd23f");R(x+56,GY-132,16,132,"#ffd23f");R(x-72,GY-148,144,16,"#ffd23f");
    for(let i=0;i<9;i++){R(x-62+i*15,GY-132,5,14+(i%2)*8,"#4caf50");R(x-64+i*15,GY-112+(i%2)*8,8,6,"#ff6b9d")}
    R(x-56,GY-186,112,28,"#1b1f3b");T((A[0]||"")+" & "+(B[0]||""),x,GY-166,"#ffd23f",10);
  }
};
function hills(par,amp,dk,per,k){g.fillStyle=cs(mx(k.gr,[0,0,0],dk));for(let x=0;x<W;x+=6){const h=amp*.55+amp*.35*Math.sin((x+cam*par)/per)+amp*.2*Math.sin((x+cam*par)/23);g.fillRect(x,Math.round(GY-h),6,Math.round(h)+1)}}
function gambar(){
  ({W,H,GY,tt,HS,fx}=w);
  cam=Math.max(0,Math.min(END+60-W,st.px-130));
  const k=w.warna(),gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,cs(k.top));gr.addColorStop(1,cs(k.bot));
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  if((k.top[0]+k.top[1]+k.top[2])/3<120){g.fillStyle="#fff";for(let i=0;i<46;i++)if((i+(tt*2|0))%5)g.fillRect((i*97)%W,(i*53)%Math.max(60,GY-140),2,2)}
  else{g.fillStyle="rgba(255,255,255,.8)";for(let i=0;i<6;i++){const x=((i*210-cam*.3)%(W+160)+W+160)%(W+160)-80,y=36+(i*37)%90;g.fillRect(x,y,70,14);g.fillRect(x+12,y-10,40,12);g.fillRect(x+50,y+10,26,8)}}
  hills(.25,90,.35,70,k);hills(.5,60,.2,40,k);
  g.fillStyle=cs(k.gr);g.fillRect(0,GY,W,H-GY);g.fillStyle=cs(mx(k.gr,[255,255,255],.25));g.fillRect(0,GY,W,6);
  g.fillStyle=cs(mx(k.gr,[217,201,160],.6));g.fillRect(0,GY+22,W,58);
  g.fillStyle=cs(mx(k.gr,[0,0,0],.2));for(let x=Math.floor(cam/40)*40;x<cam+W+40;x+=40)R(x,GY+6+((x/40)*7%12),4,4,g.fillStyle);
  S.forEach(b=>{if(Math.abs(b.x-cam-W/2)<380)(L[b.lokasi]||L.taman)(b.x)});
  HS.forEach(h=>{if(!h.got&&Math.abs(h.x-cam-W/2)<260)heart(g,h.x-cam-10,h.y+Math.sin(tt*4+h.x)*4,3,"#ff6b9d")});
  const FY=GY+68,mv=!st.dlg&&(st.mode==="auto"||st.hold!==0),afr=((st.joined&&mv)||Math.abs(st.ax-st.tx)>3)?st.fr:0;
  [["alya",st.ax,afr,st.joined?st.dir<0:true],["raka",st.px,st.fr,st.dir<0]].sort((a,b)=>a[1]-b[1]).forEach(([w,x,f,fp])=>{
    g.fillStyle="rgba(0,0,0,.2)";g.fillRect(Math.round(x-cam-14),FY-3,28,5);spr(g,w,x-cam-16,FY-56,4,f,fp)});
  if(st.rain>.02){g.fillStyle="rgba(40,60,100,"+st.rain*.15+")";g.fillRect(0,0,W,H);g.fillStyle="#d6e8ff";fx.slice(0,Math.floor(st.rain*60)).forEach(p=>g.fillRect(p.x,p.y,2,10))}
  if(st.pet>.02){g.fillStyle="#ff9fc0";fx.slice(0,Math.floor(st.pet*40)).forEach(p=>g.fillRect(p.x+Math.sin(tt*2+p.s)*14,p.y,5,5))}
}
return { gambar, judul };
}

/* ---------- layar undangan ---------- */
const ANGKA = (i) => String(i).padStart(2, '0'), IKON = { ayat: '✉', mempelai: '♥', 'b-hitung': '⏱', acara: '⚑', 'b-dress': '♦', 'b-cerita': '★', 'b-galeri': '▣', rsvp: '●', 'b-ucapan': '✎', hadiah: '✚' };
function chest(open){const c=$("chc").getContext("2d");c.clearRect(0,0,24,20);
  const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  r(2,10,20,9,"#a0643a");r(2,10,20,2,"#c98f4f");r(2,18,20,1,"#6b4423");r(10,10,4,9,"#ffd23f");
  if(open){r(2,2,20,5,"#7a4b2a");r(2,6,20,2,"#c98f4f");r(6,7,12,4,"#ffd23f");r(8,6,2,2,"#fff");r(14,7,2,2,"#fff");}
  else{r(2,5,20,6,"#b5763f");r(2,5,20,2,"#c98f4f");r(10,5,4,6,"#ffd23f");r(11,9,2,2,"#6b4423")}}

let K = {}, stage = [];
const peti = () => ($('peti').textContent = $('banks').hidden ? K.bukaPeti : K.tutupPeti);
function susun() {
  for (const [s, who] of [['wanita', 'alya'], ['pria', 'raka']]) spr($('px-' + s).getContext('2d'), who, 0, 0, 8, 0, false);
  const c = $('cc').getContext('2d');
  c.fillStyle = '#ffd23f'; c.fillRect(30, 24, 8, 86); c.fillRect(162, 24, 8, 86); c.fillRect(30, 18, 140, 8);
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ff6b9d' : '#4caf50'; c.fillRect(40 + i * 10, 26, 6, 6 + (i % 3) * 3); }
  spr(c, 'alya', 58, 40, 5, 0, false); spr(c, 'raka', 102, 40, 5, 0, true); heart(c, 93, 36, 2, '#ff6b9d');
  $('cdate').textContent = D.tanggal.split('-').reverse().join(' · '); $('cdate').hidden = !D.tanggal;
  document.querySelectorAll('#events .acara').forEach((k, i) => { k.className = 'pc lv acara'; k.querySelector('a')?.classList.add('w'); k.replaceChildren(el('span', { className: 'no', textContent: '1-' + (i + 1) }), el('div', { className: 'isi' }, [...k.children])); });
  document.querySelectorAll('.bank').forEach((b) => { b.classList.add('pc'); b.querySelectorAll('.btn').forEach((n) => n.classList.add('g')); });
  chest(false); $('chest').onclick = () => { const buka = $('banks').hidden; $('banks').hidden = !buka; $('chest').setAttribute('aria-expanded', buka); chest(buka); peti(); };
  // bagian yang kosong dilewati, nomor stage menyesuaikan
  stage = [...document.querySelectorAll('.map .stg')].filter((s) => !s.hidden);
  stage.forEach((s, i) => { s.querySelector('.node').textContent = ANGKA(i + 1); s.querySelector('header small').textContent = 'STAGE ' + ANGKA(i + 1); const a = el('a', { href: '#' + s.id }, [el('b', { textContent: IKON[s.id], ariaHidden: 'true' }), el('span')]); a.onclick = (e) => { e.preventDefault(); s.scrollIntoView({ behavior: reduksi ? 'auto' : 'smooth' }); }; $('snav').append(a); });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; const i = stage.indexOf(e.target), N = $('snav'), a = N.children[i]; e.target.classList.add('seen'); $('fst').textContent = `STAGE ${ANGKA(i + 1)}/${stage.length}`;
    [...N.children].forEach((n) => n.classList.toggle('cur', n === a)); N.scrollLeft = a.offsetLeft - (N.clientWidth - a.offsetWidth) / 2;
  }), { rootMargin: '-40% 0px -55% 0px' });
  stage.forEach((s) => io.observe(s));
}
return window.PERMAINAN(S_, {
  jarak: 34, lukis, susun, cepat: true,
  ukuran: (lebar, tinggi) => [360, Math.round(Math.max(420, Math.min(760, (360 * tinggi) / Math.max(1, lebar))))],
  bicara(on) { $('pad').classList.toggle('talk', on); $('dl-b').hidden = !on; },
  skor(dapat, semua, k) { $('fh').textContent = dapat ? `${k.terkumpul} ♥ ${dapat}/${semua}` : ''; },
  terjemah(bhs, T, k) {
    K = k; peti(); stage.forEach((s, i) => ($('snav').children[i].lastChild.textContent = K.nav[s.id]));
    $('cdx').textContent = !D.acara.length ? T.tgl : new Date(D.acara[0].mulai) < Date.now() ? K.tiba : `${K.press} ${T.tgl.replace(/^[^,]*, /, '')}`;
  },
});
};
