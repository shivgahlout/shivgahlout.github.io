// The public index is built from papers.json, in the order chosen by the author.
// The pre-rendered list also makes all papers available without JavaScript.
'use strict';
function renderPapers(items) {
  const esc = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const url = path => {
    if (!path || typeof path !== 'string') return '';
    const target = new URL(path, 'https://shivgahlout.github.io/research/');
    if (!['http:', 'https:'].includes(target.protocol)) return '';
    return esc(path);
  };
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
  const trophy = icon('M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 6 7m10-7h4q0 7-6 7M12 14v4m-5 3h10m-8 0 1-3h4l1 3');
  const arrow = icon('M3 12h18m-7-7 7 7-7 7');
  const external = icon('M5 19 19 5M6 5h13v13');
  const download = icon('M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5');
  const link = (href, label, attrs = '') => href ? '<a href="' + href + '" ' + attrs + '>' + label + '</a>' : '';
  const picture = (src, alt, label) => src ? '<figure><img loading="lazy" src="' + src + '" alt="' + esc(alt || '') +
    '">' + (label ? '<figcaption>' + esc(label) + '</figcaption>' : '') + '</figure>' : '';
  function entry(p) {
    const project = url(p.project), paper = url(p.paper), dest = project || paper;
    const first = picture(url(p.thumbnail), p.thumbnailAlt, p.thumbnailLabel);
    const second = picture(url(p.comparison), p.comparisonAlt, p.comparisonLabel);
    const panels = '<div class="visual' + (second ? '' : ' single') + '">' + first + second + '</div>';
    const frames = first ? (link(dest, panels, 'class="figure-link" aria-label="Open ' + esc(p.title) + '"') || panels) : '';
    const equal = p.equalContribution || [];
    const authors = (p.authors || []).map(name => {
      const byline = name === 'Shiv Gehlot' ? '<strong>Shiv Gehlot</strong>' : esc(name);
      return byline + (equal.includes(name) ? '<sup>*</sup>' : '');
    }).join(', ');
    const title = esc(p.title);
    const body = [
      '<div class="details"><span>' + esc(p.venue) + ' · ' + p.year + (p.spotlight ? ' · Spotlight' : '') + '</span>',
      p.award ? '<span class="award">' + trophy + esc(p.award) + '</span>' : '',
      '</div><h3>' + (link(dest, title) || title) + '</h3>',
      authors ? '<p class="authors">' + authors + '</p>' : '',
      equal.length ? '<p class="equal">* Equal contribution</p>' : '',
      p.summary ? '<p class="summary">' + esc(p.summary) + '</p>' : '',
      '<div class="links">',
      link(frames ? project : '', 'Project page' + arrow, 'class="project"'),
      link(paper, 'Paper' + external, 'target="_blank" rel="noopener noreferrer"'),
      link(frames ? '' : project, 'Project page' + external, 'target="_blank" rel="noopener noreferrer"'),
      link(url(p.publisher), 'IEEE Xplore' + external, 'target="_blank" rel="noopener noreferrer"'),
      link(url(p.repository), 'GitHub' + external, 'target="_blank" rel="noopener noreferrer"'),
      link(url(p.code), 'Code' + external, 'target="_blank" rel="noopener noreferrer"'),
      link(url(p.bibtex), 'BibTeX' + download, 'download'),
      '</div>'
    ].join('');
    return '<article' + (frames ? '' : ' class="no-image"') + '>' + frames + '<div>' + body + '</div></article>';
  }
  if (!Array.isArray(items) || !items.length) throw Error('Expected a nonempty paper list.');
  const featured = [], others = [];
  for (const p of items) {
    if (!p.title || !p.venue || !Number.isInteger(p.year)) throw Error('Check title, venue and year.');
    (p.thumbnail ? featured : others).push(entry(p));
  }
  const section = (title, items) => items.length
    ? '<section><h2>' + title + '</h2>' + items.join('\n') + '</section>' : '';
  return section('Featured projects', featured) + section('Other selected publications', others);
}
if (location.protocol !== 'file:') {
  fetch('./papers.json', {cache:'no-cache'})
    .then(response => {if (!response.ok) throw Error('Cannot load papers.json'); return response.json()})
    .then(papers => {document.getElementById('papers').innerHTML = renderPapers(papers)})
    .catch(error => {
      console.warn(error);
      document.getElementById('notice').textContent = 'Showing a saved copy. The latest publication list could not be loaded.';
    });
}
