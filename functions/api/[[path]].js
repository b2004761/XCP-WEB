import {api} from '../../lib/releases.js'
async function equal(a,b){
 if(!a||!b)return false
 const hash=x=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))
 const [x,y]=await Promise.all([hash(a),hash(b)])
 let diff=0
 const u=new Uint8Array(x),v=new Uint8Array(y)
 for(let i=0;i<32;i++)diff|=u[i]^v[i]
 return diff===0
}
export async function onRequest({request,env}){
 const admin=await equal(request.headers.get('X-Admin-Key'),env.ADMIN_KEY)
 const response=await api(request,env.BUCKET,'apk/',admin)
 response.headers.set('x-access',env.PUBLIC_DOWNLOADS==='true'?'public':'private')
 return response
}
