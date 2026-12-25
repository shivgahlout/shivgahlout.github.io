'use strict';
const get=id=>document.getElementById(id);
const frame=get('compare'), split=get('split'), source=get('source');
const scenes=[...document.querySelectorAll('[data-scene]')];
function move(){
 frame.style.setProperty('--pos',split.value+'%');
 split.setAttribute('aria-valuetext',split.value+'% '+get('left-label').textContent+', '+(100-split.value)+'% SD-URM');
}
function chooseSource(){
 frame.style.setProperty('--offset',(-25*Number(source.value))+'%');
 get('left-label').textContent=source.selectedOptions[0].textContent;
 move();
}
source.addEventListener('change',chooseSource);
split.addEventListener('input',move);
chooseSource();
scenes.forEach(button=>button.addEventListener('click',()=>{
 const {scene,task,height,panel}=button.dataset;
 scenes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 frame.querySelectorAll('img').forEach(img=>{img.src=scene+'.webp';img.height=Number(height)});
 frame.style.aspectRatio='410 / '+height;
 get('example').textContent='Fig. 3'+panel+' · '+task;
 split.value=48;move();
}));
const sets=[...document.querySelectorAll('[data-set]')];
function showSet(activeButton){
 sets.forEach(b=>{
  const selected=b===activeButton;
  b.setAttribute('aria-pressed',String(selected));
  get(b.getAttribute('aria-controls')).hidden=!selected;
 });
}
sets.forEach(b=>b.addEventListener('click',()=>showSet(b)));
showSet(sets[0]);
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
