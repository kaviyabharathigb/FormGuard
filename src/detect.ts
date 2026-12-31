import {inspect} from './image.ts'
import {MAX_BYTES,type Rules} from './rules.ts'

export type Role='Photo'|'Signature'|'PDF'|''
export type Candidate={file:File,role:Role,detail:string,preview?:string,reason:string}
export type Slot={id:number,kind:Exclude<Role,''>,title:string,rules?:Rules,kb?:number}

// A main slot has id 0. Positive ids refer to empty cards, negative ids to new ones.
export function assign(roles:Role[],available:Slot[]):(Slot|undefined)[]{
  const pool=[...available]
  return roles.map((role,index)=>{
    if(!role) return undefined
    const match=pool.findIndex(slot=>slot.kind===role)
    return match>=0?pool.splice(match,1)[0]:{id:-index-1,kind:role,title:'New '+role.toLowerCase()}
  })
}

export function suggest(width:number,height:number,photo:Rules,signature:Rules):Role {
  const ratio=width/height
  const distance=(r:Rules)=>Math.abs(Math.log(ratio*r.height/r.width))
  const p=distance(photo),s=distance(signature)
  if(Math.abs(p-s)<0.25) return ''
  if(p<s && (p<0.15 || ratio<=0.9)) return 'Photo'
  if(s<p && (s<0.15 || ratio>=2)) return 'Signature'
  return ''
}

// Inspect a small white-backed preview. Count dark strokes and coloured areas.
export function classify(shape:Role,pixels:Uint8ClampedArray):Pick<Candidate,'role'|'reason'>{
  let paper=0,ink=0,colour=0
  const count=pixels.length/4
  for(let i=0;i<pixels.length;i+=4){
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
    const low=Math.min(r,g,b),high=Math.max(r,g,b)
    if(low>230) paper++
    if((r+g+b)/3<160) ink++
    if(high-low>35) colour++
  }
  if(paper===count || ink===count && !colour) return {role:'',reason:'Little visible detail'}
  if(paper/count>0.78 && ink/count>0.003 && ink/count<0.18 && colour/count<0.14)
    return {role:shape==='Photo'?'':'Signature',reason:'Dark marks on a light background'}
  if(colour/count>0.28)
    return {role:shape==='Signature'?'':'Photo',reason:'Large areas of colour'}
  return {role:shape,reason:shape?'Matches the target proportions':'Unclear proportions'}
}

export async function detect(file:File,photo:Rules,signature:Rules):Promise<Candidate>{
  if(!file.size || file.size>MAX_BYTES) throw Error('Choose a non-empty file up to 10 MB.')
  if(await file.slice(0,5).text()==='%PDF-'){
    if(!/^%PDF-\d\.\d/.test(await file.slice(0,8).text()) ||
       !/startxref\s+\d+\s+%%EOF\s*$/.test(await file.slice(-1024).text()))
      throw Error('Incomplete PDF. Export a fresh copy.')
    return {file,role:'PDF',detail:'PDF',reason:'PDF header and end marker'}
  }
  const {blob,width,height}=await inspect(file)
  const scale=Math.min(1,160/Math.max(width,height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(width*scale))
  canvas.height=Math.max(1,Math.round(height*scale))
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='white'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  const bitmap=await createImageBitmap(blob)
  try{ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)}finally{bitmap.close()}
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
  return {file,detail:width+' × '+height+' px',preview:canvas.toDataURL(),
    ...classify(suggest(width,height,photo,signature),pixels)}
}
