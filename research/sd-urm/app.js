'use strict';
const get=id=>document.getElementById(id);
const frame=get('compare'), split=get('split'), chart=get('chart'), canvas=get('distorted');
const ctx=canvas.getContext('2d',{willReadFrequently:true});
const buttons=[...document.querySelectorAll('[data-effect]')];
const sample=document.createElement('canvas');
const W=canvas.width,H=canvas.height;
function draw(){
 if(!chart.complete || !chart.naturalWidth)return;
 const enabled=name=>buttons.some(b=>b.dataset.effect===name&&b.getAttribute('aria-pressed')==='true');
 const factor=enabled('res')?12:1;
 sample.width=Math.round(W/factor);sample.height=Math.round(H/factor);
 sample.getContext('2d').drawImage(chart,0,0,sample.width,sample.height);
 ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#162333';ctx.fillRect(0,0,W,H);
 ctx.drawImage(sample,0,0,W,H);
 const image=ctx.getImageData(0,0,W,H),p=image.data;
 if(enabled('blur')){
  // Separable box blur, including browsers without Canvas filter support.
  for(const [width,height,dx,dy] of [[W,H,4,W*4],[H,W,W*4,4]]){
   const src=p.slice(),r=6;
   for(let y=0;y<height;y++)for(let c=0;c<3;c++){
    const offset=y*dy+c;
    let sum=0;
    for(let k=-r;k<=r;k++)sum+=src[offset+Math.max(0,k)*dx];
    for(let x=0;x<width;x++){
     p[offset+x*dx]=sum/(2*r+1);
     sum+=src[offset+Math.min(width-1,x+r+1)*dx]-src[offset+Math.max(0,x-r)*dx];
    }
   }
  }
 }
 const gray=enabled('gray'),gain=enabled('dark') ? 0.44 : 1,mask=enabled('mask');
 let seed=72;
 for(let i=0;i<p.length;i+=4){
  if(gray)p[i]=p[i+1]=p[i+2]=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const k=mask&&seed<1050000000?0:gain;
  p[i]*=k;p[i+1]*=k;p[i+2]*=k;
 }
 ctx.putImageData(image,0,0);
 canvas.setAttribute('data-ready','true');
}
function move(){
 frame.style.setProperty('--pos',split.value+'%');
 split.setAttribute('aria-valuetext',split.value+'% original chart, '+(100-split.value)+'% simulated input');
}
chart.addEventListener('load',draw);
buttons.forEach(b=>b.addEventListener('click',()=>{
 b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));draw();
}));
split.addEventListener('input',move);
get('reset').addEventListener('click',()=>{
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(['blur','dark'].includes(b.dataset.effect))));
 split.value=47;move();draw();
});
move();draw();
let timer;
const copy=get('copy'),bib=get('bib');
copy.addEventListener('click',async()=>{
 clearTimeout(timer);
 try{await navigator.clipboard.writeText(bib.textContent);copy.textContent='Copied!'}
 catch{
  const sel=window.getSelection(),range=document.createRange();
  range.selectNodeContents(bib);sel.removeAllRanges();sel.addRange(range);
  let ok=false;try{ok=document.execCommand('copy')}catch{}
  copy.textContent=ok?'Copied!':'Selected for copying';
  if(ok)sel.removeAllRanges();
 }
 timer=setTimeout(()=>{copy.textContent='Copy BibTeX'},2500);
});
const nav=[...document.querySelectorAll('nav a')];
const sections=nav.map(link=>document.querySelector(link.hash));
function active(){
 if(!nav[0].isConnected)return;
 let i=0;
 sections.forEach((s,j)=>{if(s.getBoundingClientRect().top<=116)i=j});
 if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3)i=nav.length-1;
 nav.forEach((n,j)=>j===i?n.setAttribute('aria-current','location'):n.removeAttribute('aria-current'));
}
window.addEventListener('scroll',active,{passive:true});
window.addEventListener('resize',active);
active();
