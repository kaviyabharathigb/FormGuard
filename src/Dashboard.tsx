import {ReviewFile} from './ReviewFile'
import {useState,useEffect,useRef} from 'react'
import {ready,bundle,progress} from './bundle'
import { Download, CheckCircle2, AlertCircle, Clock3 } from 'lucide-react'
import { summary, report, note, type Group } from './readiness'

export function Dashboard({manage,application,groups,open}:{manage:()=>void,application?:string,groups:Group[],open:(pdf:boolean)=>void}) {
  const {count,next}=progress(groups)
  function visit(group:Group,review=false){
    if(review && group.blob && group.review){
      const target=document.getElementById('review-'+groups.indexOf(group))
      target?.focus()
      return
    }
    if(group.title.includes('#')) manage()
    else open(group.title==='PDF')
  }
  const {passed,failed,pending}=summary(groups.flatMap(group=>group.rows))
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const active=useRef(true)
  useEffect(()=>{active.current=true;return ()=>{active.current=false}},[])
  async function saveZip(){
    setBusy(true);setError('')
    try{
      const zip=await bundle(groups,application)
      if(!active.current) return
      const link=document.createElement('a')
      link.href=URL.createObjectURL(zip)
      link.download='FormGuard-package.zip'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    }catch{setError('Could not create the ZIP. Check the files and retry.')}
    finally{setBusy(false)}
  }
  function download() {
    const url=URL.createObjectURL(new Blob([report(groups,new Date(),application)],{type:'text/plain;charset=utf-8'}))
    const link=document.createElement('a')
    link.href=url
    link.download='FormGuard-readiness.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  return <section className="dashboard">
    <div className="eyebrow">REVIEW & DOWNLOAD</div>
    <h1>Document readiness</h1>
    <p>Preview each copy, adjust it if needed and confirm your review. Save files individually or download the completed ZIP.</p>
    <p>{note}</p>
    <div className="totals" role="status">
      <strong>{passed} passed</strong><strong>{failed} failed</strong><strong>{pending} pending</strong>
    </div>
    <div>
      <strong>{count} of {groups.length} {groups.length===1?'file':'files'} ready</strong>
      {next ? <>
        <p>{next.rows.some(row=>row.status==='Fail')?'Resolve failed checks first.':'Finish the remaining checks to download your ZIP.'}</p>
        <button className="text" onClick={()=>visit(next,true)}>Continue with {next.title}</button>
      </> : !groups.length && <button className="text" onClick={manage}>Choose files</button>}
    </div>
    <div className="cards">{groups.map((group,index)=><article key={group.title} id={'review-'+index} tabIndex={-1} aria-label={group.title}>
      <h2>{group.title}</h2><p>{group.source}</p>
      <ReviewFile group={group} index={index}/>
      <ul>{group.rows.map(row=>{
        const Icon=row.status==='Pass'?CheckCircle2:row.status==='Fail'?AlertCircle:Clock3
        return <li key={row.label}><div><b>{row.label}</b>
          <span className={'state '+row.status}><Icon aria-hidden/>{row.status}</span></div>
          <p>{row.detail}</p></li>
      })}</ul>
      <button className="text" onClick={()=>visit(group)}>Open {group.title}</button>
    </article>)}</div>
    <button className="action" disabled={!ready(groups)||busy} onClick={saveZip}>Download package (.zip)</button>
    <p>{!groups.length?'Choose files in Package.':ready(groups)?'Includes reviewed files and the report. This unencrypted ZIP may retain document metadata. Keep it private.':'Complete all selected checks to enable ZIP download.'}</p>
    {error && <p role="alert">{error}</p>}
    <button className="text" disabled={!groups.length} onClick={download}><Download/>Download report (.txt)</button>
    <p>The report includes measurements, suggestions and any application label. It excludes source filenames, documents and scanned text.</p>
  </section>
}
