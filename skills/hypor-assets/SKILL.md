---
name: hypor-assets
description: 在其他项目中查找、引用或更新 Hypor 品牌图标、横向 Logo、favicon、Apple Touch Icon 和 PWA 资源。适用于 React、TanStack、静态网页和本地构建。
---

# 引用 Hypor 品牌资源

1. 确认项目 slug 和使用位置。读取 https://hypor.ccwu.cc/resources/index.json ，再读取目标项目的 manifest。若已检出 hypor-labs，也可从构建后的 dist 读取同一路径。不要猜测未列出的路径。
2. 选定版本并记录 manifest 中的 version、primary（若有）和文件 sha256。直接用文件 url，不要在运行时依赖清单请求。AI Price 使用 aiprice。示例清单为 https://hypor.ccwu.cc/resources/aiprice/manifest.json 。
3. 明底用 svg/mark-ink.svg，暗底用 svg/mark-white.svg。横向组合用 wordmark-on-light 或 wordmark-on-dark。底板默认使用 manifest 的 primary，深色用 dark（若有）；例如 svg/snow.svg。mark.svg 的 currentColor 仅在内联时继承页面颜色。多份内联 SVG 应隔离渐变 ID。不要把预览拼图当单个图标。
4. 营销页可直接使用固定版本 URL。应用图标、离线页面及受 CSP 限制的站点优先在构建前下载到目标项目 public/brand/<slug>/<version>/，保持相对目录。外链受限时不要扩大 CSP。下载时要求 HTTPS、同一 Hypor 主机、成功状态、预期 MIME 和 SHA-256 一致。拒绝 HTML 回退、越界路径和错误摘要。只写入目标目录，遇到已有定制图标先比较差异。
5. favicon 使用 web/favicon.svg 和 favicon.ico。苹果触屏图标用 web/apple-touch-icon.png。PWA 使用 web/icon-192.png 和 web/icon-512.png，purpose 为 any。不要用带预裁圆角的展示图覆盖安装图标。保留目标项目已有名称、启动地址和业务配置。
6. 检查深浅主题、16px 星孔、移动端和构建产物。检查链接、缓存、浏览器控制台及断网场景。报告版本、来源、改动文件和验证结果。

## React 示例

```tsx
<img src="https://hypor.ccwu.cc/resources/aiprice/v4/svg/snow.svg"
     alt="Hypor AI Price" width={40} height={40} />
```

## 本地安装示例

在目标项目根目录使用 Node.js 22。下面仅添加一个图标，已存在时拒绝覆盖。

```js
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
const base = 'https://hypor.ccwu.cc/resources/aiprice/v4/'
const path = 'svg/snow.svg'
const get = async url => {
  const res = await fetch(url, {redirect:'error'})
  if (!res.ok) throw Error(String(res.status))
  return res
}
const manifest = await (await get(base+'manifest.json')).json()
const file = manifest.files.find(f => f.path === path)
const res = await get(base+path)
const bytes = Buffer.from(await res.arrayBuffer())
if (!res.headers.get('content-type')?.startsWith('image/svg+xml') ||
    createHash('sha256').update(bytes).digest('hex') !== file.sha256)
  throw Error('Asset mismatch')
const dir = 'public/brand/aiprice/v4/svg'
await mkdir(dir, {recursive:true})
await writeFile(dir+'/snow.svg', bytes, {flag:'wx'})
```
