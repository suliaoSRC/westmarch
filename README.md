# 中土行记

[打开游戏](https://suliaosrc.github.io/westmarch/) · 中文 · 桌面与触屏 · WebGL 2

从夏尔的绿圆门出发，在一张连续地图上拜访 24 处微缩地标。14 段主线从袋底洞走到灰港，另外 10 篇是各地不同时期的独立旧闻。每个地点有自己的机关和纪念物。沿路还能点亮六盏灯，解锁夜行。

首个任务是到长椅边读信。按 **R** 到达标记，再按 **E** 互动。走进绿色时间段再行动，节奏谜题需要连敲两下、等一拍，再敲第三下。手记中可重读线索。

| 操作 | 键盘和鼠标 |
| --- | --- |
| 行走或奔跑 | WASD、方向键，按住 Shift 加速 |
| 寻路或停下 | R |
| 互动或继续阅读 | E、空格 |
| 环视、缩放 | 拖动、滚轮 |
| 舆图 | M，在舆图内可直接抵达，或选择漫游后沿路前往 |
| 旅程手记 | J，查看旧物、重玩章节或追踪路灯 |
| 观景 | V，拖动环视、方向键平移，分层滑杆展开建筑，F 保存画面 |
| 配乐与音效 | B，初始静音 |
| 帮助、暂停 | H、Esc，卡住时可以返回上一个落脚点 |

触屏使用左下方摇杆，拖动空白处环视，双指缩放。游戏进度保存在浏览器的 localStorage 中，清除站点数据会丢失记录。线上和本地版各自存档。

## 运行和构建

`docs/` 已含可直接发布的网页和素材。若只想试玩，在仓库根目录运行 `python -m http.server 8090 --directory docs --bind 127.0.0.1`，再打开 [本地页面](http://127.0.0.1:8090/)。

使用 Node.js 22 或更高版本和 npm 构建。

```sh
npm ci
npm run build
node tools/build.mjs --offline
```

第一种构建输出到 `docs/`，按当前位置加载切片。第二种构建在 `checks/中土行记.html` 生成可双击打开的单文件离线版。GitHub Pages 的源为 main 分支的 /docs。

## 实现与验证

- `tools/shire.py`、`tools/east.py`、`tools/west.py` 分别构造第一处、第二至十二处、第十三至二十四处地标。`tools/bake.py` 将水平切片按每行十二层拼为透明 PNG。仓库已包含所需图集。要重建某几处地标，安装 NumPy、SciPy 和 Pillow 后运行 `python tools/bake.py 1 4 13`，再重新构建网页。
- `src/vox.js` 读取最多 144 层切片，剔除内部不可见面并保留组号。分层时每十二层一组。相机旋转时使用深度缓冲处理遮挡。
- `src/land.js` 管理可步行地形、道路、河流和路灯。`src/travel.js` 管理人物、寻路和存档。`src/places.js` 保存任务、路标、年代与对白。
- `src/chart.js` 用 Canvas 绘制可交互的中土舆图。`src/music.js` 用 Web Audio 合成乐曲、环境音和提示音。
- 安装 Python Playwright 并备好 Chromium 后运行 `npm test`。Windows 默认使用 Edge，其他平台默认使用 Playwright Chromium。测试在单独的构建中加速模拟时钟，覆盖任务、错误选择、计时、存档、地图旅行和手动点灯。发布版本不包含测试入口。

## 创作说明

这是用原创旅人和微缩地标演绎的非官方同人作品。地理尺度、路径、对白与任务经过游戏化改编，旧闻不与主线共用年代。中土相关设定归各自权利人所有。

切片构思受 [danielwh2/sprite-stacking](https://github.com/danielwh2/sprite-stacking) 启发。造型、切片、角色、地图、音乐和交互为本项目制作。使用 [Three.js](https://threejs.org/)（MIT）与 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)（SIL OFL 1.1），许可文本见 `vendor/` 与 `docs/LICENSE.txt`。
