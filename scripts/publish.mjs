import {readFileSync as read,writeFileSync as write,copyFileSync,mkdirSync,readdirSync,lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
const site='https://hypor.ccwu.cc'
const catalog=JSON.parse(read('resources/catalog.json','utf8'))
const index={schema:1,projects:[],skills:[]}
const json=(path,obj)=>write('dist/'+path,JSON.stringify(obj,null,2)+'\n')
const copy=(path)=>{
  if(!lstatSync(path).isFile())throw Error('Expected regular file '+path)
  mkdirSync('dist/'+path.slice(0,path.lastIndexOf('/')),{recursive:true})
  copyFileSync(path,'dist/'+path)
}
for(const [slug,{name,current,versions,branding}] of Object.entries(catalog)){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||!versions.includes(current))throw Error(slug)
  const root='resources/'+slug
  index.projects.push({slug,name,current,versions,...(branding?.[current]||{}),manifest:site+'/'+root+'/manifest.json'})
  for(const version of versions){
    if(!/^v[1-9][0-9]*$/.test(version))throw Error(version)
    const dir=root+'/'+version
    const files=[]
    for(const category of ['svg','png','web','previews']){
      for(const filename of readdirSync(dir+'/'+category).sort()){
        if(!/^[a-z0-9-]+\.(svg|png|ico)$/.test(filename))throw Error(filename)
        const path=category+'/'+filename, source=dir+'/'+path
        copy(source)
        const bytes=read(source)
        files.push({path,url:site+'/'+source,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})
      }
    }
    const manifest={schema:1,slug,name,version,...(branding?.[version]||{}),files}
    json(dir+'/manifest.json',manifest)
    if(current===version)json(root+'/manifest.json',manifest)
  }
}
const skills = {
  'hypor-assets': [],
  'hypor-logo-design': [],
  'hypor-site-visibility': ['references/aiprice.json','scripts/audit.py','references/aiprice-results.md'],
}
for(const [name,files] of Object.entries(skills)){
  const path='skills/'+name+'/SKILL.md'
  copy(path)
  const resources = files.map(f => {
    const item='skills/'+name+'/'+f
    copy(item)
    return site+'/'+item
  })
  index.skills.push({name,url:site+'/'+path,...(resources.length ? {resources} : {})})
}
json('resources/index.json',index)
