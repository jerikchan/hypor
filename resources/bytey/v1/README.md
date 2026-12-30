# Bytey 小字节 · A1 · v1

Bytey 是开发者学习产品。标志从现有红熊猫吉祥物提炼：圆润的耳朵、单侧脸颊轮廓、笑眼、鼻子和微笑；将两侧天然白色面纹融入一对代码括号。保留 A1 识别特征，主标记不随材质变化。

**主品牌：pearl（珠光白）**。obsidian（曜石黑）适用于深色组合，剩余材质保留供选择。官网头部或正文用透明 mark/wordmark；PWA 和 Apple Touch 使用珠光白全出血底板，不预裁圆角。

## 设计记录

| 轮次 | 保留项 / 变化项 | 提示词要点 | 文件 |
|---|---|---|---|
| 01 · 概念 | 现有红熊猫；探索代码括号、字节像素、环形尾巴，三款同尺度无文字单色图形 | “Three minimalist monochrome red panda logo marks; integrate chevrons into cheeks, a pixel into one ear, or a curled striped tail.” | previews/concepts.png |
| 02 · 微调 | 选 A；保持双耳与面纹括号；从 A1 保留鼻口、A2 简化嘴部到 A3 移除内部细节 | “Lock A's rounded ears and cheek chevrons; three progressively simplified monochrome marks.” | previews/iterations.png |
| 03 · 材质 | 选左侧 A1 为唯一形状依据；不改变表情、耳孔及镂空。以 AI Price v3 为材质参考 | “Exactly nine equal front-facing squircle tiles with the identical A1 mark at 55–58% width; follow Hypor material order, restrained upper-left soft lighting and narrow rim highlights. Additional obsidian black with white mark.” | previews/materials.png、previews/obsidian-concept.png |
| 04 · 生产 | 用户确认珠光白。统一编辑曲线、保留 A1 细节，独立导出；16px favicon 移除极小的眼睛与笑弧以保留括号 | 矢量母版与统一材质构建，非独立生成图 | svg/mark.svg、previews/vectors.png、previews/sizes.png |

生成稿仅供选材质，实际可交付 SVG 及 PNG 由同一手工重绘复合路径导出。矢量材质采用 Hypor 的渐变与柔阴影近似，银灰不含照片级拉丝纹理。透明标记中的耳孔、括号和口鼻负空间是真实镂空，而不是额外涂白面积。

## 材质顺序及命名

| 顺序 | 文件名 | 材质 |
|---|---|---|
| 1 | alloy | 拉丝银灰 |
| 2 | ceramic | 冷白陶瓷 |
| 3 | steel | 雾钢蓝 |
| 4 | holo | 全息彩 |
| 5 | sky | 天空蓝 |
| 6 | pearl | 珠光白（主品牌） |
| 7 | snow | 雪白 |
| 8 | iris | 鸢尾紫 |
| 9 | ember | 余烬橙 |
| 10 | obsidian | 曜石黑 |

## 交付资源

- svg/mark.svg：可编辑的单条复合路径，内联时继承 currentColor。
- svg/mark-ink.svg、svg/mark-white.svg：适用于浅色、深色背景。png 中同样有 1024px 透明版本。
- svg/wordmark-on-light.svg、svg/wordmark-on-dark.svg：透明横向组合，Bytey 字标为 Inter Bold 转曲，无需运行时字体。字体来源为 Inter（SIL OFL）。
- svg 与 png 中各有十款底板，PNG 为 512×512，四周保留透明圆角。每款使用同一 A1 路径，仅材质和颜色变化。
- web/favicon.svg：简化透明标记，随系统深浅色切换；16px PNG 使用同样简化几何、32/48px PNG 保留完整脸部；ICO 包含 16/32/48px 深色标记。
- web/apple-touch-icon.png、web/icon-192.png、web/icon-512.png：珠光白底板，实际尺寸 180、192、512px，RGB 全出血，不含预裁圆角；PWA purpose 为 any。
- previews/vectors.png：十款实际矢量位图导出预览（顺序同上）；previews/sizes.png：16、32、48px 实际渲染与安装图标对照；previews/wordmarks.png：深浅色横向字标对照。
- 同页内联多款材质 SVG 时请为渐变 ID 添加独立前缀；推荐 img 或本地资源文件。

资源通过 Hypor catalog 注册，构建后由版本 manifest 提供 SHA-256。生产引用固定 v1 版本；后续变化升版，不覆盖已有资源。
