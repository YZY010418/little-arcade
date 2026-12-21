# 玩一会儿 · Little Arcade

一个打开就能玩的在线小游戏平台，用游戏预览、简单介绍和统一返回入口，让玩家轻松发现和切换游戏。

[在线游玩](https://yzy010418.github.io/little-arcade/)

当前游戏：

- **纸上幸存者**：涂鸦风格自动攻击生存游戏，经典闯关、无尽模式、升级技能与成就手册。
- **最后一炉火**：探索河谷、山巅和原野，采集资源、升级熔炉、修复供热塔。工人往返伐木运货，防寒服延缓失温，供暖后河流融冰、山体露岩、原野返青。支持本地续玩。
- **[海獭节拍](https://yzy010418.github.io/little-arcade/play.html?game=otter-beat)**：跟着海獭全程打鼓。海边舞台和爵士餐厅各有 3 首原创曲目，另有新手练习。

## 海獭节拍

音符进入左侧圆圈时按 F 敲红鼓（星星），按 J 敲蓝鼓（闪电）。也可以按 D / K 或直接触摸两面鼓。空格、Esc 或 P 暂停。

选曲页可试听曲目、调节音量和判定偏移。完美击中得全分，「不错」得该音符分值的 65%，错过或按错会中断连击。满分 100000 分，评级 S+。

海边的《椰风汽水》《落日巡游》《星夜烟火》分别达到 B 级（70,000 分）即可解锁爵士餐厅。每首歌取本机最高分，旧版普通和听力挑战的成绩都算，练习不计入。点击上锁的餐厅可查看进度，解锁后可随时切换舞台。

| 餐厅曲目 | 风格 | 速度 |
| --- | --- | --- |
| 焦糖拿铁 | 波萨诺瓦 | 96 BPM |
| 蓝调晚餐 | 十二小节蓝调 | 112 BPM |
| 午夜加演 | 摇摆爵士 | 140 BPM |

## 本地运行

不需要安装 npm 依赖或构建。

```sh
python3 -m http.server 4175 --directory site
```

打开 `http://localhost:4175`。点击游戏预览或开始按钮进入游戏，使用游戏页顶部的“返回游戏库”重新挑选。具体操作与进度保存规则以各游戏内的说明为准。

存档只在当前浏览器与域名保存，旧网站或本地预览的进度不会自动迁移到 GitHub Pages。

## GitHub Pages

仓库的 `.github/workflows/pages.yml` 在推送到 `main` 时检查并发布 `site/`。仓库 Settings → Pages → Source 选择 **GitHub Actions**。

所有站点资源都使用相对路径，兼容 GitHub Pages 的仓库子目录。

## 检查与维护

```sh
node tests/check-site.mjs
node tests/otter-beat.test.mjs
node tests/last-ember.test.cjs
node tests/last-ember-feedback.test.cjs
node tests/last-ember-playthrough.cjs
node --check site/player.js
```

检查相对链接、游戏入口、播放器注册信息与发布目录的一致性。运行 `python3 scripts/build_previews.py` 可重新生成纸上幸存者的预览。最后一炉火的插图保存在 `site/previews/last-ember.svg`。

《海獭节拍》的测试覆盖六首曲目和练习的谱面、摇摆节奏、判定、旧纪录兼容和场景解锁。修改海獭或舞台插画后，运行 `node scripts/build_otter_preview.mjs` 重新生成游戏库预览图。

《最后一炉火》的引擎测试覆盖资源与升级、冻结与救援、防寒服、工人实际采集运输、卸货事件、存档迁移和最终兽潮。反馈测试检查木材/矿石音效路由、静音、冻结提示和地图暂停导航。通关模拟仅通过正常移动与操作采集、建设、战斗，不注入资源；可在命令后追加随机种子，例如 `node tests/last-ember-playthrough.cjs 42`。这些检查不替代浏览器中的画面和输入测试。

```text
site/
  index.html             游戏总览
  play.html              游戏页与返回导航
  previews/              游戏预览图
  games/paper-survivor/   纸上幸存者
  games/last-ember/       雪原经营生存游戏
  games/otter-beat/       海边与餐厅双鼓节奏游戏
```

旧版《最后一炉火》存档会自动迁移到扩展地图，保留资源、装备、建筑与战斗进度。按 M 或地图按钮查看全图并选择目的地；体温归零后会冻住，5 秒后自动获救，也可按 R 立即请求救援。

## 来源

纸上幸存者、最后一炉火、海獭节拍与合集界面为本项目代码。海獭节拍采用原创 SVG 插画、谱面与 Web Audio 合成配乐。最后一炉火的画面由 Canvas 实时绘制，音效由 Web Audio 合成，无需外部素材或网络依赖。
