// Each reconstruction keeps only plain JSON state. The drawing is rebuilt from it,
// including failed experiments, so returning to a puzzle does not reset the work.
export const labTitles = {
  route: '第三锣前，来得及吗？',
  seal: '走廊上已经没人了',
  shadow: '把箱子放到她手上',
  sync: '两卷带子，同一声锣',
  ledger: '消失的三十张券',
  base: '锁和封签都没动',
  cart: '车轮记得来时的路',
  board: '罩子底下的四分钟',
}

function labButton(key, value, label, pressed, attrs = '') {
  return `<button type="button" data-lab="${key}" data-val="${value}" ${pressed == null ? '' : `aria-pressed="${pressed}"`} ${attrs}>${label}</button>`
}
function labChoices(s, key, labels) {
  return `<div class="l-opts">${labels.map((name, i) => labButton(key, i, name, s[key] === i)).join('')}</div>`
}
function labStep(s, key, title, options, unit = '') {
  const n = options.indexOf(s[key])
  return `<div class="l-step"><span>${title}</span>${
    labButton(key, options[n-1], '−', null, `aria-label="减少${title}" ${n === 0 ? 'disabled' : ''}`)
  }<strong>${s[key]}${unit}</strong>${
    labButton(key, options[n+1], '+', null, `aria-label="增加${title}" ${n === options.length-1 ? 'disabled' : ''}`)
  }</div>`
}
function labRange(a, b) {
  return Array.from({length:b-a+1}, (_,i) => a+i)
}
function labArt(height, title, content) {
  return `<svg class="l-art" role="img" aria-label="${title}" viewBox="0 0 340 ${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="332" height="${height-8}" rx="2" fill="none" stroke="#dfbc733b"/>
    ${content}</svg>`
}
function labText(x, y, text, color = '#ffedc9', size = 14, anchor = 'middle') {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}">${text}</text>`
}
function labNote(text) {
  return `<p class="l-note">${text}</p>`
}

export function mountPuzzle(id, container, onSolved, progress = {}, onProgress = () => {}) {
  const page = labPages[id]
  const fresh = () => ({...page.init(), hint:0, done:false})
  let s = {...fresh(), ...JSON.parse(JSON.stringify(progress || {}))}
  let committed = false
  const root = document.createElement('section')
  root.className = 'curtain-lab'
  root.dataset.labId = id
  container.replaceChildren(root)

  function draw(message = '') {
    root.innerHTML = `<p class="l-intro">${page.prompt}</p>
      <div class="l-bench">${page.view(s)}</div>
      <div class="l-report" role="status" aria-live="polite">${s.done ? page.success : message}</div>
      ${s.done ? labButton('finish', 0, '记下发现，继续 →', null, 'class="primary" id="solved"') :
        `<div class="l-actions">${labButton('reset', 0, '重来')}${labButton('try', 0, page.action, null, 'class="primary"')}</div>
        <div class="l-help">
          ${s.hint < page.hints.length ? labButton('hint', 0, `${['给我一点提示','再想一步','展开完整解法'][s.hint]}　${s.hint+1}/${page.hints.length}`) : ''}
          ${page.hints.slice(0,s.hint).map((line,i)=>`<p>${i+1}．${line}</p>`).join('')}
        </div>`}
    `
    if (s.done) {
      root.classList.add('l-done')
      for (const el of root.querySelectorAll('.l-bench button')) el.disabled = true
    }
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-lab]')
    if (!button || button.disabled || committed || !root.contains(button)) return
    const {lab:key, val} = button.dataset
    if (s.done) {
      if (key === 'finish') {
        committed = true
        button.disabled = true
        onSolved()
      }
      return
    }
    const buttons = [...root.querySelectorAll('button')]
    const focus = button.matches(':focus-visible')
    let message = ''
    if (key === 'reset') s = {...fresh(), hint:s.hint}
    else if (key === 'hint') s.hint = Math.min(page.hints.length, s.hint+1)
    else if (key === 'try') {
      message = page.check(s)
      s.done = !message
    } else if (page.edit) message = page.edit(s, key, Number(val)) || ''
    else s[key] = Number(val)
    draw(message)
    onProgress(JSON.parse(JSON.stringify(s)))
    let target = s.done ? root.querySelector('[data-lab="finish"]') :
      root.querySelectorAll('button')[buttons.indexOf(button)]
    if (focus) {
      if (target?.disabled) target = target.closest('.l-step')?.querySelector('button:enabled')
      if (!target) target = root.querySelector('[data-lab="try"]')
      target.focus({preventScroll:true})
    }
    if (s.done) target.scrollIntoView({block:'nearest'})
    else if (message) root.querySelector('.l-report').scrollIntoView({block:'nearest'})
    else if (key === 'hint') root.querySelector('.l-help p:last-child').scrollIntoView({block:'nearest'})
    else if (key === 'reset') root.scrollIntoView({block:'start'})
  })

  // Keep capture on the persistent section. The film and its readout are
  // redrawn together, even if the pointer travels beyond the edge of the strip.
  if (id === 'sync') {
    let drag
    root.addEventListener('pointerdown', event => {
      if (s.done || event.button !== 0 || !event.isPrimary || !root.setPointerCapture) return
      const matrix = event.target.closest('.l-art')?.getScreenCTM()
      if (!matrix || event.clientY < matrix.f + 98*matrix.d) return
      root.setPointerCapture(event.pointerId)
      drag = {id:event.pointerId, x:event.clientX, start:s.start, tick:12.5*matrix.a}
    })
    root.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id || s.done) return
      const d = Math.round((event.clientX-drag.x)/drag.tick)
      const start = Math.min(21,Math.max(14,drag.start+d))
      if (start === s.start) return
      s.start = start
      draw()
      onProgress({...s})
    })
    root.addEventListener('lostpointercapture', () => {drag = null})
  }
  draw()
}

