---
name: hypor-site-visibility
description: 规划、实现或审计网站品牌、SEO、社交分享和生成式引擎优化（GEO）。适合新站、域名迁移、多语言站、AI 搜索可见性排查和发布验收。根据产品及路由作决策，提供可验证的修改和复测记录。
---

# 网站品牌与搜索可见性

从目标站的用户问题和页面证据出发。默认执行只读审计。用户要求测试时使用副本或预览环境，要求实施时修改指定代码。只在发布范围明确时部署生产。禁止承诺排名、收录或 AI 引用。

## 1. 确定边界并建立基线

读取目标仓库的 AGENTS.md、框架和路由、品牌资源、部署配置、公开页面、robots.txt、站点地图、清单和现有统计。检查真实 HTTP 响应、关闭 JS 的正文和水合后的 DOM。先记录基线，再修改。缺失信息区分为可验证、可逆默认和需确认三类。只有正式域名、品牌归属、内容权利、训练授权、付费与隐私策略等会实质影响方向的未知项才向所有者提问。不能凭域名或 Logo 推断公司、背书和资质。

输出一张决策表，每行含观察证据、可选方案、选定方案及理由、风险、验收条件、回退方式。没有证据时标记待验证。

## 2. 先确定品牌与页面职责

- 提炼一句话定位，明确服务对象、核心任务、可验证差异、限制和主要行动。区分母品牌、产品名和简称。跨语言保留专名，翻译功能与单位。
- 建立单一站点配置。至少记录生产 origin、品牌名与简称、语言到路径的映射、页面类型、URL 尾斜杠约定、图标版本、来源、更新策略和爬虫选择。域名必须来自受控配置，不信任任意请求 Host。自托管站须允许部署者覆盖域名。
- 已有图标先用 [资源引用技能](https://hypor.ccwu.cc/skills/hypor-assets/SKILL.md)，缺失时才用 [设计技能](https://hypor.ccwu.cc/skills/hypor-logo-design/SKILL.md)。其他品牌沿用自己的规范。检查导航、标题、页脚、关于页、加载与错误页、明暗主题、对比度、移动端和无障碍名称。装饰图使用空 alt。验证 SVG、PNG、Apple 图标和 manifest 的真实内容、尺寸与缓存。仅当确有安装需求时启用 PWA。
- 选择分享方案。品牌识别优先可用稳定的方形标识配 summary。需要展示具体文章、数据或案例时制作独立横图配大图卡片。为每页生成 title、description、og:title、og:description、og:url、og:type、og:site_name、绝对地址 og:image 及替代文本、twitter:card。检查匿名 GET、MIME、尺寸与裁切。分享图上的价格必须附日期且能同步更新。

## 3. 按页面类型决定 SEO

| 观察 | 首选处理 | 发布前验证 |
|---|---|---|
| 公共工具、文档、文章 | 服务端返回标题、正文和可访问链接。稳定内容预渲染，时效数据按需渲染或定期重建 | 无 JS 仍能回答主要问题，过期有标记 |
| 两页正文相同 | 同一意图选主 URL，永久迁移用 301/308。不同意图先增加具体内容再独立收录 | 标题和正文都可区分，避免仅换关键词 |
| 排序、追踪和筛选参数 | 等价变体指向干净 URL。只有具备独立需求和内容的筛选页才单独收录 | canonical 不带跟踪参数，不批量生成空地区页 |
| 多语言或地区版本 | 每个可收录版本使用本语言的绝对 canonical。只将真实等价翻译组成互链集合，含自身。存在默认落地页才配置 x-default | html lang、正文、货币、语言切换、hreflang 及回链一致 |
| 登录区、后台、预览和无结果页 | 私有内容做权限控制。公开但不希望收录的页面允许抓取 noindex。失效页面返回真实 404 或 410 | robots 屏蔽不等于权限控制，也可能让爬虫看不到 noindex |

实际请求首页、详情、列表、工具、关于、无效路径和一个非预渲染长尾页。比对 CDN 与框架的大小写、编码、尾斜杠和重定向策略。统一内链、canonical、og:url 与 sitemap 的最终 URL。仅提交有价值的可索引 200 页面，lastmod 应代表内容实际变化。检查 robots、X-Robots-Tag、WAF 和 CDN 缓存，避免跨语言或用户串页。检测移动端 LCP、INP、CLS 时区分实验数据与真实用户指标。

## 4. 提高答案的可核验性

选 3–5 个真实用户问题，包括一个边界问题。为每个问题指定主页面、简短直接的答案、证据位置、更新时间、限制和下一步。先读服务端正文，记录缺失项。不要只把答案写入机器标签。

- 价格与比较站明确套餐、地区、购买渠道、币种、周期、税费、来源时间和换算口径。区分来源日期、抓取时间和页面构建时间。缺失报价不能显示为免费。过期时避免绝对排名。保留来源、许可和利益披露。
- 工具站提供示例、输入输出、计算规则和排除项。内容站给出原始资料、真实作者、审核与更正方式。不得生成虚构作者、评价、奖项或没有事实依据的问答。
- 使用与可见正文一致的 JSON-LD。首页可用 WebSite，普通内容可用 WebPage，关于页可用 AboutPage。仅在事实、页面用途与资格都成立时添加 Organization、Product、Offer、Article 或 BreadcrumbList。比较第三方价格不代表自己是卖家。校验语法、URL、实体关系与可见价格一致性。合法的 schema 不保证富结果。
- 搜索抓取、按用户请求访问和模型训练分别决策。核查 Googlebot、Bingbot、OAI-SearchBot、GPTBot 的有效规则与运营方文档。保留现有训练选择。显式代理组须复核公共禁区。不要绕开站点访问限制。llms.txt 可作为人工维护的导航，缺失不扣分；不为 GEO 强行增加它。不得按机器人身份输出另一份正文。

## 5. 执行与验收

使用 [示例配置](https://hypor.ccwu.cc/skills/hypor-site-visibility/references/aiprice.json) 替换站点、品牌、语言前缀、待测路径、来源主机和问题。仅对用户授权的公开路径运行。若只有本文档，按以上步骤手动核对；完整目录还附带 [只读脚本](https://hypor.ccwu.cc/skills/hypor-site-visibility/scripts/audit.py)。

在技能目录运行以下命令，使用 Python 3.10+ 和 curl 7.84+。

```sh
python3 scripts/audit.py references/aiprice.json > before.json
python3 scripts/audit.py references/aiprice.json --base http://127.0.0.1:4583 > preview.json
```

脚本按语言与路径组合抽样，预览仍校验生产规范地址。状态 0 表示请求未完成。故意不自动跟随跳转，检查 redirect 后用最终地址复测。仅识别单个 URL 集合，索引型 sitemap 需展开。正文摘要哈希相同提示重复，哈希不同不证明价值。日期和来源主机只是线索，页脚命中不能证明报价有出处。脚本不模拟搜索引擎，不判断语义真伪、渲染后状态、抓取许可或实际收录。

按 P0（误公开、错误阻断、错误域名或不实数据）、P1（重复、跳转、语言和引用缺口）、P2（体验和可选增强）排序，分别给出生产基线、试验结果、未验证项和回退方法。运行项目构建与测试，核对原功能、404、分享图和代表性长尾页。只在已授权时检查 Search Console、Bing Webmaster Tools 或日志。发布后按 7 天和 28 天对比相同页面组的有效索引、非品牌点击、AI 引荐和带链接的引用样本。记录引擎、日期、问题、语言与地区。没有数据时写未知。不要将标签通过率解释为曝光提升。

## 官方核对入口

[Google AI 搜索](https://developers.google.com/search/docs/appearance/ai-features) · [规范网址](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [多语言](https://developers.google.com/search/docs/specialty/international/localized-versions) · [结构化数据](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) · [OpenAI 爬虫](https://developers.openai.com/api/docs/bots)

[AI Price 试验记录与复测口径](https://hypor.ccwu.cc/skills/hypor-site-visibility/references/aiprice-results.md)
