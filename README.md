# Hypor Labs

GitHub 仓库为 [jerikchan/hypor](https://github.com/jerikchan/hypor)，品牌与 Cloudflare 服务名保留 Hypor Labs 和 `hypor-labs`。

[资源入口](https://hypor.ccwu.cc/) · [项目索引](https://hypor.ccwu.cc/resources/index.json) · [AI Price 清单](https://hypor.ccwu.cc/resources/aiprice/manifest.json) · [Bytey 清单](https://hypor.ccwu.cc/resources/bytey/manifest.json)

用 React 19、TypeScript、TanStack Router 和 Vite 管理品牌图标与 Agent Skills。Cloudflare Workers Static Assets 直接提供静态文件。外部项目读取资源无需启动 React 或运行后端。

## 目录与版本

- `resources/catalog.json` 注册项目、当前版本和需要保留的历史版本。
- `resources/aiprice/v3/` 保存第三版的 37 个文件及使用说明。svg 放矢量图，png 放位图，web 放网站和 PWA 图标，previews 放九宫格概念稿和十款矢量预览。底板的参考默认色为 pearl。
- `resources/bytey/v1/` 保存 Bytey A1 的完整十款材质、透明标记、横向组合、网站和安装图标，以及设计与矢量预览。主色为 pearl。
- `skills/hypor-logo-design/SKILL.md` 保存设计方法、通用提示词和迭代模板。
- `skills/hypor-assets/SKILL.md` 用于查找、校验和引用资源。可以将任一完整技能目录复制到目标项目的 `.agents/skills/` 并按所用工具的规则加载。只需消费资源的项目无需复制设计技能。
- [网站品牌与 SEO / GEO](skills/hypor-site-visibility/SKILL.md) 包含决策流程、AI Price 配置、实测结果和只读 Python 审计脚本。使用时复制整个技能目录。支持自选生产域名和本地预览对照。
- `scripts/publish.mjs` 生成索引和带 SHA-256 的清单，仅复制登记的静态素材与白名单内的技能文件。资源和文档为公开内容，勿放入内部凭证。
- `_headers` 配置跨域读取、缓存和内容类型保护。

## 在另一个项目使用

固定版本示例

```tsx
<img src="https://hypor.ccwu.cc/resources/aiprice/v3/svg/pearl.svg"
     alt="Hypor AI Price" width={40} height={40} />
```

需要离线使用时，按照 [引用技能](skills/hypor-assets/SKILL.md) 将指定文件下载到本地并校验。网页可按需外链。生产构建避免自动跟随 current。每个版本部署后按不可变文件处理，禁止原地换图。

## 开发与发布

使用 Node.js 22.12+ 和 npm。首次运行 npm ci。运行 npm run dev 构建并预览。修改后重启预览。生产资源与页面一起从 dist 预览，避免开发环境回退到错误的 HTML。

1. 新增 `resources/<slug>/vN/`，包含 svg、png、web 和 previews 四个目录。加入独立说明文件。更新 catalog，保留原有版本及路径。同步修改 src/main.tsx 中需要展示的入口。
2. 执行 npm run build 和 npm test。部署前确认各版本清单，检查 16px、亮暗主题和跨域读取。dist 为可丢弃产物。
3. 在可信环境通过环境变量提供 CLOUDFLARE_ACCOUNT_ID 与仅含目标账号 Workers Scripts Edit 所需权限的 CLOUDFLARE_API_TOKEN，运行 npm run deploy。该脚本仅替换 hypor-labs 的静态资源部署，域名映射单独管理。不要将令牌写入 Git。Git 提交本身不会触发发布。
4. 检查线上 /resources/index.json、两份技能文档和版本清单。需要回退主色或推荐版本时，可修改 catalog 的 current 和页面引用并重新发布，保留所有已发布的版本路径。
