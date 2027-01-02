import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
const json=p=>JSON.parse(read('dist/'+p))
const index=json('resources/index.json')
test('skill entrypoints and their published resources',()=>{
  assert.deepEqual(index.skills.map(s=>s.name).sort(),['hypor-assets','hypor-logo-design','hypor-site-visibility'])
  for(const skill of index.skills)for(const file of skill.resources||[]){
    assert.ok(file.startsWith('https://hypor.ccwu.cc/skills/'+skill.name+'/'))
    assert.ok(read('dist'+new URL(file).pathname).length)
  }
  for(const {name,url} of index.skills) {
    const doc=read('dist'+new URL(url).pathname,'utf8')
    assert.ok(doc.startsWith('---\nname: '+name+'\ndescription: '))
    assert.match(doc,/description: .{15,1024}\n---\n/)
    assert.ok(doc.length<12000)
  }
})
for(const {slug,versions,current} of index.projects)for(const v of versions){
  const dir='resources/'+slug+'/'+v+'/'
  test(dir,()=>{
    const m=json(dir+'manifest.json')
    if(current===v)assert.deepEqual(m,json('resources/'+slug+'/manifest.json'))
    for(const f of m.files){
      assert.equal(f.url,'https://hypor.ccwu.cc/'+dir+f.path)
      const b=read('dist/'+dir+f.path)
      assert.equal(b.length,f.size)
      assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256)
      if(f.path.endsWith('.svg')){
        assert.match(b.toString(),/<svg[\s>]/)
        assert.doesNotMatch(b.toString(),/<script|<foreignObject|\bonload\s*=|javascript:/i)
      }
      if(f.path.endsWith('.png'))assert.equal(b.readUInt32BE(),0x89504e47)
    }
    if(slug==='aiprice'&&v==='v3')assert.equal(m.files.length,37)
  })
}

test('Bytey v1 uses identical mark geometry in all materials',()=>{
  const dir='dist/resources/bytey/v1/'
  const master=read(dir+'svg/mark.svg','utf8').match(/\bd="([^"]+)"/)[1]
  for(const v of ['alloy','ceramic','steel','holo','sky','pearl','snow','iris','ember','obsidian']){
    const doc=read(dir+'svg/'+v+'.svg','utf8')
    assert.equal(doc.split(master).length-1,2, v+' must have identical foreground and shadow paths')
    const png=read(dir+'png/'+v+'-512.png')
    assert.equal(png.readUInt32BE(16),512)
    assert.equal(png.readUInt32BE(20),512)
  }
  for(const [name,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]){
    const png=read(dir+'web/'+name)
    assert.equal(png.readUInt32BE(16),size)
    assert.equal(png.readUInt32BE(20),size)
    assert.equal(png[25],2,'install icon must be opaque RGB, not pre-rounded')
  }
  assert.match(read(dir+'web/favicon.svg','utf8'),/prefers-color-scheme:dark/)
  for(const s of [16,32,48]){
    const png=read(dir+'web/favicon-'+s+'.png')
    assert.equal(png.readUInt32BE(16),s)
    assert.equal(png.readUInt32BE(20),s)
  }
  for(const wordmark of ['wordmark-on-light','wordmark-on-dark']){
    const doc=read(dir+'svg/'+wordmark+'.svg','utf8')
    assert.ok(doc.includes(master))
    assert.doesNotMatch(doc,/<text[\s>]/,'wordmark text must be outlined')
  }
})

