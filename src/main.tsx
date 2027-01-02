import React from 'react'
import { createRoot } from 'react-dom/client'
import { createRouter, createRootRoute, createRoute, RouterProvider } from '@tanstack/react-router'
import './style.css'

const variants = ['snow', 'obsidian', 'pearl', 'holo', 'iris', 'ceramic', 'ember', 'sky', 'steel', 'alloy']
const projects = [
  { slug: 'aiprice', name: 'AI Price', version: 'v4' },
  { slug: 'bytey', name: 'Bytey', version: 'v2' },
  { slug: 'fx', name: 'Hypor FX', version: 'v1' },
]
function ResourceSection({slug,name,version}: typeof projects[number]) {
  const base = `/resources/${slug}/${version}/`
  return <section>
    <div className="row"><h1>{name}</h1><a href={`/resources/${slug}/manifest.json`}>资源清单 ↗</a></div>
    <div className="icons">{variants.map(name=><a key={name} href={base+'svg/'+name+'.svg'}><img width="92" height="92" src={base+'svg/'+name+'.svg'} alt="" />{name}</a>)}</div>
    <nav>{[['透明标记','svg/mark.svg'],['组合标志','svg/wordmark-on-light.svg'],['Favicon','web/favicon.svg'],['材质预览','previews/materials.png']].map(([label,url])=><a key={url} href={base+url}>{label} ↗</a>)}</nav>
  </section>
}
function Resources() {
  return <main>
    <header><strong>Hypor Labs</strong><small>品牌资源</small></header>
    {projects.map(project => <ResourceSection key={project.slug} {...project} />)}
    <footer><strong>Agent Skills</strong><nav><a href="/skills/hypor-logo-design/SKILL.md">设计图标 ↗</a><a href="/skills/hypor-assets/SKILL.md">引用资源 ↗</a><a href="/skills/hypor-site-visibility/SKILL.md">品牌与 SEO / GEO ↗</a><a href="/skills/hypor-site-visibility/references/aiprice-results.md">AI Price 实测 ↗</a></nav></footer>
  </main>
}
const root = createRootRoute()
const route = createRoute({ getParentRoute: () => root, path:'/', component: Resources })
const router = createRouter({ routeTree:root.addChildren([route]) })
createRoot(document.getElementById('root')!).render(<RouterProvider router={router}/>)
