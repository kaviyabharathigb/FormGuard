import {inspect} from './image.ts'
import {MAX_BYTES,type Rules} from './rules.ts'

export type Role='Photo'|'Signature'|'PDF'|''
export type Candidate={file:File,role:Role,detail:string}

export function suggest(width:number,height:number,photo:Rules,signature:Rules):Role {
  const ratio=width/height
  const distance=(r:Rules)=>Math.abs(Math.log(ratio*r.height/r.width))
  const p=distance(photo),s=distance(signature)
  if(Math.abs(p-s)<0.25) return ''
  if(p<s && (p<0.15 || ratio<=0.9)) return 'Photo'
  if(s<p && (s<0.15 || ratio>=2)) return 'Signature'
  return ''
}

export async function detect(file:File,photo:Rules,signature:Rules):Promise<Candidate>{
  if(!file.size || file.size>MAX_BYTES) throw Error('Choose non-empty files up to 10 MB each.')
  if(await file.slice(0,5).text()==='%PDF-') return {file,role:'PDF',detail:'PDF header'}
  const {width,height}=await inspect(file)
  return {file,role:suggest(width,height,photo,signature),detail:width+' × '+height+' px'}
}
