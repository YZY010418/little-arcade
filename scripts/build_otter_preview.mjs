import { readFileSync, writeFileSync } from 'node:fs';
const base = new URL('../site/games/otter-beat/', import.meta.url);
const artwork = (name) => readFileSync(new URL(name + '.svg', base), 'utf8');
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
<title>海獭节拍 · 海边乐队</title>
<style>#oops,#happy{display:none}</style>
${artwork('coast')}
${artwork('band').replace('<svg ', '<svg x="171" y="26" width="648" height="476" ')}
<g transform="translate(80 456)" stroke="#112f4a" stroke-width="6" stroke-linejoin="round">
  <rect width="800" height="80" rx="40" fill="#fff7d7"/>
  <path d="M5 40h790" stroke="#dccfac" stroke-width="3"/>
  <circle cx="116" cy="40" r="34" fill="#ffd539"/><circle cx="116" cy="40" r="25"/>
  ${[1, 0, 0, 1, 1, 0]
    .map(
      (blue, i) => `<g transform="translate(${[228, 340, 396, 508, 620, 732][i]} 40)">
  <circle r="25" fill="${blue ? '#1ca8ff' : '#ff5142'}" stroke-width="4"/>
  <path d="${blue ? 'M5-16-13 2H0L-4 17 14-4H3Z' : 'M0-16 5-5 16-3 8 5 10 15 0 10-10 15-8 5-16-3-5-5Z'}" fill="#ffeb68" stroke-width="3"/></g>`
    )
    .join('')}
</g>
</svg>\n`;
writeFileSync(new URL('../../previews/otter-beat.svg', base), preview);
