import qrcode from './qrcode.mjs'
export function makeQR(origin,id){
 const url=new URL('/api/builds/'+encodeURIComponent(id),origin).href
 const qr=qrcode(0,'M')
 qr.addData(url,'Byte')
 qr.make()
 const side=qr.getModuleCount()+8
 const cells=[]
 for(let y=4;y<side-4;y++)for(let x=4;x<side-4;x++)
  if(qr.isDark(y-4,x-4))cells.push([x,y])
 return {url,side,cells}
}
