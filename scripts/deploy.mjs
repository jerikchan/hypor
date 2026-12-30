import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {extname} from 'node:path'
const types={'.py':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8','.ico':'image/x-icon','.svg':'image/svg+xml','.png':'image/png'}
const manifest={},blobs={}
for(const f of readdirSync('dist',{recursive:true,withFileTypes:true})){
  if(!f.isFile())continue
  const file=f.parentPath+'/'+f.name, ext=extname(file)
  const bytes=readFileSync(file), type=types[ext]
  if(!type)throw Error(file)
  const hash=createHash('sha256').update(type+'\0').update(bytes).digest('hex').slice(0,32)
  manifest[file.slice(4).replaceAll('\\','/')]={hash,size:bytes.length}
  blobs[hash]={type,data:bytes.toString('base64')}
}
const config={_headers:readFileSync('_headers','utf8'),not_found_handling:'none',html_handling:'auto-trailing-slash'}
if(process.argv.includes('--manifest')){
  console.log(JSON.stringify({manifest,config}))
  process.exit(0)
}
const {CLOUDFLARE_API_TOKEN:token,CLOUDFLARE_ACCOUNT_ID:account}=process.env
if(!account||!token)throw Error('Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN')
const path='/scripts/hypor-labs'
async function call(url,body,method='POST',bearer=token){
  const headers={Authorization:'Bearer '+bearer}
  if(!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
  const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers'+url,{method,headers,body})
  const payload=await res.json()
  if(!res.ok||!payload.success)throw Error(JSON.stringify(payload.errors))
  return payload.result
}
const session=await call(path+'/assets-upload-session',{manifest})
let jwt=session.buckets.length?null:session.jwt
for(const bucket of session.buckets){
  const data=new FormData()
  for(const hash of bucket){
    const {type,data:bytes}=blobs[hash]
    data.append(hash,new Blob([bytes],{type}),hash)
  }
  const result=await call('/assets/upload?base64=true',data,'POST',session.jwt)
  jwt=result?.jwt||jwt
}
if(!jwt)throw Error('Incomplete upload')
const upload=new FormData()
upload.append('metadata',new Blob([JSON.stringify({compatibility_date:'2026-01-01',assets:{jwt,config}})],{type:'application/json'}))
const result=await call(path,upload,'PUT')
console.log('Deployed',result.id,result.modified_on)
