import {PdfPreviewButton} from './PdfViewer'
import type { PdfState } from './readiness'
import { useLayoutEffect,useEffect, useRef, useState } from 'react'
import { FileText, Download } from 'lucide-react'

export function PdfPanel({initialFile,initialKB,embedded=false,locked,confirmed,update}:{initialFile?:File,initialKB?:string,embedded?:boolean,locked:boolean,confirmed:string,update:(state:PdfState)=>void}) {
  const [limit,setLimit] = useState(initialKB || confirmed || '500')
  const [file,setFile] = useState<File|undefined>(initialFile)
  const [result,setResult] = useState<{blob:Blob,url:string,size:number,pages:number}>()
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [reviewed,setReviewed] = useState(false)
  useLayoutEffect(()=>{
    update({review:file?{
      name:file.name,checked:reviewed,check:setReviewed,problem:error,
      pdf:{pages:result?.pages,kb:Number(limit),save:locked?undefined:kb=>{
        if(String(kb)!==limit){clear();setLimit(String(kb))}
      }}
    }:undefined,selected:!!file,blob:result?.blob,limit:Number(limit)*1000,size:result?.size,pages:result?.pages,failed:!!error,busy,reviewed})
  },[file,limit,result,error,busy,reviewed,update,locked])
  const worker = useRef<Worker | null>(null)
  const timeout = useRef<number | undefined>(undefined)
  useEffect(()=>()=>{window.clearTimeout(timeout.current);worker.current?.terminate();worker.current=null},[])
  useEffect(()=>()=>{if(result) URL.revokeObjectURL(result.url)},[result])

  function clear() {
    setReviewed(false)
    window.clearTimeout(timeout.current)
    worker.current?.terminate()
    worker.current=null
    setBusy(false)
    setResult(undefined)
    setError('')
  }
  const valid=Number.isInteger(+limit) && +limit>=1 && +limit<=10000
  useEffect(()=>{
    if(!file || !valid) return
    const timer=window.setTimeout(run,300)
    return ()=>window.clearTimeout(timer)
  },[file,limit])

  function run() {
    clear()
    if (!file || !valid) return
    const job = new Worker(new URL('./pdf.worker.ts',import.meta.url),{type:'module'})
    worker.current = job
    setBusy(true)
    timeout.current = window.setTimeout(()=>finish('Processing timed out. Try a simpler PDF.'),20000)
    function finish(message:string,blob?:Blob,pages?:number) {
      if (worker.current!==job) return
      clear()
      worker.current=null
      if (blob && pages) setResult({blob,url:URL.createObjectURL(blob),size:blob.size,pages})
      else setError(message)
    }
    job.onerror=()=>finish('PDF processing failed. Try a different file.')
    job.onmessage=({data})=>finish(data.error,data.blob,data.pages)
    job.postMessage({file,limit:Number(limit)*1000})
  }
  return <div className="workspace">
    <section>
      <div className="eyebrow">PDF · LOCAL CHECK</div>
      {embedded?<h3>Prepare your PDF</h3>:<h1>Prepare your PDF</h1>}
      <p>{locked?'Saved profile limit.':confirmed && confirmed===limit?'Screenshot reviewed.':'Check the maximum against your portal.'} 1 KB = 1,000 bytes. We automatically check your PDF and compress it only if needed.</p>
      <div>
        <div className="inputs" style={{gridTemplateColumns:'1fr',marginBottom:20}}>
          <label>Maximum size (KB)<input type="number" required min="1" max="10000" readOnly={locked} value={limit}
            onChange={e=>{clear();setLimit(e.target.value)}}/></label>
          <label>Choose PDF · up to 10 MB<input required type="file" accept=".pdf,application/pdf"
            onChange={e=>{clear();setFile(e.target.files?.[0])}}/></label>
        </div>
        {file && <p className="localFile"><b>{file.name}</b><br/>Original · {file.size.toLocaleString()} bytes</p>}
        {busy && <p role="status">Checking PDF and fitting it to the limit...</p>}
        {!valid && <p>Enter a whole number from 1 to 10,000 KB.</p>}
        {error && file && valid && <button className="action" onClick={run}>Retry PDF check</button>}
      </div>
      {error && <p role="alert">{error}</p>}
      {result && <div role="status">
        <p><strong>{result.size===file?.size?'Original fits':'Compressed copy fits'}</strong></p>
        <p>{result.pages} page(s) · {result.size.toLocaleString()} bytes</p>
        <PdfPreviewButton key={result.url} blob={result.blob}/>
        <a className="action" href={result.url} download="FormGuard-copy.pdf"><Download/>Download PDF</a>
        <label className="clarity"><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/>I reviewed every page of the PDF.</label>
      </div>}
    </section>
    <aside><FileText size={48}/>{embedded?<h3>Keep every page</h3>:<h2>Keep every page</h2>}
      <p>We check the PDF structure and only compress oversized files. Scanned images may already be compressed.</p>
      <p>Use an unlocked PDF. Keep signed files and forms unchanged. Review every page before submitting.</p>
      <div className="privacy">Your PDF stays on this device</div>
    </aside>
  </div>
}
