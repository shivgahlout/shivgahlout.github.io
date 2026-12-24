'use strict';
const get = id => document.getElementById(id);
const split = get('split');
function reveal() {
  const value = Number(split.value);
  split.parentElement.style.setProperty('--pos', value + '%');
  get('baseLabel').style.opacity = value < 25 ? 0 : 1;
  get('ourLabel').style.opacity = value > 61 ? 0 : 1;
  split.setAttribute('aria-valuetext', value + '% baseline, ' + (100-value) + '% with AFIB');
}
split.addEventListener('input', reveal);
reveal();

function buttonGroup(selector, select) {
  const buttons = [...document.querySelectorAll(selector)];
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    select(button);
  }));
}
buttonGroup('.frames button', button => {
  const {method, before, scene} = button.dataset;
  get('before').src = before;
  get('after').src = button.querySelector('img').src;
  get('before').alt = method + ' reconstruction, ' + scene;
  get('after').alt = method + ' with AFIB, ' + scene;
  get('baseLabel').textContent = method;
  get('ourLabel').textContent = method + ' + AFIB';
  split.value = 43;
  reveal();
});

// Table 1, ordered by QP, motion subset and backbone. Store means in ten-thousandths.
const means = [
  [[[8692,8782],[8654,8715],[8636,8692]], [[8641,8783],[8616,8737],[8598,8706]]],
  [[[6578,6733],[6519,6689],[6552,6659]], [[6564,6748],[6514,6684],[6551,6637]]]
];
let qp = 0;
let subset = 0;
function updateQuality() {
  means[qp][subset].forEach(([base, afib], index) => {
    const cells = get('quality').rows[index].cells;
    cells[1].textContent = (base/10000).toFixed(4);
    cells[2].textContent = (afib/10000).toFixed(4);
    cells[3].textContent = '+' + ((afib-base)/10000).toFixed(4);
  });
  const description = 'Mean 1−DISTS at QP ' + (qp ? 52 : 22) + ' for ' +
    (subset ? '12 high-motion sequences' : 'all 18 sequences');
  get('qualityCaption').textContent = description;
  get('notes').textContent = 'Table 1 · ' + description + '. Higher is better. Gains use the displayed means.';
}
buttonGroup('[data-qp]', button => {qp = Number(button.dataset.qp); updateQuality()});
buttonGroup('[data-subset]', button => {subset = Number(button.dataset.subset); updateQuality()});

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