const labPages = {
  route: {
    prompt: '假如铃中途还进录音室拉过绳，第三锣一响，她能准时从侧门出来吗？选出这条路，算一算最快要多久。',
    init: () => ({bend:0, pull:0, arrive:30, sign:-1, gap:0}),
    view(s) {
      const via = s.bend === 1, inside = via && s.pull === 1
      const path = (d, active) => `<path d="${d}" fill="none" stroke="${active ? '#ffce72' : '#70918a'}" stroke-width="${active ? 3.5 : 1.6}" ${active ? '' : 'stroke-dasharray="4 4"'}/>`
      const drawing = labArt(172, '舞台路线。箱背到岔口六秒，岔口到侧门直走九秒，绕门口多七秒，入内拉绳往返另需十二秒。', `
        <g fill="#315654" stroke="#71928b">
          <rect x="15" y="95" width="52" height="32" rx="2"/>
          <rect x="277" y="95" width="48" height="32" rx="2"/>
          <rect x="147" y="12" width="98" height="29" rx="2"/>
        </g>
        ${path('M67 111H277',true)}
        ${path('M108 111V52H205V62H118V111',via)}
        ${path('M187 57V41M205 41V57',inside)}
        <circle cx="108" cy="111" r="5" fill="#ffd485"/>
        <circle cx="196" cy="52" r="4" fill="${via ? '#ffd485' : '#799a96'}"/>
        ${labText(41,116,'箱背')}${labText(300,116,'侧门')}${labText(196,32,'室内 · 拉绳')}
        ${labText(86,101,'6 秒')}${labText(111,134,'岔口')}${labText(196,102,'直走 9 秒')}
        ${labText(209,80,'绕门口 多 7 秒')}${labText(85,32,'进出往返 12 秒')}
        <path d="M24 145H316" stroke="#bfa67666" stroke-dasharray="3 4"/>
        ${['一锣 0 秒','二锣 15 秒','三锣 30 秒'].map((t,i)=>labText(59+i*111,161,t,'#ffda90',13)).join('')}`)
      return drawing +
        labChoices(s,'bend',['直奔侧门','绕录音室门口']) +
        labChoices(s,'pull',['不停留','进门拉绳再返回']) +
        labStep(s,'arrive','最快抵达侧门',labRange(15,45),' 秒') +
        `<div class="l-dual">${labChoices(s,'sign',['早到','正好','迟到'])}${labStep(s,'gap','相差',labRange(0,15),' 秒')}</div>`
    },
    action: '核对第三锣',
    check(s) {
      if (!s.bend) return s.pull ? '直走碰不到录音室的门。' : '直走需要 15 秒，还有一半时间。把拉绳那一趟也走完呢？'
      if (!s.pull) return '路过门口和摸到里面的拉绳，差了一趟往返。'
      if (s.arrive !== 34) return s.arrive === 41 ? '「多 7 秒」已经算上绕回原路。' : '检查四段用时。绕行要在直走的基础上加时间，进屋那段已经算了往返。'
      if (s.sign !== 2 || s.gap !== 4) return '路线对了。以第一锣为零点，把抵达时刻和第三锣的时刻相减。'
      return ''
    },
    success: '6 ＋ 9 ＋ 7 ＋ 12 ＝ 34 秒。就算一路不停，铃拉完绳再赶到侧门，也会比第三锣晚 4 秒。',
    hints: [
      '先用手指从箱背走到岔口。哪条线经过录音室的门？',
      '绕路标的是多花的时间。再算上进门和返回，别把往返算两遍。',
      '选「绕录音室门口」和「进门拉绳再返回」。6 ＋ 9 ＋ 7 ＋ 12 ＝ 34 秒，比第三锣的 30 秒迟到 4 秒。',
    ],
  },
  seal: {
    prompt: '铃最后一个走进录音室，门朝外开。她合上门时，外头已经没人。按发生顺序点四张分镜，再试关一次。再点一张可抽回。',
    init: () => ({frames:[]}),
    view(s) {
      const has = i => s.frames.includes(i)
      const art = labArt(143, '门外的舞台模型。横向插销、旧螺钉上的亮痕、连着麻绳圈的断线，以及门框的纸屑。', `
        <path d="M21 13H198V131H21Z" fill="#624333" stroke="#986c42"/>
        <path d="M33 14V130M153 14V130M163 14V130" stroke="#4a2e26"/>
        <path d="M222 13H317V131H222Z" fill="#503b32" stroke="#996947"/>
        <g class="l-leaf" transform="translate(${has(1) && !s.done ? 15 : 0} 0)">
          <path d="M198 14H308V130H198Z" fill="#875634" stroke="#efb670"/>
          <path d="M211 25H293V118H211Z" fill="#6a422b" stroke="#b88952"/>
          <path d="M225 55H238V84H225Z" fill="#292b28" stroke="#ebce91"/>
          ${labText(254,116,has(1) ? '铃已进门' : '门扇','#ffe2aa',13)}
        </g>
        <rect x="65" y="55" width="116" height="29" rx="3" fill="#413b2e" stroke="#d6af69"/>
        <path d="M107 56V83M155 56V83" stroke="#ecc68f" stroke-width="3"/>
        <rect class="l-bolt" x="${has(2) && !s.done ? 71 : 108}" y="63" width="124" height="13" rx="3" fill="#e4bb70" stroke="#ffe8ad"/>
        <g fill="#9d754c" stroke="#edd490">
          <circle cx="71" cy="59" r="2.5"/><circle cx="175" cy="59" r="2.5"/>
          <circle cx="71" cy="80" r="2.5"/><circle cx="175" cy="80" r="2.5"/>
        </g>
        <path d="M77 70H64Q55 70 59 61" stroke="#fff1ab" stroke-width="4" opacity="${has(2) && !s.done ? 1 : .28}"/>
        <g opacity="${has(0) ? 1 : .32}" class="l-loop" stroke="#d7ac65" stroke-width="3">
          <path d="M41 45Q48 82 71 80Q91 78 77 62Q58 53 47 70L41 97"/>
          <path d="M41 45l-5 6m5-6 6 5"/>
        </g>
        <g opacity="${has(3) ? 1 : .32}" class="l-page">
          <path d="M70 80Q111 112 181 89" stroke="#fcebd0" stroke-dasharray="6 2"/>
          <path d="M177 85L197 81L199 115L175 119Z" fill="#c7e6be" stroke="#94b189"/>
          <path d="M197 81L209 89L197 93Z" fill="#dffacf"/>
          <circle cx="181" cy="89" r="2.4" fill="#442d1b"/>
          <path d="M181 99L193 97M181 104L192 102M181 109L193 107" stroke="#973f25" />
        </g>
        ${labText(104,36,'走廊一侧','#ffdb98',14)}
        ${labText(252,43,'录音室','#ffdb98',14)}
        ${labText(99,119,'销柄短钩','#ffdb98',13)}
        <path d="M78 110L70 88" stroke="#f6d994" stroke-width="1"/>
      `)
      const cards = ['麻绳圈绷紧','铃走进门','横销退回','折页牵住绳圈']
      return art + labNote('旧螺钉有新亮痕，门内的开锁皮带被卸了。横销退回，短钩才接得住麻绳圈。圈上系着断棉线，线头夹在节目单针眼里，门框边有纸屑。') +
        `<div class="l-cards">${cards.map((name,i)=>labButton('frame',i,
          `<b>${has(i) ? s.frames.indexOf(i)+1 : '·'}</b>${name}`,has(i))).join('')}</div>`
    },
    edit(s,key,i) {
      if (s.frames.includes(i)) s.frames = s.frames.filter(v=>v!==i)
      else s.frames.push(i)
    },
    action:'试着关门',
    check(s) {
      const f = s.frames
      if (f.length < 4) return '这四张都要用到。每张左边的数字是它出场的次序。'
      if (f[3] !== 1) return '铃进门后，走廊上还有谁能布置剩下的东西？'
      if (f.indexOf(0)<f.indexOf(2)) return '麻绳扑了个空。插销还没退回，绳圈够不到短钩。'
      if (f[2] !== 3) return '折页被空绳拖走了。纸上细棉线牵住的，是已经吃上劲的绳圈。'
      return ''
    },
    success:'门往外拉时，折角顺势让开。一合门，纸片被蹭落，棉线带下绳圈，插销弹进扣眼。铃进屋前，一切就能布置好。',
    hints: [
      '铃进门以后，走廊里就没人了。其他的事必须发生在什么时候？',
      '麻绳圈要先挂住短钩，节目单上的棉线才能把它带下来。',
      '按「横销退回、麻绳圈绷紧、折页牵住绳圈、铃走进门」排好，再试着关门。',
    ],
  },
  shadow: {
    prompt: '灯车上有两片剪纸。把它们分别装回支架，看空手的人能不能抱起箱子。虚线是录像停格，所有尺寸都用厘米。',
    init: () => ({side:0, person:40, box:36, lift:5}),
    view(s) {
      // The paper figure is centred on the lamp axis. The fixed box arm
      // sits 10 cm right of that axis and has an adjustable vertical stop.
      const human = 30/s.person, box = 180/s.box
      const woman = 'M128 29Q140 31 147 40Q155 28 166 30L164 47L152 45Q164 49 165 59L170 65L165 67Q166 77 155 77L153 80L165 89L175 95L190 94L200 93H217Q218 97 207 99L178 105Q169 106 156 98L153 114Q163 129 172 157L158 158L157 167L165 170V173H145L142 158L130 160L127 167L134 170V173H113L119 158L104 155Q122 130 127 111L123 96L111 106L102 105Q119 83 136 79L137 72Q125 67 126 58Q117 56 119 49L128 46Z'
      const face = `<rect x="13" y="10" width="249" height="175" rx="2" fill="#ebc58a"/>
        <g stroke="#8e60375c" stroke-width="1">
          ${labRange(0,5).map(i=>`<path d="M${25+i*45} 10V185M13 ${29+i*29}H262"/>`).join('')}
        </g>
        <path d="M13 101H262" stroke="#af633e" stroke-dasharray="3 3"/>
        <g class="l-actors">
          <path d="${woman}" fill="#281e21" transform="translate(141 101) scale(${human}) translate(-141 -101)"/>
          <rect x="${141+10*box}" y="${101-(s.lift+7)*box}" width="${9*box}" height="${7*box}" fill="#291c1e"/>
        </g>
        <g stroke="#fff7dc" stroke-width="1.5" stroke-dasharray="3.5 3">
          <path d="${woman}"/><rect x="181" y="65" width="36" height="28"/>
        </g>
        <path d="M24 173H262M36 29H45M40 29V173M36 173H45" stroke="#774227"/>
        ${labText(79,57,'人高 144','#57271c',14)}${labText(77,80,'箱宽 36','#57271c',14)}
        ${labText(213,132,'箱底 80','#57271c',14)}
        <path d="M224 93H233M229 93V116" stroke="#774227"/>
        ${labText(297,36,'纸窗','#ffda90')}${labText(297,69,'灯芯')}
        ${labText(297,87,'高 72')}<path d="M267 101H325" stroke="#e2ae73" stroke-dasharray="3 3"/>
        ${labText(297,147,'地面')}${labText(297,165,'0')}`
      const wall = 274, lamp = 40
      const side = `<path d="M${lamp} 101L274 ${101-72*human}V${101+72*human}Z" fill="#facc7040" stroke="#e8c587"/>
        <path d="M40 101L274 ${101-(s.lift+7)*box}V${101-s.lift*box}Z" fill="#f094604d" stroke="#f89463"/>
        <path d="M40 101H274" stroke="#ffdf9c" stroke-dasharray="3 4"/>
        <path d="M24 173H320M${wall} 20V177" stroke="#ffe2a7" stroke-width="2"/>
        <path d="M${lamp+1.3*s.person} 89v24" stroke="#ffdd8d" stroke-width="4"/>
        <path d="M${lamp+1.3*s.box} ${101-s.lift}v-7" stroke="#f77e40" stroke-width="5"/>
        <circle cx="40" cy="101" r="7" fill="#ffd880"/>
        ${labText(38,82,'灯芯')}${labText(302,35,'纸窗')}
        ${labText(101,35,'人片高 24','#ffda90')}${labText(123,153,'箱片高 7','#ffac7d')}
        ${labText(218,118,'灯芯高 72')}${labText(173,189,'灯距窗 180','#ffda90')}`
      return labArt(198, s.side ? '侧面光线示意。两片离灯越近，影子越大。' : '录像中人高144，箱宽36，箱底离地80。虚线为录像，实影是试投。', s.side ? side : face) +
        labChoices(s,'side',['纸窗正面','灯车侧面']) +
        labNote('灯距窗 180，灯芯离地 72。人片高 24，中心与灯等高。箱片宽 9、高 7。录像里人高 144，箱宽 36，箱底离地 80。') +
        labStep(s,'person','人片距灯',[27,30,32,36,40,45]) +
        labStep(s,'box','箱片距灯',[30,36,40,45,54,60]) +
        labStep(s,'lift','箱底高出灯芯',labRange(0,6))
    },
    action:'与录像叠看',
    check(s) {
      s.side = 0
      if (s.person !== 30) return s.person > 30 ? '蝴蝶结低了，双脚也悬空。纸人离灯越远，影子越小。' : '影子超过了停格里的蝴蝶结。看看纸人要放大几倍。'
      if (s.box !== 45) return '人影合上了。要先对准箱子的宽度，抬高箱片不会让它变窄。'
      if (s.lift !== 2) return '两个大小都合适了。箱底和灯芯之间的高度差，也要乘上箱片的放大倍数。'
      return ''
    },
    success:'纸人距灯 30 厘米，放大六倍。箱片距灯 45 厘米，放大四倍，箱底抬高 2 厘米就落在掌心。车一动，两道影子就像一个人在抱箱子。',
    hints:[
      '切到侧面。光从一点散开，纸片离灯越近，挡住的光越多。',
      '影子是原物的几倍，灯到窗的距离就是灯到纸片的几倍。人看身高，箱子看宽度。',
      '人片距灯调到 30，箱片距灯调到 45。箱片放大四倍，箱底须高出灯芯（80 − 72）÷ 4 ＝ 2 厘米。',
    ],
  },
  sync: {
    prompt: '客席带从第一锣起计时。侧台带晚开机，时间从头算。横拖下卷或按加减号，让两次共同的亮光各自对齐。',
    init: () => ({start:14, answer:30, cause:-1}),
    view(s) {
      const x = t => 20+(t-16)*12.5
      const holes = y => labRange(0,24).map(n=>`<rect x="${16+n*12.5}" y="${y}" width="7" height="3" rx=".5" fill="#739690"/>`).join('')
      const signal = (time, label, local, y, tint) => `
        <g transform="translate(${x(time)} ${y})">
          <path d="M-5 0L-2 -4L0 -22L3 -7L5 0" stroke="${tint}" stroke-width="2.5"/>
          ${labText(local===30 ? 10 : 0,-30,label,tint,13)}
          ${labText(0,16,local+' 秒','#ffefcc',13)}
        </g>`
      return labArt(196,'上卷为客席真实秒数，下卷为侧台带本地秒数。两条虚线指向应当同步的复亮与闪光。',`
        <rect x="10" y="10" width="320" height="84" rx="3" fill="#081d1e"/>
        <rect x="10" y="102" width="320" height="84" rx="3" fill="#081d1e"/>
        ${holes(14)}${holes(86)}${holes(106)}${holes(178)}
        ${[22,27].map(i=>`<path d="M${x(i)} 82V110M${x(i)} 129V154" stroke="#ffcd6c" stroke-dasharray="3 3"/>`).join('')}
        ${[61,153].map(y=>`<path d="M20 ${y}H320" stroke="#6d9389"/>`).join('')}
        ${labText(32,37,'客席','#bad6c8',13)}
        ${labText(32,129,'侧台','#bad6c8',13)}
        ${signal(22,'复亮',22,61,'#ffdb8b')}${signal(27,'闪光',27,61,'#ffdb8b')}
        ${signal(30,'锣·纸影',30,61,'#ffab7e')}
        ${signal(s.start+5,'复亮',5,153,'#ffdb8b')}${signal(s.start+10,'闪光',10,153,'#ffdb8b')}
        ${signal(s.start+17,'应答灯',17,153,'#ffab7e')}`) +
        labNote('地脚灯复亮、照相机闪光，两处机位都拍到了。客席带第三锣响时，纸影正过窗。侧台带拍到侧门外的应答灯亮了。') +
        labStep(s,'start','侧台带开机时刻',labRange(14,21),' 秒') +
        labStep(s,'answer','应答灯实际亮于',labRange(24,40),' 秒') +
        labChoices(s,'cause',['应答灯先亮','两者同步','纸影先出现'])
    },
    action:'检验触发顺序',
    check(s) {
      if (s.start !== 17) return '两卷带子的复亮、闪光都该落在金色虚线上。纸影和应答灯是否同时，得等校准以后才知道。'
      if (s.answer !== 34) return '两次亮光都重合了。把侧台带开机的时刻，加到它自己记录的灯亮秒数上。'
      if (s.cause !== 2) return '纸影经过的时刻在客席带上，灯亮的时刻刚刚换算出来。哪一件先发生？'
      return ''
    },
    success:'第三锣和纸影都在第 30 秒。应答灯亮在第 17 ＋ 17 ＝ 34 秒。纸影先动了四秒，这盏灯不可能是它出场的信号。',
    hints:[
      '先把两卷带子都拍到的地脚灯复亮当作起点。上下各读一个数。',
      '相减得到的就是开机时间差。用照相机的闪光核对，差值应该一样。',
      '侧台带的开机时刻调到 22 − 5 ＝ 17 秒。灯亮时刻是 17 ＋ 17 ＝ 34 秒，选「纸影先出现」。',
    ],
  },
  ledger: {
    prompt:'1988 年，旅馆合捐的旅行券报失，商店会又凑了 30 万日元。翻看夏令营三个团的结算单，把散落的券存根归回各团。',
    init: () => ({group:0, slips:[-1,-1,-1,-1,-1,-1], cash:-1}),
    view(s) {
      const names = ['燕','鹿','鱼'], amount = [9,10,11], labels = names.map((name,i)=>`${name}团 · ${amount[i]} 万`)
      return labChoices(s,'group',labels) +
        `<div class="l-invoice">
          <div><small>儿童夏令营　·　旅馆结算联</small><strong>${names[s.group]}团　${amount[s.group]} 万日元</strong></div>
          <b>${names[s.group]}</b>
        </div>` +
        labNote('每团交来两批券，每张抵 1 万日元。收齐 271 到 300 号，票号含首尾。先选团，再点存根归入，再点可抽回。') +
        `<div class="l-slips">${
          ['280–285','293–300','271–272','286–292','273–275','276–279'].map((label,i)=>{
            const group = s.slips[i]
            return labButton('slip',i,`<span>${label}${i===2 ? '<i>燕</i>' : ''}</span><small>${group < 0 ? '未归档' : names[group]+'团'}</small>`,group===s.group)
          }).join('')
        }</div>
        <p>这三张结算单中，现金支付了多少？</p>` + labChoices(s,'cash',['0 日元','15 万日元','30 万日元'])
    },
    edit(s,key,i) {
      if (key==='slip') s.slips[i] = s.slips[i]===s.group ? -1 : s.group
      else s[key] = i
    },
    action:'对账',
    check(s) {
      if (s.slips.includes(-1)) return '还有存根压在账本外。三团各有两批券。'
      if (s.slips[2] !== 0) return '271 号那批还留着一枚残印。翻到旅馆结算联，看看它跟哪个团的印章相同。'
      const sizes = [6,8,2,7,3,4]
      for (const [g,name] of ['燕','鹿','鱼'].entries()) {
        const batches = sizes.filter((_,i)=>s.slips[i]===g)
        if (batches.length !== 2) return `${name}团有 ${batches.length} 批，和结算单背面写的两批对不上。`
        const n = batches[0]+batches[1]
        if (n!==9+g) return `${name}团这两批合计 ${n} 张，结算额却是 ${9+g} 万。数票时，两头的号都得算。`
      }
      if (s.cash !== 0) return '每团应付的金额都已经算清。把实际交给旅馆的券面金额从总价里减掉，还差多少？'
      return ''
    },
    success:'燕团 2 ＋ 7 张，鹿团 4 ＋ 6 张，鱼团 3 ＋ 8 张。报失的 30 张券一张不少，抵清了全部旅费。旅馆没收到那笔补款。',
    hints:[
      '结算单上三个团的印章不一样。找找哪张存根上还留着一枚小印。',
      '一批有几张？用末号减首号，再加一。先给带印的那一批找个搭档。',
      '按每批的起始号码归档。燕团选 271、286，鹿团选 276、280，鱼团选 273、293。三团正好全抵清，现金选 0。',
    ],
  },
  base: {
    prompt:'箱子和展台都是 50 厘米见方。柜侧斜痕朝后墙延伸。换展台、转箱子，让定位销对上槽头，再向后墙推到槽尾。',
    init: () => ({stand:0, angle:0, push:10}),
    view(s) {
      const [x,y] = [[36,35],[35,14],[15,36]][s.stand]
      const lock = ['下','左','上','右'][s.angle]
      const diagram = labArt(213,`俯视箱底和展台剖面。锁朝${lock}，展台销距左${x}、距上${y}厘米，金色箭头是槽的走向。`,`
        ${labText(88,24,'后墙 ↑','#ffdc8e')}
        <rect x="18" y="35" width="140" height="140" fill="#87603d" stroke="#edca8a"/>
        <g stroke="#edcc925c" stroke-width="1">
          ${labRange(1,4).map(t=>`<path d="M18 ${35+28*t}H158M${18+28*t} 35V175"/>`).join('')}
        </g>
        <g transform="rotate(${s.angle*90} 88 105)">
          <path d="M59.2 77H115.2" stroke="#4c2f22" stroke-width="15"/>
          <path d="M61 77H115M107 72L115 77L107 82" stroke="#ffce70" stroke-width="2"/>
          <circle cx="59.2" cy="77" r="9" stroke="#ffce70" stroke-width="2.5"/>
          <rect x="74" y="163" width="28" height="17" rx="2" fill="#462c22" stroke="#eec388" />
          <path d="M81 163v-5a7 7 0 0 1 14 0v5" stroke="#eec388" stroke-width="3"/>
          <circle cx="88" cy="172" r="2" fill="#edcb86"/>
        </g>
        <g transform="translate(${18+x*2.8} ${35+y*2.8})">
          <circle r="5" fill="#a5f8e0" stroke="#15473b"/>
          <path d="M0 7V22M-4 18L0 22L4 18" stroke="#a5f8e0" stroke-width="2"/>
        </g>
        ${labText(88,199,`定位销　左 ${x} · 上 ${y}`,'#a5f8e0',13)}
        <path d="M173 20V194" stroke="#ffdf923b"/>
        ${labText(253,25,'侧面剖视','#ffdc8e')}
        <rect x="192" y="45" width="126" height="58" rx="2" fill="#975d31" stroke="#e4bb77"/>
        <rect x="201" y="58" width="108" height="44" fill="#49311e"/>
        <path d="M248 40v-4h14v4" stroke="#d8b476" stroke-width="3"/>
        <rect x="244" y="40" width="22" height="13" rx="1" fill="#c49248" stroke="#ffd782"/>
        <path d="M251 42l8 9M259 42l-8 9" stroke="#802619" stroke-width="2.5"/>
        ${labText(255,77,'锁和封签','#f7d394',13)}
        <path d="M187 104H323V163H187Z" fill="#654533" stroke="#cc955c"/>
        <rect x="197" y="113" width="116" height="41" fill="#251e1a"/>
        <path d="M209 137v10H301V137" stroke="#d9ac70" stroke-width="3"/>
        <path d="M211 109V97" stroke="#a5f8e0" stroke-width="5"/>
        <path d="M239 163h32" stroke="#d4995b" stroke-width="3"/>
        ${s.stand===1 ? '<g fill="#3c2d24" stroke="#eab976"><circle cx="206" cy="171" r="7"/><circle cx="305" cy="171" r="7"/></g>' : '<path d="M201 170V164M309 170V164" stroke="#d49f70" stroke-width="7"/>'}
        <path class="l-hatch" d="M207 99H303" stroke="#e6ad62" stroke-width="6"/>
        <g class="l-letter">
          <rect x="222" y="85" width="66" height="10" fill="#ffe6ac" stroke="#f1ce8e"/>
          <path d="M222 85l33 6 33-6" stroke="#9e6343"/>
        </g>
        ${labText(254,199,s.done?'信封落进接盘':'信封躺在箱底','#ffdd98',13)}`)
      return diagram +
        labNote('从上往下看，锁朝下时，金槽的圆头距左 14、距上 15，尾端距左 34、距上 15。图中绿色短箭头是推箱时，销相对箱底的走向。单位均为厘米。') +
        labChoices(s,'stand',['红绒矮台','带轮高台','玻璃展台']) +
        `<div class="l-turn"><span>锁面朝${lock}</span>${labButton('angle',(s.angle+1)%4,'顺时针转 90° ↻')}</div>` +
        labStep(s,'push','推入距离',[5,10,15,20,25,30],' 厘米')
    },
    action:'推入，再抽回',
    check(s) {
      if ([2,1,3][s.stand]!==s.angle) return '小绿点还没落进金色圆头。换个展台或转动箱子，先让它们同心。'
      if (s.angle!==1) return '起点嵌合了，可两支箭头朝向不同。箱子往后墙去，销相对箱底正好往反方向走。'
      if (s.push!==20) return s.push<20 ? '销还没走到底，信封卡在底板上。槽头和槽尾相距多少？' : '后面有挡块。按槽的实际长度推，别再往前了。'
      return ''
    },
    success:'定位销卡住活动底板，箱子向后推 20 厘米，扁信封就掉进了旧高台的接盘。抽回箱子，底板合拢，锁和封签都没有动。',
    hints:[
      '绿点和圆头是接触的地方。推箱时，销在展台上不动，只有箱子在走。',
      '金箭头和绿箭头必须重合，才不会一推就卡住。槽长等于起点和终点的距离。',
      '选带轮高台。从锁朝下的位置顺时针转一次，让锁朝左。推入 34 − 14 ＝ 20 厘米，再抽回。',
    ],
  },
  cart: {
    prompt:'旧箱重 5 kg，说好装车的 2 kg 灯架还在原处。找出旧器材车在剧场和河堤各自的秤条。每张都附有秤边拍到的右轮印。',
    init: () => ({theatre:-1, river:-1, gain:2, span:-1}),
    view(s) {
      // Eight tread blocks in one revolution. The cut and split rotate
      // together, but a photograph may start at any block in the cycle.
      const tread = (cut, gap) => `<svg class="l-tread" role="img" aria-label="从左数，第${cut+1}格有缺口，第${(cut+gap+1)%8+1}格有横裂" viewBox="0 0 128 22">
        ${labRange(0,7).map(i=>`<g transform="translate(${16*i} 1)">
          <path d="${i===cut ? 'M1 0H3L8 9L13 0H15V20H1Z' : 'M1 0H15V20H1Z'}" fill="${i===cut?'#aa4c2c':'#4b4c42'}"/>
          ${i===(cut+gap+1)%8 ? '<path d="M0 10H16" stroke="#f7dfb0" stroke-width="4"/>' : ''}
        </g>`).join('')}</svg>`
      const tickets = [
        ['river','18:58',14,3,3],['theatre','18:50',8,6,2],['theatre','18:54',8,1,1],
        ['river','19:00',10,5,1],['theatre','18:49',9,2,3],['river','18:57',13,2,2],
      ]
      return `<div class="l-sample"><span>旧车右轮　→</span>${tread(1,2)}</div>` +
        labNote('每张照片都从左往右读，恰好一整圈，最右边接回最左边。认准缺口和横裂之间隔了几块。') +
        `<div class="l-tickets">${tickets.map(([place,t,kg,cut,gap],i)=>
          labButton(place,i,`<span>${place==='river' ? '河堤' : '剧场'}　${t}</span>${tread(cut,gap)}<strong>${place==='theatre' ? '空车 ' : ''}${kg} kg</strong>`,s[place]===i)).join('')}</div>` +
        labStep(s,'gain','车上多了',labRange(0,9),' kg') +
        labNote('18:51 真纪还摸过箱子，18:52 盖罩，18:56 我没开盖就把车推走。19:10:30 才发现箱子不见。若有人借罩子遮挡装车，能用哪段时间？') +
        labChoices(s,'span',['18:50–52','18:52–56','18:56–57'])
    },
    action:'核对这一趟车',
    check(s) {
      if (s.theatre<0 || s.river<0) return '剧场称空车，河堤称到货。每个地方各找一张。'
      if (s.theatre!==1 || s.river!==5) return '再看'+(s.theatre!==1?'剧场':'河堤')+'这张。缺口在照片的哪一格可以变，沿着滚动方向到横裂的间隔不变。'
      if (s.gain!==5) return '两张秤条都是同一辆车。把装货后的读数减去空车读数。'
      if (s.span!==1) return '两次称重只能定出一个大范围。装车时罩子必须已经盖上，车也必须还在展台旁。'
      return ''
    },
    success:'18:50 空车 8 kg，18:57 到河堤 13 kg。多的 5 kg 恰好是旧箱的重量。可单凭这点，还不能认定车里装的就是箱子。',
    hints:[
      '把一行轮印想成一个环。两张照片拍到同一只轮子时，第一格不必相同。',
      '从缺口向右数，经过两块完整胎纹再遇到横裂，才是旧车。数到右端就绕回左端。',
      '选剧场 18:50 和河堤 18:57。相减得 5 kg。若借罩子装车，须在 18:52 盖罩后、18:56 推车前。',
    ],
  },
  board: {
    prompt:'前厅录像没剪过，钟却没校准。有人穿着深色拖鞋抵住车轮，搬箱、封盖用了连续 120 秒。余下三人里，谁有这么长的空档？',
    init: () => ({blocked:[], who:-1}),
    view(s) {
      const names = ['黑川','莲','岛田']
      const evidence = [
        '18:53:30 台口合照，单程 60 秒',
        '18:54:00 锣边留影，单程 30 秒',
        '18:51:30、18:56:30 河堤签到，单程 60 秒',
      ]
      return labNote('18:52 到 18:56，我和真纪能互相作证。铃和千代一起改衣，绫一直在试镜录像里。余下三人，按照片、签到和最短路程，划掉所有不可能在展台的格子。') +
        `<p>每格 30 秒。点一下划掉，再点恢复。</p>
        <div class="l-board">${names.map((name,i)=>{
          let run = 0, best = 0
          const cells = labRange(0,7).map(n=>{
            const pos = i*8+n, crossed = s.blocked.includes(pos)
            run = crossed ? 0 : run+30
            best = Math.max(best,run)
            const when = t=>`18:${52+Math.floor(t/2)}:${t%2?'30':'00'}`
            const desc = `${name} ${when(n)} 至 ${when(n+1)} ${crossed ? '已划掉' : '空档'}`
            return labButton('block',pos,crossed?'×':'·',crossed,`aria-label="${desc}" title="${desc}"`)
          }).join('')
          return `<div class="l-witness"><div><b>${name}</b><span>最长空档 ${best} 秒</span></div>
            <p>${evidence[i]}</p>
            <div class="l-ticks" aria-hidden="true">${[52,53,54,55,56].map(v=>`<span>${v}分</span>`).join('')}</div>
            <div class="l-bins">${cells}</div></div>`
        }).join('')}</div>
        <p>谁能连续留在展台至少两分钟？</p>` +
        labChoices(s,'who',names)
    },
    edit(s,key,i) {
      if (key==='block') s.blocked = s.blocked.includes(i) ? s.blocked.filter(v=>v!==i) : [...s.blocked,i]
      else s[key] = i
    },
    action:'核对所有空档',
    check(s) {
      // Each cell is the half-open interval [n*30, n*30+30) after 18:52.
      const lost = [[1,2,3,4],[3,4],[0,7]]
      for (const [row,blocked] of lost.entries()) {
        const wrong = labRange(0,7).some(n=>s.blocked.includes(row*8+n)!==blocked.includes(n))
        if (wrong) return [
          '黑川得提前离开展台才能赶上合照。合照之后回来，也得走一样长的路。',
          '莲的照片卡在整分钟。拍照前后各有一段路，左右的零碎空档不能拼在一起。',
          '签到只证明岛田那一刻在河堤。出发和返回都要走一分钟，算算这两段路有多少落在表内。',
        ][row]
      }
      if (s.who !== 2) return '格子都划对了。录像没有剪过，不能把分开的空档相加。数一数谁还剩连续四格以上。'
      return ''
    },
    success:'黑川和莲最长各有 90 秒。岛田从 18:52:30 到 18:55:30 有整整三分钟。假定一人完成，三人中只有他有足够时间。还要查清当时穿着拖鞋的是谁。',
    hints:[
      '从照片上的时刻向前、向后各扣一次单程时间。空档要连续，四格才够两分钟。',
      '签到和照片不同。岛田在两个时刻都得赶到河堤，中间有没有离开过，签到本身证明不了。',
      '从左起，黑川划第 2 到 5 格，莲划第 4、5 格，岛田只划头尾各一格。岛田还剩连续六格，选他。',
    ],
  },
}
