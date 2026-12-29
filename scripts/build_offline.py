"""Build a single browser file for local play, with no server or network."""
from pathlib import Path
import base64, json, re, sys

root=Path(__file__).resolve().parents[1]/'site'
def read(path):
    return (root/path).read_text(encoding='utf8')
def image(path):
    return ('data:image/jpeg;base64,' if path.suffix=='.jpg' else 'data:image/svg+xml;base64,')+base64.b64encode((root/path).read_bytes()).decode()
def inline(html,folder=Path('.')):
    html=re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*"[^>]*>',lambda m:'<style>'+read(folder/m[1])+'</style>',html)
    html=re.sub(r'<link rel="(?:preload|icon)"[^>]*>','',html)
    return re.sub(r'src="([^"]+\.(?:svg|jpg))"',lambda m:'src="'+image(folder/m[1])+'"',html)
def pack(name,files):
    folder=Path('games')/name
    html=inline(read(folder/'index.html'),folder)
    parts=[]
    for file in files:
        source=re.sub(r'^import .*;\s*$','',read(folder/file),flags=re.M)
        bare=re.sub(r'^export ','',source,flags=re.M)
        if name=='curtain' and file!='game.mjs':
            exports=', '.join(re.findall(r'^export (?:const|function|class) (\w+)',source,flags=re.M))
            bare='const {'+exports+'}=(()=>{\n'+bare+'\nreturn {'+exports+'};})();'
        parts.append(bare)
    code='\n'.join(parts)
    if name=='curtain':
        html=re.sub(r'url\((\w+\.jpg)\)',lambda m:'url('+image(folder/m[1])+')',html)
    if name=='otter-beat':
        code=code.replace('new URLSearchParams(location.search)','new URLSearchParams(window.parent.location.search)')
        assets={f:read(folder/f) for f in ['club.svg','band.svg','coast.svg']}
        code=re.sub(r'async function illustration\(node, file\) \{.*?\n\}',lambda _:'async function illustration(node,file){node.innerHTML='+json.dumps(assets,ensure_ascii=False)+'[file];}',code,flags=re.S)
    if name=='last-ember':
        code=code.replace('window.location?.search','window.parent.location.search').replace("new URL('../../', window.location.href).href","new URL('?', window.parent.location.href).href")
    html=html.replace('href="./"','href="#" onclick="window.location.reload();return false"')
    return re.sub(r'<script [^>]+src="[^"]+"[^>]*></script>|<script src="[^"]+"[^>]*></script>',lambda _:'<script type="module">\n'+code+'\n</script>',html)
games={
    'curtain':pack('curtain',['prologue.mjs', 'middle.mjs', 'past.mjs', 'finale.mjs', 'conversations.mjs', 'observations.mjs', 'case.mjs', 'proofs.mjs', 'lab.mjs', 'theater.mjs', 'game.mjs']),
    'paper-survivor':pack('paper-survivor',['game.js']),
    'otter-beat':pack('otter-beat',['score.mjs','jazz.mjs','parade.mjs','ensemble.mjs','tide.mjs','music.mjs','scenes.mjs','lane.mjs','game.mjs']),
    'last-ember':pack('last-ember',['world.js','engine.js','renderer.js','main.js'])
}
library=inline(read('index.html')).replace('./play.html?', '?').replace('href="./"','href="?"')
library=library.replace('<span>本地存档，慢慢探索</span>','<a style="font-size:12px;font-weight:600;color:#326175;text-decoration:underline;text-underline-offset:3px;padding:5px 0" href="?game=last-ember&amp;chapter=2">直接试玩第二章 ↗</a>')
library=library.replace('<span>三种乐器</span>','<a style="font-size:12px;font-weight:600;color:#326175;text-decoration:underline;text-underline-offset:3px;padding:5px 0" href="?game=otter-beat&amp;chapter=2">直接试玩爵士餐厅 ↗</a>')
player=inline(read('play.html')).replace('href="./"','href="?"').replace('<script src="./player.js" defer></script>','')
js=re.sub(r'  frame.src = .*?;\n','  frame.srcdoc = window.offlineGames[gameId];\n',read('player.js'))
player=player.replace('</body>','<script>'+js+'</script></body>')
def encode(obj):
    return json.dumps(obj,ensure_ascii=False).replace('<','\\u003c')
output='''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><script>
window.offlineGames='''+encode(games)+''';
const page = new URLSearchParams(location.search).has("game") ? '''+encode(player)+''' : '''+encode(library)+''';
document.open();
document.write(page);
document.close();
</script></head></html>'''
Path(sys.argv[1]).write_text(output,encoding='utf8')
if len(sys.argv)>2:
    Path(sys.argv[2]).write_text(games['curtain'],encoding='utf8')
