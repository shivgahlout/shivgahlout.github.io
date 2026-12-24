'use strict';
const get=id=>document.getElementById(id);
const rows=[...document.querySelectorAll('#results .row')];
const stages=[...document.querySelectorAll('.stages button')];
const q=get('query'),task=get('task'),kind=get('kind'),code=get('code'),more=get('more');
const notes={
 '':get('explain').textContent,
 'Capture':'Film stock and camera sensors leave different patterns of grain and noise. Colorization can suggest missing colors, but the original hues may be unknown.',
 'Creation':'Motion, exposure and color grading shape the recorded image. A restoration should preserve deliberate blur and lighting choices.',
 'Delivery':'Broadcast signals, interlaced fields and digital compression can each leave a different kind of edge artifact.',
 'Playback':'Modern screens may require higher frame rates or resolution. Interpolation adds moments between frames, while super-resolution adds spatial detail.',
 'All-in-one':'When defects overlap, a single model can address several tasks. Some methods accept instructions, while others infer the degradation from the input.'
};
let stage='',expanded=false;
const limit=6;
const norm=s=>s.toLowerCase().replace(/[-_]/g,' ').trim();
function update(){
 stages.forEach(b=>b.setAttribute('aria-pressed',String(stage===b.dataset.stage)));
 get('explain').textContent=notes[stage];
 const words=norm(q.value).split(/\s+/);
 let count=0;
 for(const row of rows){
  const d=row.dataset;
  const haystack=norm([d.stage,d.task,d.family,row.textContent].join(' '));
  const hit=(!stage||stage===d.stage)&&(!task.value||task.value===d.task)&&(!kind.value||kind.value===d.family)&&(!code.checked||d.code==='1')&&words.every(w=>haystack.includes(w));
  if(hit) count++;
  row.hidden=!hit||(!expanded&&count>limit);
 }
 get('status').textContent=count?'Showing '+(expanded?count:Math.min(limit,count))+' of '+count+(count===1?' paper':' papers'):'No matches. Try another task or reset the filters.';
 more.hidden=count<=limit;
 more.textContent=expanded?'Show fewer papers':'Show all '+count+' papers';
 more.setAttribute('aria-expanded',String(expanded));
}
function clearAll(){
 stage=''; expanded=false; q.value='';task.value='';kind.value='';code.checked=false;
}
stages.forEach(button=>button.addEventListener('click',()=>{
 stage=button.dataset.stage;task.value='';expanded=false;update();
}));
q.addEventListener('input',()=>{expanded=false;update()});
[task,kind,code].forEach(field=>field.addEventListener('change',()=>{
 if(field===task&&task.value)stage=rows.find(r=>r.dataset.task===task.value).dataset.stage;
 expanded=false;update();
}));
get('reset').addEventListener('click',()=>{clearAll();update();q.focus({preventScroll:true})});
more.addEventListener('click',()=>{
 expanded=!expanded;update();
 if(!expanded)get('papers').scrollIntoView();
 else rows.filter(r=>!r.hidden)[limit]?.querySelector('a')?.focus({preventScroll:true});
});
const modal=get('detail'),large=get('large');
document.querySelectorAll('.tile').forEach(b=>b.addEventListener('click',()=>{
 const im=b.querySelector('img');
 large.src=im.src;large.alt=im.alt;
 get('topic').textContent=b.dataset.task;
 get('phase').textContent=b.dataset.stage+' · Figure 2';
 get('why').textContent=b.dataset.note;
 modal.showModal();
}));
get('close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
get('related').addEventListener('click',()=>{
 clearAll();task.value=get('topic').textContent;
 stage=rows.find(r=>r.dataset.task===task.value).dataset.stage;
 modal.close(); update(); get('papers').scrollIntoView();
});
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
clearAll();update();active();
