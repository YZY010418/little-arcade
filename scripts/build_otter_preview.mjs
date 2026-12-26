import { readFileSync, writeFileSync } from 'node:fs';
import { scenery } from '../site/games/otter-beat/scenes.mjs';
const base = new URL('../site/games/otter-beat/', import.meta.url);
const artwork = name => readFileSync(new URL(name+'.svg',base),'utf8');
const band=artwork('band');
const hero=scenery(0).replace('<svg ', '<svg x="55" y="12" ').replace('width="100%" height="100%"','width="850" height="580"')
  .replace('id="jumper"','id="jumper" transform="translate(-43 -56) rotate(-9)"')
  .replace('id="board"','id="board" transform="translate(-43 -56) rotate(-9)"')
  .replace('id="crest0"','id="crest0" transform="translate(142 0)"');
const preview = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="960" height="600" viewBox="0 0 960 600">
<title>海獭节拍 · 浪花冲浪</title>
<style>#oops,#happy,#shower,#crest1,#crest2{display:none}</style>
<defs>${band.slice(band.indexOf('<g id="ear">'),band.indexOf('<g id="stick">'))}
${band.slice(band.indexOf('<g id="head">'),band.indexOf('<g class="jazz-only" style="display:none" transform="translate(417'))}</defs>
${artwork('coast')}
${hero}
</svg>\n`;
writeFileSync(new URL('../../previews/otter-beat.svg',base),preview.replace(/[ \t]+$/gm,''));
