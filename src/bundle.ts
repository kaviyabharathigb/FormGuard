import { zipSync, strToU8 } from 'fflate'
import { report,type Group } from './readiness.ts'
import { validDimensions } from './rules.ts'

type Size={width:number,height:number}
export function fitSignature(input:Size,target:Size) {
  if(![input,target].every(s=>validDimensions(s.width,s.height))) throw Error('Invalid dimensions')
  const scale=Math.min(target.width/input.width,target.height/input.height)
  const width=input.width*scale, height=input.height*scale
  return {width,height,x:(target.width-width)/2,y:(target.height-height)/2}
}

export function ready(groups:Group[]) {
  return groups.length>0 && groups.every(g=>g.blob?.size && ['image/jpeg','application/pdf'].includes(g.blob.type)
    && g.rows.length>0 && g.rows.every(r=>r.status==='Pass'))
}

export function progress(groups:Group[]) {
  const unfinished=groups.filter(group=>!ready([group]))
  const next=unfinished.find(group=>group.rows.some(row=>row.status==='Fail')) ?? unfinished[0]
  return {count:groups.length-unfinished.length,next}
}

export async function bundle(groups:Group[],application?:string) {
  if(!ready(groups)) throw Error('Finish every check before downloading.')
  const files:Record<string,Uint8Array>={}
  const manifest:string[]=[]
  for(const [i,g] of groups.entries()) {
    const blob=g.blob!
    const type=blob.type==='application/pdf'?'document.pdf':g.title.startsWith('Signature')?'signature.jpg':'photo.jpg'
    const name=String(i+1).padStart(2,'0')+'-'+type
    files[name]=new Uint8Array(await blob.arrayBuffer())
    manifest.push(name+' — '+g.title)
  }
  files['readiness.txt']=strToU8(report(groups,new Date(),application)+'\n\n'+manifest.join('\n'))
  return new Blob([new Uint8Array(zipSync(files,{level:0}))],{type:'application/zip'})
}
