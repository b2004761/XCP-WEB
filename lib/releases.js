const json=(data,status=200)=>Response.json(data,{status,headers:{"cache-control":"private,no-store"}})
const fail=(error,status=400)=>json({error},status)
export async function api(r,b,prefix,admin){
 const url=new URL(r.url),path=url.pathname,m=r.method
 if(!b)return fail("Chưa kết nối R2. Hãy tạo binding BUCKET và triển khai lại.",503)
 if(m==="GET"&&path==="/api/builds"){
 let cursor,items=[]
 do{
 const res=await b.list({prefix,include:["customMetadata"],cursor})
 for(const o of res.objects)items.push({...o.customMetadata,id:o.key.slice(prefix.length),size:o.size,date:o.uploaded})
 cursor=res.truncated?res.cursor:null
 }while(cursor)
 return json(items.sort((a,b)=>new Date(b.date)-new Date(a.date)))
 }
 const id=path.match(/^\/api\/builds\/([a-f0-9-]{36})$/)?.[1]
 if(id&&m==="GET"){
 const o=await b.get(prefix+id)
 if(!o)return fail("Không tìm thấy bản này.",404)
 return new Response(o.body,{headers:{"content-type":"application/vnd.android.package-archive","content-disposition":'attachment; filename="XCameraPro-'+o.customMetadata.version+'-'+id.slice(0,8)+'.apk"',"content-length":String(o.size),"x-content-type-options":"nosniff","cache-control":"private, no-store"}})
 }
 if(!admin)return fail("Cần mã quản trị hợp lệ.",403)
 if(r.headers.get("x-xcamera")!=="1"||r.headers.get("sec-fetch-site")==="cross-site")return fail("Yêu cầu không hợp lệ.",403)
 if(id&&m==="DELETE"){await b.delete(prefix+id);return json({ok:true})}
 if(path!=="/api/builds"||m!=="POST")return fail("Không có đường dẫn này.",404)
 const n=Number(r.headers.get("content-length"))
 if(!r.body||n<22||!Number.isInteger(n)||n>90*1024*1024)return fail("Dung lượng APK phải từ 22 byte đến 90 MB.")
 let meta
 try{meta=JSON.parse(decodeURIComponent(r.headers.get("x-meta")))}catch{return fail("Kiểm tra thông tin bản thử.")}
 const {version,notes,channel}=meta||{}
 if(typeof version!=="string"||!/^([a-z0-9][a-z0-9._+-]{0,39})$/i.test(version)||typeof notes!=="string"||notes.length>400||!["Alpha","Beta","RC","Debug"].includes(channel))return fail("Phiên bản hoặc ghi chú không hợp lệ.")
 const key=prefix+crypto.randomUUID()
 await b.put(key,r.body,{customMetadata:{version,notes,channel}})
 const head=await b.get(key,{range:{offset:0,length:4}})
 const bytes=new Uint8Array(await head.arrayBuffer())
 if(bytes.join()!=="80,75,3,4"){await b.delete(key);return fail("Sai định dạng APK.")}
 return json({ok:true,id:key.slice(prefix.length)},201)
}