for (const [slug,prev,version] of [['bytey','v1','v2'],['aiprice','v3','v4']]) test(slug+' Snow release',()=>{
  const base='resources/'+slug+'/'+version+'/', old='resources/'+slug+'/'+prev+'/';
  const m=json(base+'manifest.json'); assert.equal(m.primary,'snow'); assert.equal(m.dark,'obsidian');
  for(const {path,sha256} of json(old+'manifest.json').files) if(!['web/icon-192.png','web/icon-512.png','web/apple-touch-icon.png','previews/sizes.png'].includes(path)) assert.equal(m.files.find(x=>x.path===path).sha256,sha256,path);
  for(const [name,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]) { const png=read('dist/'+base+'web/'+name); assert.equal(png.readUInt32BE(16),size); assert.equal(png.readUInt32BE(20),size); assert.equal(png[25],2); assert.notDeepEqual(png,read('dist/'+old+'web/'+name)); }
});

test('Hypor FX v1 shares a single B silhouette and full-bleed Snow installation icons', () => {
  const dir = 'resources/fx/v1/';
  const mark = read('dist/'+dir+'svg/mark.svg','utf8').match(/\bd="([^"]+)"/)[1];
  const manifest = json(dir+'manifest.json');
  assert.equal(manifest.primary,'snow');
  assert.equal(manifest.dark,'obsidian');
  assert.equal(mark.split(' Z').length-1,3,'one coin outline and two cutouts');
  for(const v of ['alloy','ceramic','steel','holo','sky','pearl','snow','iris','ember','obsidian']){
    const doc=read('dist/'+dir+'svg/'+v+'.svg','utf8');
    assert.equal(doc.split(mark).length-1,2,v+' must share the original silhouette');
    const png=read('dist/'+dir+'png/'+v+'-512.png');
    assert.equal(png.readUInt32BE(16),512);
    assert.equal(png.readUInt32BE(20),512);
  }
  for(const [name,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512],['maskable-512.png',512]]){
    const png=read('dist/'+dir+'web/'+name);
    assert.equal(png.readUInt32BE(16),size);
    assert.equal(png.readUInt32BE(20),size);
    assert.equal(png[25],2,'installation PNG must be opaque RGB');
  }
  assert.match(read('dist/'+dir+'web/favicon.svg','utf8'),/prefers-color-scheme:dark/);
  for(const s of [16,32,48]){
    const png=read('dist/'+dir+'web/favicon-'+s+'.png');
    assert.equal(png.readUInt32BE(16),s);
    assert.equal(png.readUInt32BE(20),s);
  }
  for(const wordmark of ['wordmark-on-light','wordmark-on-dark']){
    const doc=read('dist/'+dir+'svg/'+wordmark+'.svg','utf8');
    assert.ok(doc.includes(mark)); assert.doesNotMatch(doc,/<text[\s>]/);
  }
});

test('Eric Portfolio v1: one B silhouette, Obsidian primary, Snow alternate',()=>{
  const dir='dist/resources/eric-portfolio/v1/';
  const mark=read(dir+'svg/mark.svg','utf8').match(/\bd="([^"]+)"/)[1];
  const m=json('resources/eric-portfolio/v1/manifest.json');
  assert.equal(m.primary,'obsidian'); assert.equal(m.light,'snow'); assert.equal(m.dark,'obsidian');
  for(const v of ['alloy','ceramic','steel','holo','sky','pearl','snow','iris','ember','obsidian']){
    assert.ok(read(dir+'svg/'+v+'.svg','utf8').includes(mark),v);
    const png=read(dir+'png/'+v+'-512.png');assert.equal(png.readUInt32BE(16),512);assert.equal(png.readUInt32BE(20),512);
  }
  for(const [name,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512],['maskable-512.png',512]]){
    const png=read(dir+'web/'+name);assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);assert.equal(png[25],2);
  }
  assert.match(read(dir+'web/favicon.svg','utf8'),/prefers-color-scheme:dark/);
  for(const size of [16,32,48]){
    const png=read(dir+'web/favicon-'+size+'.png');assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);
  }
  for(const variant of ['wordmark-on-light','wordmark-on-dark']){
    const doc=read(dir+'svg/'+variant+'.svg','utf8');assert.ok(doc.includes(mark));assert.doesNotMatch(doc,/<text[\s>]/);
  }
});
