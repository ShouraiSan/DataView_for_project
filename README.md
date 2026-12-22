# 票根以外

一份关于中国现场音乐的静态数据可视化作业。从一张被撕开的票根出发，沿着票房、场次、观演人次和票价，走到小场演出的星期分布、城市排行及南京 1701 案例。网站由 React、TypeScript、Vite 和 GSAP 构建。

## 查看和交付

直接用浏览器打开 [dist/index.html](dist/index.html)。需要分享时，只需发送这个 HTML 文件。脚本、样式、图片、图表和字体均随文件交付，断网也可以阅读和操作。来源链接供读者主动查阅。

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
```

生成后可以断网，复制 `dist/index.html` 到任意目录，再从浏览器打开。需要通过本地 HTTP 预览同一份文件时，可运行 `npm run preview`。

## 数据与图片

数据统计范围、工作稿口径、计算过程及公开来源见网页末尾。`src/assets` 保存从原稿提取并转换为 WebP 的四张照片。原稿另有一个由图表库生成 SVG 数据 URI 的代码片段，因此按 `data:image/` 字样搜索会得到五处命中。原稿集体标注 Unsplash、Pexels 和新浪娱乐，单张照片的作者、链接和许可未注明。公开转载前需进一步确认图片权利。

2025 年大型演出约 0.30 万场，中小型现场音乐演出约 4.41 万场。主图采用公开统计，并将两类合计与全国大盘分母分开。2019 年的原稿估算缺少可比口径，未收入趋势图。秀动在售快照及南京 1701 来自原作业汇总，缺少逐场底稿。

## 字体与离线验收

最终 HTML 内嵌[华为官方 HarmonyOS Sans SC](https://developer.huawei.com/consumer/cn/design/resource/) 的未修改可变 TTF，原版权声明及完整许可随网站提供。文件仅在存储时采用 gzip 无损压缩，启动时还原出逐字节相同的 TTF。包含字体后的交付件约为 19.8 MiB。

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
- 同一浏览会话首次从开场进入时，票根先于页面应用显示并至少停留 3 秒。检票期间挂载页面、解压字体、解码首屏照片并在背景完成落地页入场动画，准备好后沿票缝撕开，揭出已经完成渲染的首页。页内没有跳过或重播入口。直接打开具体章节及系统减少动态效果模式不播放开屏。
- 「回到开场」浮动键在滚过首屏后出现，接近底部时上移到页脚上缘，完整露出页脚。
