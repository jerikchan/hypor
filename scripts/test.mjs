import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
const json=p=>JSON.parse(read('dist/'+p))
const index=json('resources/index.json')
test('two self-contained skill entrypoints',()=>{
  assert.equal(index.skills.length,2)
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
