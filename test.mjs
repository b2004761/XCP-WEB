import test from 'node:test'
import assert from 'node:assert/strict'
import {onRequest as gate} from './functions/_middleware.js'
import {onRequest as handler} from './functions/api/[[path]].js'
test('Private access, public downloads, admin-only writes and byte integrity',async()=>{
 const map=new Map()
 const BUCKET={async put(key,data,opt){map.set(key,{...opt,key,uploaded:new Date(),bytes:await new Response(data).arrayBuffer()})},async list(){return {objects:[...map.values()].map(a=>({...a,size:a.bytes.byteLength}))}},async get(key,opt){const a=map.get(key);if(!a)return null;return {...a,size:a.bytes.byteLength,body:a.bytes,arrayBuffer:async()=>a.bytes.slice(0,opt.range.length)}},async delete(key){map.delete(key)}}
 const env={BUCKET,ADMIN_KEY:'example-only'}
 const call=(method='GET',id='',key='',body,login='')=>{
 const headers={'x-admin-key':key,'x-xcamera':'1','x-meta':encodeURIComponent(JSON.stringify({version:'1.2',channel:'Beta',notes:'Thử'})),authorization:login}
 if(body)headers['content-length']=String(body.length)
 const request=new Request('https://test.invalid/api/builds'+id,{method,headers,body})
 return gate({request,env,next:()=>handler({request,env})})
 }
 assert.equal((await call()).status,503)
 env.VIEW_PASSWORD='demo'
 assert.equal((await call()).status,401)
 assert.equal((await call('GET','','',undefined,'Basic '+btoa('test:demo'))).status,200)
 env.PUBLIC_DOWNLOADS='true'
 const data=new Uint8Array(128);data.set([80,75,3,4])
 assert.equal((await call('POST','','wrong',data)).status,403)
 assert.equal((await call('POST','',env.ADMIN_KEY,new Uint8Array(128))).status,400)
 const upload=await call('POST','',env.ADMIN_KEY,data);assert.equal(upload.status,201);const saved=await upload.json()
 const list=await (await call()).json()
 assert.equal(list.length,1);assert.equal(saved.id,list[0].id)
 const path='/'+list[0].id
 assert.deepEqual(new Uint8Array(await (await call('GET',path)).arrayBuffer()),data)
 assert.equal((await call('DELETE',path)).status,403)
 assert.equal((await call('DELETE',path,env.ADMIN_KEY)).status,200)
 assert.equal((await call('GET',path)).status,404)
})
import {makeQR} from './src/build-qr.mjs'
test('QR targets exact build without page parameters or credentials',()=>{
 const id=crypto.randomUUID(),origin='https://test.pages.dev'
 const a=makeQR(origin+'/a?secret=123',id)
 assert.equal(a.url,origin+'/api/builds/'+id)
 assert.ok(a.cells.every(([x,y])=>Math.min(x,y)>=4 && Math.max(x,y)<a.side-4))
 assert.notDeepEqual(a.cells,makeQR(origin,crypto.randomUUID()).cells)
})
