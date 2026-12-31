export async function onRequest({request,env,next}){
 if(env.PUBLIC_DOWNLOADS==='true')return next()
 if(!env.VIEW_PASSWORD)return new Response('Kho đang khóa. Hãy đặt VIEW_PASSWORD trong Cloudflare Pages rồi triển khai lại.',{status:503})
 const expected='Basic '+btoa('test:'+Array.from(new TextEncoder().encode(env.VIEW_PASSWORD),c=>String.fromCharCode(c)).join(''))
 const hash=x=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))
 const [a,b]=await Promise.all([hash(expected),hash(request.headers.get('Authorization')||'')])
 let diff=0
 const u=new Uint8Array(a),v=new Uint8Array(b)
 for(let i=0;i<32;i++)diff|=u[i]^v[i]
 return diff?new Response('Kho riêng tư',{status:401,headers:{'WWW-Authenticate':'Basic realm="XCamera", charset="UTF-8"','Cache-Control':'no-store'}}):next()
}
