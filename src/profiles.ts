import { validRules } from './rules.ts'

export type Profile={name:string,photo:boolean,pdf:boolean,width:number,height:number,bytes:number,pdfKB:number}
export const storageKey='formguard.profiles.v1'
export function validProfile(p:Profile) {
  return !!p && typeof p.name==='string' && p.name.trim().length>0 && p.name.length<=60 &&
    !/[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069]/.test(p.name) && typeof p.photo==='boolean' &&
    typeof p.pdf==='boolean' && (p.photo || p.pdf) && validRules(p) &&
    Number.isInteger(p.pdfKB) && p.pdfKB>0 && p.pdfKB<=10000
}

export function readProfiles(raw:string|null):Profile[] {
  const list=JSON.parse(raw ?? '[]')
  if(!Array.isArray(list) || !list.every(validProfile)) throw Error('Invalid saved profiles')
  const names=new Set(list.map((p:Profile)=>p.name.trim().toLowerCase()))
  if(names.size!==list.length) throw Error('Duplicate saved profile names')
  return list.map(({name,photo,pdf,width,height,bytes,pdfKB}:Profile)=>({name:name.trim(),photo,pdf,width,height,bytes,pdfKB}))
}

export function saveProfile(list:Profile[], draft:Profile, index:number) {
  const {name,photo,pdf,width,height,bytes,pdfKB}=draft
  const p={name:name.trim(),photo,pdf,width,height,bytes,pdfKB}
  if(!p.photo) Object.assign(p,{width:300,height:400,bytes:80000})
  if(!p.pdf) p.pdfKB=500
  if(!validProfile(p)) throw Error('Check the name, document selection and limits. Photos must be within 12 MP.')
  if(list.some((item,i)=>i!==index && item.name.toLowerCase()===p.name.toLowerCase()))
    throw Error('Choose a different name or select the saved profile to edit it.')
  return index<0?[...list,p]:list.map((old,i)=>i===index?p:old)
}
