import type {Frame} from './framing.ts'
import { validate, sameShape, type Photo, type Rules } from './rules.ts'

export type Review={
  name:string,checked:boolean,check:(checked:boolean)=>void,problem?:string,
  pdf?:{pages?:number,kb:number,save?:(kb:number)=>void},
  signature?:{rules:Rules,save:(rules:Rules)=>void},
  photo?:{original:Photo,rules:Rules,frame?:Frame,save:(copy:Photo,frame:Frame)=>void}
}
export type PdfState = {review?:Review,selected?:boolean,blob?:Blob,limit:number, size?:number, pages?:number, failed?:boolean, busy?:boolean, reviewed?:boolean}
type Status = 'Pass' | 'Fail' | 'Pending'
type Check = {label:string,status:Status,detail:string}
function check(label:string,ok:boolean|undefined,detail:string):Check {
  return {label,status:ok===undefined?'Pending':ok?'Pass':'Fail',detail}
}

export function photoChecks(photo:Photo|undefined,rules:Rules,clear:boolean,failed:boolean) {
  const tests=photo && validate(photo,rules)
  const shape=photo && sameShape(photo,rules)
  const target=rules.width+' × '+rules.height+' px'
  return [
    check('Photo processing',failed?false:photo?true:undefined,failed?'Check the photo error and retry with a suitable source or limit.':photo?'Image decoded.':'Choose a JPEG or PNG.'),
    check('JPEG format',tests?.format,photo?(tests?.format?'JPEG':'PNG · Prepare a JPEG copy.'):'JPEG required.'),
    check('Dimensions',tests?.dimensions,photo?photo.width+' × '+photo.height+' px · target '+target+
      (tests?.dimensions?'':shape?' · Prepare a resized copy.':' · Crop or pad to match the required proportions.'):'Target '+target),
    check('Photo size',tests?.size,(photo?photo.blob.size+' bytes · ':'')+'Maximum '+rules.bytes+' bytes.'+
      (tests?.size===false?' Prepare a smaller copy.':'')),
    check('Clarity',clear && photo?true:undefined,clear && photo?'Reviewed by you.':'Review the final photo and confirm clarity.')
  ]
}

export function pdfChecks(pdf:PdfState) {
  const checked=!!pdf.pages && !!pdf.size
  return [
    check('PDF preparation',pdf.failed?false:checked?true:undefined,
      pdf.failed?'Review the PDF error. Try an unlocked, smaller export.':checked?pdf.pages+' page(s) verified.':pdf.busy?'Checking PDF…':'Choose a PDF for automatic checking.'),
    check('PDF size',checked?pdf.size!<=pdf.limit:undefined,
      (checked?pdf.size+' bytes · ':'')+'Maximum '+pdf.limit+' bytes.'+(checked && pdf.size!>pdf.limit?' Reduce file size.':'')),
    check('Page review',checked && pdf.reviewed?true:undefined,checked && pdf.reviewed?'Reviewed by you.':'Review every PDF page before confirming.')
  ]
}

export function summary(rows:Check[]) {
  const passed=rows.filter(row=>row.status==='Pass').length
  const failed=rows.filter(row=>row.status==='Fail').length
  return {passed,failed,pending:rows.length-passed-failed}
}

export type Group={review?:Review,blob?:Blob,title:string,source:string,rows:Check[]}
export const note='Only the listed checks are covered. Verify your portal requirements before submitting.'
export function report(groups:Group[],date:Date,application?:string) {
  const {passed,failed,pending}=summary(groups.flatMap(g=>g.rows))
  return ['FormGuard | Document readiness',date.toISOString(),...(application?['Application · '+application]:[]),
    passed+' passed · '+failed+' failed · '+pending+' pending',
    ...groups.flatMap(g=>['',g.title+' — '+g.source,...g.rows.map(r=>'['+r.status+'] '+r.label+' — '+r.detail)]),
    '',note].join('\n')
}
