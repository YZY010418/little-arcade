import { firstPart } from './prologue.mjs';
import { middle } from './middle.mjs';
import { past } from './past.mjs';
import { lastPart } from './finale.mjs';

export const cast = {
  n:['遥','我的手记'],me:['遥','我 · 私家侦探'],suzu:['铃','旧友 · 魔术师'],
  ren:['莲','舞台道具师'],aya:['绫','地方电视台摄像师'],kuro:['黑川','月见座经理'],
  maki:['真纪','义演会计'],chiyo:['千代','铃的妈妈 · 服装师'],shima:['岛田','商店会会长']
};
export const bios = {
  me:['intro','在东京做调查。这次回乡，原本只打算在前排帮好友计时。'],
  suzu:['intro','从小和我同桌，在各地的旅馆演魔术。回乡的这一场，她格外紧张。'],
  maki:['register','给商店街记账。剧场一忙，她就把能搭把手的人全拉来。'],
  ren:['fork','敲锣、管灯，也会自己做道具。演出出岔子，举手叫他开灯。'],
  chiyo:['seam','一手好针线。从前在剧场做衣服，今天特地来帮女儿改腰带。'],
  aya:['camera','在本地电视台拍片剪片，受邀记录义演。两台机器都由她架设。'],
  kuro:['manager','当年是这里的领班。父母把孩子丢的东西都托他找。'],
  shima:['host','老街坊。曾任舞台监督，今晚帮忙接待和托运。']
};
export const labels = {
  suzu:'铃',ren:'莲',aya:'绫',kuro:'黑川',maki:'真纪',chiyo:'千代',shima:'岛田',
  gong:'铜锣',stage:'魔术箱',seat:'第一排',aisle:'侧门',star:'后台岔口',booth:'录音室',
  mirror:'化妆镜',props:'道具桌',cash:'展桌',screen:'纸窗',tape:'摄像台',file:'档案柜',desk:'经理桌',
  quay:'河堤',cart:'货棚',ledger:'会计柜',frame:'老照片',lobby:'寄物架'
};
export const places = {
  suzu:'mirror',ren:'scraps',aya:'tape',kuro:'lobby',maki:'office',chiyo:'mirror',shima:'river',
  gong:'moon',stage:'moon',seat:'door',aisle:'door',star:'door',booth:'booth',mirror:'mirror',props:'scraps',
  cash:'lobby',screen:'lobby',tape:'tape',file:'archive',desk:'office',quay:'river',cart:'trunk',ledger:'office',frame:'archive',lobby:'entry'
};
const speakers={旁:'n',遥:'me',铃:'suzu',莲:'ren',绫:'aya',黑:'kuro',纪:'maki',千:'chiyo',岛:'shima'};
// Compact script notation keeps the text editable. Branches rejoin at a dot.
// A cue belongs to the preceding spoken line and never needs a magic page number.
function parse(source){
  const result=[];
  let scene,act,lines,topic,pic;
  for(const raw of source.trim().split('\n')){
    const line=raw.trim();
    if(!line)continue;
    const body=line.slice(1).trim();
    switch(line[0]){
      case '@':act=body;break;
      case '#':{
        const [id,spot,title,goal,why,image]=body.split('|');
        pic=image;lines=[];scene={act,id,spot:spot==='-'?null:spot,title,goal,why,pic,lines};result.push(scene);break;
      }
      case '~':pic=body;break;
      case '!':scene.note=body.split('|');break;
      case '*':scene.puzzle=body;break;
      case '^':scene.hearing=body;break;
      case '+':lines.at(-1)[3]=body;break;
      case '?':topic=[];lines.push(['ask',body,topic]);break;
      case '>':lines=[];topic.push([body,lines]);break;
      case '.':lines=scene.lines;break;
      default:if(!speakers[line[0]])throw Error('Unknown speaker '+line);lines.push([speakers[line[0]],body,pic]);
    }
  }
  return result;
}
export const scenes=[...parse(firstPart),...middle,...past,...parse(lastPart)];
export const byId=Object.fromEntries(scenes.map(s=>[s.id,s]));
export const acts=[...new Set(scenes.map(s=>s.act))];
export const indexOf=id=>scenes.findIndex(s=>s.id===id);
export const phase=id=>indexOf(id)<indexOf('mWater')?0:indexOf(id)<indexOf('mCue')?1:indexOf(id)<indexOf('sunrise')?2:3;
// Within a short group the player may take any lead. Finishing one updates
// the focus and preserves the others, including when restoring a saved game.
export const groups=[['camera','loan'],['checkLamp','checkTags'],['renPhoto','kuroPhoto']];
export function nextScene(done){
  return scenes.find(s=>!done.includes(s.id));
}
export function available(done){
  const pending=nextScene(done);
  return (groups.find(g=>g.includes(pending?.id))||[pending?.id]).map(k=>byId[k]).filter(s=>s&&!done.includes(s.id));
}
export const actPrompts={
  '开场前一小时':'我先得知道，铃希望我在台下替她看什么。',
  '寄放在前厅的东西':'一只旧箱子，让这次普通的彩排有了别的意味。',
  '第四十秒':'我们说好，四十秒不开门，就叫停演出。',
  '四秒钟':'先让铃缓过来。有人把她关进了只有一扇门的房间。',
  '隔着一扇纸窗':'时间对不上。我要把看到的和听别人说的分开。',
  '谁的证词':'十年前，黑川究竟看清了多少？',
  '第二笔钱':'三十张券，还有一笔数目相同的补款。谁收到哪一笔？',
  '带轮子的高台':'我想知道，信封有没有可能在封签完好时离开箱子。',
  '我的名字':'有人利用了我的好意。我得从头交代自己干过什么。',
  '不在场的人':'把每个人能离开的时间，和走那趟路需要的时间放在一起。',
  '替谁签字':'把两晚的账和今晚的船连起来，还有什么没解释清楚？',
  '明天见':'该把说清楚的机会，交回当事人手里了。'
};

