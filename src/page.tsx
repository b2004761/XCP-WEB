"use client"
import {makeQR} from './build-qr.mjs'
import {QrCode} from 'lucide-react'
import React,{useEffect,useState,useRef} from 'react'
import {CloudUpload,LockKeyhole,Search,Download,Copy,Trash2,Box,X,RefreshCw,ChevronDown,Plus,FolderOpen,FileArchive,Check,Smartphone} from 'lucide-react'
type Build={id:string,version:string,notes:string,channel:string,size:number,date:string}
const channels=['Beta','Alpha','RC','Debug'],base='/api/builds',mb=(s:number)=>(s/1048576).toFixed(1)+' MB'
export default function Home(){
const [rows,set]=useState<Build[]>([]),[loading,load]=useState(true),[error,err]=useState(''),[q,query]=useState(''),[filter,choose]=useState(''),[file,pick]=useState<File>(),[progress,setP]=useState(-1),[msg,say]=useState(''),[drag,hover]=useState(false),[formError,warn]=useState(''),[version,v]=useState(''),[token,key]=useState(''),[pages,mode]=useState(false),[pub,open]=useState(false)
const qrDialog=useRef<HTMLDialogElement>(null)
const [qr,setQR]=useState<{build:Build,url:string,png:string}|null>(null)
function displayQR(build:Build){
 const {side,cells,url}=makeQR(location.origin,build.id)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=side*12
 const ctx=canvas.getContext('2d')!
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle='black'
 for(const [x,y] of cells)ctx.fillRect(x*12,y*12,12,12)
 setQR({build,url,png:canvas.toDataURL('image/png')})
 qrDialog.current?.showModal()
}
const dlg=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),timer=useRef<any>(0)
function toast(t:string){say(t);clearTimeout(timer.current);timer.current=setTimeout(()=>say(''),3500)}
async function refresh(){load(true);err('');try{const r=await fetch(base,{cache:'no-store'});const a=await r.json();if(!r.ok)throw Error(a.error);set(a);open(r.headers.get('x-access')==='public')}catch(e:any){err(e.message?.startsWith('Chưa')?e.message:'Không đọc được kho. Hãy kiểm tra kết nối và đăng nhập lại.')}finally{load(false)}}
useEffect(()=>{mode(!!document.querySelector('meta[name=pages]'));refresh()},[])
function show(f?:File){warn('');pick(f);v(f?.name.match(/\d+(?:\.\d+)+/)?.[0]||'');dlg.current?.showModal()}
function headers(t:string){return {'x-xcamera':'1',...(t?{'X-Admin-Key':t}:{})}}
async function send(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();warn('')
if(!file||!file.name.toLowerCase().endsWith('.apk')||file.size>90*1048576)return warn('Chọn tệp .apk tối đa 90 MB.')
const fd=new FormData(e.currentTarget),meta={version:version.trim(),channel:fd.get('channel'),notes:fd.get('notes')}
let savedId=""
setP(0)
try{
const bytes=await file.slice(0,4).arrayBuffer(),tail=await file.slice(-4194304).arrayBuffer()
if(new DataView(bytes).getUint32(0)!==0x504b0304||!new TextDecoder('latin1').decode(tail).includes('AndroidManifest.xml'))throw Error('Không tìm thấy AndroidManifest.xml trong APK.')
await new Promise<void>((resolve,reject)=>{const x=new XMLHttpRequest();x.open('POST',base);Object.entries(headers(token)).forEach(([a,b])=>x.setRequestHeader(a,b));x.setRequestHeader('x-meta',encodeURIComponent(JSON.stringify(meta)));x.upload.onprogress=e=>setP(Math.floor(100*e.loaded/file.size));x.onload=()=>{if(x.status===201){savedId=JSON.parse(x.responseText).id;resolve()}else{let s='Không tải lên được. Kiểm tra kết nối và dung lượng.';try{s=JSON.parse(x.responseText).error}catch{}reject(Error(s))}};x.onerror=()=>reject(Error('Mất kết nối, hãy thử lại.'));x.send(file)})
dlg.current?.close();query('');choose('');toast('Đã đăng bản '+version);displayQR({id:savedId,version:version.trim(),channel:String(meta.channel),size:file.size,date:new Date().toISOString(),notes:String(meta.notes)});await refresh()
}catch(e:any){warn(e.message)}finally{setP(-1)}
}
async function remove(a:Build){if(!confirm('Xóa v'+a.version+' khỏi kho? Không thể hoàn tác.'))return
const t=pages?(token||prompt('Mã quản trị')||''):''
try{const r=await fetch(base+'/'+a.id,{method:'DELETE',headers:headers(t)});if(!r.ok)throw Error();toast('Đã xóa bản thử');refresh()}catch{toast('Chưa xóa được. Kiểm tra quyền quản trị.')}}
const visible=rows.filter(a=>(!filter||a.channel===filter)&&[a.version,'v'+a.version,a.channel,a.notes].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
return <><header><nav><img width="38" height="38" src="/favicon.svg" alt=""/>XCamera Pro<span className="status">{pub?<Smartphone/>:<LockKeyhole/>}{pub?'Tải công khai':'Kho riêng tư'}</span></nav></header>
<main><div className={'hero '+(drag?'drag':'')} onDragOver={e=>{e.preventDefault();hover(true)}} onDragLeave={()=>hover(false)} onDrop={e=>{e.preventDefault();hover(false);show(e.dataTransfer.files[0])}}>
<div className="art" aria-hidden="true"><img src="/lens.svg" alt=""/></div>
<div className="intro"><small>XCAMERA PRO　 /　 ANDROID</small><h1>Kho bản thử nghiệm</h1><p>{drag?'Thả tệp APK tại đây':'Kéo thả tệp APK vào đây hoặc chọn từ thiết bị.'}</p><button className="black" onClick={()=>show()}><CloudUpload/>Tải APK lên</button><span className="limit">Tối đa 90 MB</span></div></div>
<section><div className="tools"><h2>Các phiên bản <em>{rows.length}</em></h2><label className="search"><Search/><input placeholder="Tìm phiên bản…" value={q} onChange={e=>query(e.target.value)}/></label><label className="select"><select aria-label="Kênh" value={filter} onChange={e=>choose(e.target.value)}><option value="">Tất cả kênh</option>{channels.map(c=><option key={c}>{c}</option>)}</select><ChevronDown/></label><button aria-label="Làm mới" title="Làm mới" onClick={refresh}><RefreshCw/></button></div>
<div className="panel">{error||!visible.length?<div className="empty"><div className="icon"><FolderOpen/></div><b>{error?'Không thể mở kho':loading?'Đang tải…':rows.length?'Không có kết quả':'Chưa có phiên bản nào'}</b><p>{error||(loading?'':rows.length?'Thử tên phiên bản hoặc kênh khác.':'Bản thử nghiệm đầu tiên sẽ xuất hiện ở đây.')}</p>{error?<button onClick={refresh}>Thử lại</button>:!loading&&!rows.length?<button onClick={()=>show()}><Plus/>Thêm bản đầu tiên</button>:rows.length>0?<button onClick={()=>{query('');choose('')}}>Bỏ lọc</button>:null}</div>:visible.map(a=><article key={a.id}><div className="icon"><Box/></div><div className="info"><strong>v{a.version}</strong> <i>{a.channel}</i> {a.id===rows[0]?.id&&<i className="new">Mới nhất</i>}<p>{new Date(a.date).toLocaleString('vi-VN')} · {mb(a.size)}</p>{a.notes&&<div className="note">{a.notes}</div>}</div><div className="actions"><a href={base+'/'+a.id} download><Download/>Tải APK</a><button className="qrbutton" title="Quét để tải APK" aria-label={'Mã QR cho '+a.version} onClick={()=>displayQR(a)}><QrCode/>QR</button><button aria-label="Sao chép liên kết" title="Sao chép liên kết" onClick={async()=>{const url=location.origin+base+'/'+a.id;try{await navigator.clipboard.writeText(url);toast('Đã sao chép liên kết')}catch{prompt('Liên kết tải',url)}}}><Copy/></button><button aria-label="Xóa" title="Xóa" onClick={()=>remove(a)}><Trash2/></button></div></article>)}</div></section>
<footer><Smartphone/>{pub?'Ai có liên kết cũng có thể tải APK.':'Dùng tài khoản kho trên điện thoại để tải APK.'}</footer></main>
<dialog ref={qrDialog} className="qrmodal" aria-label="Quét mã tải APK" onClose={()=>setQR(null)}>
<div className="tools"><h2>Quét để tải APK</h2><button aria-label="Đóng mã QR" onClick={()=>qrDialog.current?.close()}><X/></button></div>
{qr&&<><b>XCamera Pro · v{qr.build.version}</b><p>{qr.build.channel} · {mb(qr.build.size)}</p>
<img className="code" src={qr.png} alt={'QR tải bản '+qr.build.version}/>
<p>{pub?'Dùng camera điện thoại quét mã để tải bản này.':pages?'Quét bằng camera. Nếu được hỏi, nhập tài khoản test và mật khẩu xem kho.':'Quét bằng camera và mở bằng trình duyệt đã đăng nhập cùng tài khoản.'}</p>
<div className="qrtools"><a href={qr.png} download={'XCamera-'+qr.build.version+'-'+qr.build.id.slice(0,8)+'.png'}><Download/>Lưu QR</a>
<button onClick={async()=>{try{await navigator.clipboard.writeText(qr.url);toast('Đã sao chép liên kết');qrDialog.current?.close()}catch{prompt('Liên kết tải APK',qr.url)}}}><Copy/>Sao chép link</button></div></>}
</dialog>
<dialog ref={dlg} onCancel={e=>{if(progress>=0)e.preventDefault()}} onClose={()=>{dlg.current?.querySelector('form')?.reset();pick(undefined);key('')}}><form onSubmit={send}><div className="tools"><h2>Thêm bản thử nghiệm</h2><button type="button" aria-label="Đóng" disabled={progress>=0} onClick={()=>dlg.current?.close()}><X/></button></div>
<input type="file" ref={input} hidden accept=".apk" onChange={e=>show(e.target.files?.[0])}/><button type="button" className="file" onClick={()=>input.current?.click()} disabled={progress>=0}><FileArchive/>{file?file.name+' · '+mb(file.size):'Chọn tệp APK'}</button>
<label>Phiên bản<input required value={version} onChange={e=>v(e.target.value)} maxLength={40} pattern="[a-zA-Z0-9][a-zA-Z0-9._+\-]{0,39}" placeholder="Ví dụ 0.4.1"/></label>
<label>Kênh thử nghiệm<div className="select"><select name="channel">{channels.map(c=><option key={c}>{c}</option>)}</select><ChevronDown/></div></label>
<label>Ghi chú thay đổi<textarea name="notes" maxLength={400} placeholder="Tính năng mới, lỗi đã sửa…"/></label>
{pages&&<label>Mã quản trị<input type="password" required value={token} onChange={e=>key(e.target.value)}/></label>}
{formError&&<p role="alert">{formError}</p>}<button className="black" disabled={progress>=0}>{progress>=0?'Đang tải '+progress+'%':<><CloudUpload/>Đăng bản thử nghiệm</>}</button></form></dialog>
{msg&&<div className="toast" role="status"><Check/>{msg}</div>}</>}
