const scores = [[0.024, 0.025, 0.055, -0.04, -0.034, -0.056, -0.004, -0.037, -0.063], [0.019, 0.022, 0.038, -0.031, -0.003, -0.016, -0.018, -0.005, -0.032], [0.024, 0.024, 0.073, -0.03, -0.018, -0.076, 0.013, -0.049, -0.138], [0.051, 0.051, 0.103, -0.053, -0.017, -0.097, 0.011, -0.066, -0.09], [0.025, 0.027, 0.051, -0.054, -0.052, -0.092, 0.0, -0.073, -0.133], [0.04, 0.04, 0.075, -0.022, -0.025, -0.092, 0.017, -0.046, -0.073], [0.024, 0.025, 0.077, -0.044, -0.041, -0.083, 0.011, -0.064, -0.091], [0.029, 0.035, 0.071, -0.023, -0.016, -0.034, 0.011, -0.038, -0.063], [0.029, 0.029, 0.041, 0.0, -0.015, -0.046, -0.006, 0.006, -0.062], [0.03, 0.027, 0.058, 0.007, -0.06, -0.05, 0.01, -0.015, -0.068], [0.023, 0.022, 0.056, -0.033, -0.029, -0.04, 0.047, -0.023, -0.064], [0.031, 0.031, 0.066, -0.016, -0.008, -0.053, 0.0, -0.011, -0.044], [0.043, 0.044, 0.088, 0.015, -0.003, -0.016, 0.001, 0.023, -0.035], [0.043, 0.041, 0.053, -0.006, -0.043, -0.087, -0.002, 0.034, -0.067], [0.024, 0.024, 0.051, -0.006, -0.01, -0.023, 0.002, -0.027, -0.046], [0.009, 0.01, 0.032, -0.002, -0.022, -0.037, -0.015, -0.037, -0.059], [0.011, 0.014, 0.045, -0.029, -0.063, -0.064, -0.025, -0.067, -0.09], [0.011, 0.013, 0.045, -0.013, -0.036, -0.034, -0.021, -0.044, -0.059], [0.027, 0.028, 0.06, -0.021, -0.028, -0.055, 0.002, -0.03, -0.071]];
const get=id=>document.getElementById(id);
const split=get('split'), baseline=get('baseline');
const scenes=Array.from(document.querySelectorAll('.frames button'));
let scene=scenes[0];
function reveal(){
  const amount=Number(split.value);
  split.parentElement.style.setProperty('--pos',amount+'%');
  get('baseLabel').style.opacity=amount<33?0:1;
  get('ourLabel').style.opacity=amount>74?0:1;
  split.setAttribute('aria-valuetext',amount+'% '+get('baseLabel').textContent+', '+(100-amount)+'% LViCAR');
}
function showPair(){
  const name=scene.dataset.scene;
  const extra=!!scene.dataset.src1;
  get('baselineBox').hidden=!extra;
  get('origin').hidden=extra;
  if(!extra)baseline.value='0';
  const method=baseline.options[baseline.selectedIndex].textContent;
  get('before').src=scene.dataset['src'+baseline.value];
  get('before').alt=name+' · '+method;
  get('after').src=scene.querySelector('img').src;
  get('after').alt=name+' · LViCAR';
  get('sceneName').textContent=name+' · QP 42';
  get('baseLabel').textContent=method;
  split.value=48;
  reveal();
}
scenes.forEach(button=>button.addEventListener('click',()=>{
  scene=button;
  scenes.forEach(b=>b.setAttribute('aria-pressed', String(b===scene)));
  showPair();
}));
baseline.addEventListener('change',showPair);
split.addEventListener('input',reveal);
showPair();

const sequence=get('sequence');
function updateTable(){
  const values=scores[Number(sequence.value)], best=Math.min(...values);
  const leaders=[];
  const format=n=>(n<0?'−':n>0?'+':'')+Math.abs(n).toFixed(3);
  Array.from(get('scores').rows).forEach((row,i)=>{
    row.cells[1].textContent=format(values[i]);
    row.className=values[i]===best?'best':'other';
    if(values[i]===best)leaders.push(row.cells[0].textContent);
  });
  const name=sequence.options[sequence.selectedIndex].textContent;
  get('tableCaption').textContent='Change in LPIPS · '+name;
  get('leader').textContent=name+' · Lowest ΔLPIPS — '+leaders.join(' and ')+' ('+format(best)+')';
}
sequence.addEventListener('change',updateTable);
updateTable();
const zoom=get('zoom');
function enlarge(){
  get('largeDiagram').src=get('pipeline').src;
  zoom.showModal();
}
get('openDiagram').addEventListener('click',enlarge);
get('expand').addEventListener('click',enlarge);
get('closeDiagram').addEventListener('click',()=>zoom.close());
zoom.addEventListener('click',event=>{if(event.target===zoom)zoom.close()});

let resetCopy;
get('copy').addEventListener('click', async () => {
  const label = get('copy').querySelector('span');
  clearTimeout(resetCopy);
  try {
    await navigator.clipboard.writeText(get('bib').textContent);
    label.textContent = 'Copied!';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(get('bib'));
    selection.removeAllRanges();
    selection.addRange(range);
    let copied = false;
    try {copied = document.execCommand('copy')} catch {}
    label.textContent = copied ? 'Copied!' : 'Selected for copying';
    if (copied) selection.removeAllRanges();
  }
  resetCopy = setTimeout(() => {label.textContent = 'Copy BibTeX'}, 2600);
});
const nav = [...document.querySelectorAll('nav a')];
const sections = nav.map(link => document.querySelector(link.hash));
function activeSection(){
  let current = 0;
  sections.forEach((section,i) => { if(section.getBoundingClientRect().top <= 118) current=i });
  if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) current = nav.length-1;
  nav.forEach((link,i) => {
    if(i === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('resize',activeSection);
activeSection();