// Only a completed discovery adds an entry, even when the player takes the
// parallel leads out of order. Keep future questions out of the notebook.
export const findings=[
  ['reply','为什么找我计时？','铃要的是客席上的眼睛。第一声起表，第三声该见到她。四十秒没出来，我就叫停。'],
  ['manager','十年前，谁看见了什么？','黑川认出了抱箱过窗的千代。第二天，有人在河边找到了空箱。她没有被定罪，却丢了工作。'],
  ['rescue','铃去了哪里？','我和莲从录音室救出了她。老箱子也在同一场演出里失踪了。要把两件事分开查。'],
  ['mSeal','谁等在门口落了锁？','现场那根棉线能让插销在关门时自动落下。人可以提前离开，还得查谁知道铃会来。'],
  ['mSync','纸窗那边和门顶的灯，哪个在先？','两段录像按相同的闪光对齐，纸影在第三十秒，灯到第三十四秒才亮。绫给我看的时间差了四秒。'],
  ['mPlan','谁导演了今晚的人影？','铃和绫想让黑川看见，单凭一个影子也会认错人。两张黑纸片足够演这一出，她们用不着真箱子。'],
  ['mHand','十年前也是一出影戏吗？','千代真的抱过箱子。送到帘边是她的差事。放下箱子以后的事，黑川站的地方根本看不见。'],
  ['pCancel','报失的三十张券去了哪里？','旅馆一张不差地收下，三个团的食宿费都抵完了。订金、尾款都在报失之后付。'],
  ['pRefund','究竟少的是哪笔钱？','邻居们又捐了一次。有人拿着后来添过「现款」的收据，报销了一笔根本没垫付的旅费。'],
  ['pRepair','没有开锁，信封怎么取出来？','高台和箱底是一副道具。推到合适的位置，信封能落进后台的浅盘。今晚本来就要拆开真箱检查。'],
  ['callBack','今晚的箱子究竟何时离场？','我把它当成灯架，在开演前送去了河边。铃知道灯架不用装船，赶上核货就会要求开盖。'],
  ['lining','谁有时间装车？','三人中，只有岛田能连续离开两分钟。胶带翻起的灰袖里露出两种校服布，和我见过的一样。'],
  ['choiceLock','修门的人做了什么？','老师替岛田按住纸角，还以为他要给孩子们装保险。纸角上的蓝字接回了垫过改送单的节目单。'],
  ['archivePay','谁签的字，谁拿的钱？','黑川签的是申请。出纳册里的半个圈指向银行回单，三十万进了岛田的账户。'],
  ['ledgerEnd','为什么偏偏要偷空箱？','当年拿走的是第二次凑的旅费。十年后拆底在即，岛田得先把真箱子搬走，好换掉能让人重做一遍的底板。'],
  ['notice','那句话终于说完整了吗？','复验确认了箱底的机关。黑川在当年的剪报旁告诉街坊，他没有看见千代打开箱子，也没有看见她逃走。']
];
