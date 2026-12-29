# Mauris Chueng · 张子恒

[访问个人主页](https://mauris-chueng.github.io/)。GitHub Pages 从 `main` 分支根目录发布，无需安装依赖。字体、建模、照片与原站四份 PDF 均保存在本地。

## 内容维护

- 在 `index.html` 修改正文，中文译文保存在 `data-zh` 中。默认英语，语言、外观与首页场景的选择保存在浏览器中。
- 论文分为已发表、已接收待发表和存档稿件。各分类的数量由 `app.js` 按条目自动统计。添加期刊文章时，复制 `#published` 下的一个 `article`，同步更新卷期、正文、链接和 `data-citation`。添加待发表稿件时，用文章条目替换 `#accepted` 下的 `.empty-queue`。文章发表后移入已发表列表。原站稿件的标题链接到 GitHub，PDF 链接指向 `pub/`。
- 期刊条目的黄色日期表示卷期。[Physica A 第 707 卷](https://www.sciencedirect.com/journal/physica-a-statistical-mechanics-and-its-applications/vol/707/suppl/C)列出的文章 132386 已定稿可引用，所属卷期为 2027 年 2 月。[Journal of Mathematical Physics 的文章 123305](https://pubs.aip.org/aip/jmp/article/67/12/123305/3410527/Wasserstein-stability-couplings-across-volumes-and)于 2026 年 12 月 1 日接收，12 月 16 日在线发表。
- `style.css` 控制首页、主题与导航，`sections.css` 控制内页布局及转场，`static.css` 供禁用脚本时使用。原站锚点 `#page-top`、`#publications` 和 `#awards` 仍可用。教育经历、研究方向和联系方式在 `#contact`。

## 动态场景

- 首页默认展示雪岭天文台，右下角可以切换高地阵列或暂停。场景来自 [YHMX](https://github.com/Yhmx6/YHMX/tree/bf356537acc4a16eaa1f3c57a5946316db4f0755/src/architecture)。在 `field.js` 中调整镜头、等高线和动画。WebGL 2 不可用时由 `summit-canvas.js` 与 `fallback.js` 绘制备用场景。
- `highlands.js` 已包含 Three.js 和两套模型。若要重建，在本地 YHMX 源码中编辑 `src/architecture/station.js` 或 `array.js`。在该源码目录安装所需的 three 和 esbuild 后，在本站目录执行 `node build-array.mjs ../YHMX`，将参数替换为实际源码路径。
- `knot.js` 绘制获奖页的三叶结，`signals.js` 绘制联系页的动态轨迹。各场景均遵循全站暂停设置。

## 来源

内容快照来自 [Mauris Chueng 的主页仓库](https://github.com/Mauris-Chueng/mauris-chueng.github.io/tree/5046693516cf756b5936541e8675330f77dbb814)。原站 Reprinted 栏的四份文件保留在 Manuscripts 栏，奖项、作者顺序与版权年份沿用原文。原来的 `contents/` 和 `static/` 仍保留供历史链接使用。

前端基于 [Tsurumi Aoi 主页](https://github.com/Kui6539/kui6539.github.io/tree/155472dba0ac69b5b80154d2bb3b6a76c93a381e) 的版式与动效。原站模板的 MIT 声明见 [LICENSE](LICENSE)。YHMX、Three.js、Anybody 和 Martian Mono 的许可文件保留于 [assets](assets/) 中。个人照片和论文归各自权利人所有。
