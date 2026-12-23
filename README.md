# 票根以外

> **保留所有权利。** 本仓库及在线演示仅供浏览和审阅。未经事先书面许可，不得使用本库原创代码，不得复制、改编或复现原创页面设计，也不得将其作为模板、参考对象或衍生创作依据。完整声明见 [LICENSE](LICENSE)。第三方字体、依赖、图片和来源材料依其各自许可执行。

一份关于中国现场音乐的静态数据可视化作业。从一张被撕开的票根出发，沿着票房、场次、观演人次和票价，走到小场演出的星期分布、城市排行及南京 1701 案例。网站由 React、TypeScript、Vite 和 GSAP 构建。

## 查看和交付

页面有两个构建结果，分别适合本地离线提交和在线访问。

- 离线单文件版为 [dist/index.html](dist/index.html)。它完整内嵌脚本、样式、四张图片和字体。复制这一份 HTML，即可断网打开。
- 在线多文件版构建到 `dist-web/`，由 GitHub Pages 发布到 [ShouraiSan/DataView_for_project](https://github.com/ShouraiSan/DataView_for_project)。源码、CSS、图片和字体使用独立 URL，浏览器可以按需加载和缓存。

根目录的 `index.html` 是 Vite 开发入口。原作业文件 `殿堂与篝火_单文件版.html` 保留供追溯。

## 本地开发

建议使用 Node.js 22.12 或更新的 LTS 版本。在项目目录执行以下命令。

```sh
npm ci
npm run dev
```

按照 Vite 在终端显示的地址预览。重新生成交付文件时执行以下命令。

```sh
npm run build
npm run verify
npm run build:web
npm run verify:web
```

离线版生成后可以断网，复制 `dist/index.html` 到任意目录，再从浏览器打开。在线版会把网页入口、脚本、CSS、四张图片和完整字体分别放入 `dist-web/`。GitHub Actions 对 `main` 分支自动构建并发布在线版。

## 数据与图片

数据统计范围、工作稿口径、计算过程及公开来源见网页末尾。`src/assets` 保存从原稿提取并转换为 WebP 的四张照片。原稿另有一个由图表库生成 SVG 数据 URI 的代码片段，因此按 `data:image/` 字样搜索会得到五处命中。原稿集体标注 Unsplash、Pexels 和新浪娱乐，单张照片的作者、链接和许可未注明。公开转载前需进一步确认图片权利。

2025 年大型演出约 0.30 万场，中小型现场音乐演出约 4.41 万场。主图采用公开统计，并将两类合计与全国大盘分母分开。2019 年的原稿估算缺少可比口径，未收入趋势图。秀动在售快照及南京 1701 来自原作业汇总，缺少逐场底稿。

## 字体、在线加载和离线验收

使用[华为官方 HarmonyOS Sans SC](https://developer.huawei.com/consumer/cn/design/resource/) 未修改可变 TTF，原版权声明及完整许可随网站提供。验证脚本核对字体 SHA256 为 `8978e05044e7089ad6a9de38c505c8148305607983487435a916d2610700a7ca`。

- 离线单文件版将字体以 gzip 无损编码内嵌，打开后还原为原始字节。完整交付件约 19.84 MiB。
- 在线版单独提供约 19.7 MiB 的原始字体文件，页面外壳只有约 10 KB，应用脚本约 383 KB，CSS 约 41 KB，四张照片合计约 361 KB。图片在应用挂载时会被优先请求并缓存，字体等待这些图片加载完成，最长等 4.5 秒，然后在后台加载并通过浏览器缓存。首页不等待字体传输结束，即可进入正文。字体不可达时保留系统字体回退，正文、图表和导航仍可使用。
- 在线版开屏只等待首屏主图，其他照片会在开场期间提前加载。在线版不预加载完整字体。首次访问的字体传输仍可能较慢，下载完成后的同源浏览器缓存可复用该文件。

离线版检查记录如下。

- 在桌面 Chrome 的 1920 × 1080 CSS px 视口和 Playwright WebKit 的 430 × 932 CSS px、DPR 3 视口，以 `file://` 断网打开交付件。页面启动无外部请求与脚本错误，四张图片及字体加载正常。
- 在 320、390、430、768、1280、1440、1920 CSS px 宽度及 932 × 430 横屏检查页面级横向溢出。验证了目录、快捷导航、原值/占比、票房换算、星期和城市选择，以及减少动态效果模式。
- iPhone 结果来自 WebKit 仿真。尚未覆盖 iPhone 真机 Safari 的浏览器工具栏与文件打开行为。

## 动效参考

- [React Bits Split Text](https://reactbits.dev/text-animations/split-text) 和 [Holo Mosaic](https://reactbits.dev/backgrounds/holo-mosaic) 提供分字入场与局部反光的参考。
- [React Bits Scroll Reveal](https://reactbits.dev/text-animations/scroll-reveal) 和 [Pixel Transition](https://reactbits.dev/animations/pixel-transition) 提供随阅读逐步显影、分批交接画面的参考。
- [Uiverse Galaxy](https://github.com/uiverse-io/galaxy) 提供扫描线与状态反馈的参考。章节间的 SVG 图形和票边均在源码内绘制。
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) 用于将滚动进度和章节动效关联。

十处章节交接会随滚动改绘图形，例如年度折线卷成唱片沟槽，再拉直为城市排行。两组图表控件只在可见时自动演示一轮，每一步停留 5 秒。手动选择结束当前演示。关闭动效后保留静态过渡画面与全部操作。

## 平滑滚动与开屏

- 页面全局采用连续平滑滚动。桌面端每次滚轮输入都会累积到弹簧模型中，经过缓动、惯性和轻微回弹后落到新的位置。长图表和资料页可以连续阅读。移动端保留原生触摸惯性；关闭动效会回到浏览器原生滚动。
- 同一浏览会话首次从开场进入时，票根先于页面应用显示并至少停留 3 秒。检票期间挂载页面、解码首屏照片并完成落地页入场动画，准备好后沿票缝撕开，揭出已经完成渲染的首页。离线版同时在这段时间还原字体；在线版等待开屏揭幕后才从独立缓存加载字体。页内没有跳过或重播入口。直接打开具体章节及系统减少动态效果模式不播放开屏。
- 「回到开场」浮动键在滚过首屏后出现，接近底部时上移到页脚上缘，完整露出页脚。

在线版开屏等待页面脚本和 Hero 图片就绪，并保持至少 3 秒。HarmonyOS Sans 在后台加载，不阻塞页面揭幕。GitHub Pages 部署 workflow 在每次推送到 `main` 后执行 `npm run build:web` 和 `npm run verify:web`，然后发布 `dist-web/`。
