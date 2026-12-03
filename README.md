# Liberty & Loyalties — V1.3

## 在线试玩

[中文油画战桌](https://wsgbxx.github.io/liberty-and-loyalties/winter-table/?look=campaign&lang=zh) · [English campaign table](https://wsgbxx.github.io/liberty-and-loyalties/winter-table/?look=campaign&lang=en) · [冬季战桌](https://wsgbxx.github.io/liberty-and-loyalties/winter-table/) · [V1.2 经典版](https://wsgbxx.github.io/liberty-and-loyalties/classic.html)

## 本地试玩
在项目根目录运行 `python -m http.server 8765 --bind 127.0.0.1`，浏览器打开 [油画战桌 · 本机试玩](http://127.0.0.1:8765/) 或 [冬季战桌 · 本机试玩](http://127.0.0.1:8765/winter-table/)。
右上角「设置」可切换简体中文与英文，并控制音效、英文语音和背景音乐。点击武将可播放选将语音，选好后点击「出战」。

## 部署 GitHub Pages
1. 创建一个公开仓库，例如 liberty-and-loyalties。
2. 将 `index.html`、`classic.html`、`.nojekyll`、`assets/` 和 `winter-table/` 一起上传到仓库根目录。
3. Settings → Pages → Deploy from a branch。
4. 选择 main 分支与 /(root)，保存。
5. 打开 GitHub Pages 提供的站点地址。

不需要 npm、后端服务器、数据库或 API 密钥。

## 原型内容
- 11 名首发人物、11 种专属技能、6 种通用牌、40 张牌。
- 1 真人与 3 个规则型 AI 的公开队伍 2V2 对战。
- 每人初始 4 点体力和 3 张手牌，每回合摸 2 张牌，回合末弃至 4 张。玩家可以自动弃置超额牌。
- 每人每局一次专属技能。一方全员出局时立即结算，否则四轮后按总剩余体力、总手牌数依次比较。
- 每次开局轮换波士顿港、特伦顿、萨拉托加和约克镇，单局内保持同一场景。
- 英文界面、中英文文化图鉴、对局日志、移动端布局。

## 立绘与技能动画
- `assets/portraits/` 内含 11 张 WebP 立绘。原图在项目的网页对话中分两批生成，每批按 3 列两行排列，再裁成独立图片。角色立绘采用 18 世纪油画风格，属于游戏用的历史人物演绎。
- 冬季战桌使用本地 Canvas 绘制渡河、印刷、马灯和封蜡等技能道具。桌心的牌叠显示格挡，实际受击和恢复在体力旁显示。启用减少动态效果后，保留静态道具、牌叠和结算提示。
- 冬季战桌收录了六种卡牌音效、十一名武将的英文选将语音和技能混音，以及格挡、命中、出局、牌张移动、回合与胜负反馈。关闭「语音」后，技能播放对应的纯音效。素材来源见 `assets/table-sound/SOURCES.txt`。根目录原版使用的粒子贴图来自 Kenney 的 [Particle Pack](https://www.kenney.nl/assets/particle-pack)，原许可见 `assets/battle-particles/LICENSE.txt`。

## 背景音乐

- 选角采用巴赫《G 大调第一号无伴奏大提琴组曲》前奏曲（BWV 1007），由 Fopseh 演奏，录音采用 CC0 1.0。 [Wikimedia Commons 原始录音](https://commons.wikimedia.org/wiki/File:Bach_Cello_Suite_1_Prelude_(BWV_1007)_Played_by_Chris.ogg)
- 对局采用 Julie Damsgaard（Spring Spring）的《Courtroom》，原曲采用 CC0。 [OpenGameArt 作者发布页](https://opengameart.org/content/courtroom-and-judgement)
- 结算时停止背景音乐，为胜负音效留出空间。回到选将后才重新播放前奏曲。切到其他窗口或标签页会暂停当前曲，返回时从原处续播。

## 原型规则
玩法从 V1.0 策划案演化而来，当前触发条件以游戏中的双语说明为准。
真人平衡测试与最终历史文案审校属于后续工作。
单机模式的 AI 是规则算法，不是大语言模型，不提供真人联机功能。
