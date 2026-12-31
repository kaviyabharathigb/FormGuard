import {PdfViewer} from './PdfViewer'
import {useEffect,useRef,useState} from 'react'
import {Download,FileText,Maximize2,SlidersHorizontal} from 'lucide-react'
import type {Group} from './readiness'
import {PhotoEditor} from './PhotoEditor'
import {center,type Frame} from './framing'
import {prepare} from './image'
import {validRules} from './rules'

export function ReviewFile({group,index}:{group:Group,index:number}){
  const {blob,title,review}=group
  const dialog=useRef<HTMLDialogElement>(null)
  const [mode,setMode]=useState<'preview'|'edit'|null>(null)
  const [frame,setFrame]=useState<Frame>(center)
  const [source,setSource]=useState<{blob:Blob,url:string}>()
  const [error,setError]=useState('')
  const [saving,setSaving]=useState(false)
  const job=useRef<AbortController|null>(null)
  useEffect(()=>()=>job.current?.abort(),[])
  useEffect(()=>{
    if(!blob){setSource(undefined);return}
    const url=URL.createObjectURL(blob)
    setSource({blob,url})
    return ()=>URL.revokeObjectURL(url)
  },[blob])
  if(!review) return null
  const {photo,signature,pdf}=review
  const url=source?.blob===blob?source?.url:undefined
  const ext=pdf?'pdf':'jpg'
  const name=String(index+1).padStart(2,'0')+'-'+(pdf?'document':signature?'signature':'photo')+'.'+ext
  function show(next:'preview'|'edit'){
    setError('')
    setMode(next)
    setFrame(photo?.frame??{...center,mode:'pad'})
    dialog.current?.showModal()
  }
  async function applyPhoto(){
    if(!photo) return
    const controller=new AbortController()
    job.current=controller
    setSaving(true);setError('')
    try{
      const output=await prepare(photo.original,photo.rules,controller.signal,false,frame)
      if(controller.signal.aborted) return
      photo.save(output,frame)
      dialog.current?.close()
    }catch(e){
      if(!controller.signal.aborted) setError(e instanceof Error?e.message:'Unable to adjust the image.')
    }finally{if(!controller.signal.aborted)setSaving(false)}
  }
  return <div className="reviewFile">
    <p className="localFile">{review.name}</p>
    {url && blob && <>
      <button className="reviewThumb" aria-label={'Preview '+title} onClick={()=>show('preview')}>
        {pdf?<FileText aria-hidden size={40}/>:<img alt="" src={url}/>}
        <span><Maximize2 size={15} aria-hidden/> Preview</span>
      </button>
      <p>{blob.size.toLocaleString()} bytes · {pdf?'PDF - '+pdf.pages+(pdf.pages===1?' page':' pages'):'JPEG'}</p>
      <label className="clarity"><input type="checkbox" checked={review.checked}
        onChange={e=>review.check(e.target.checked)}/>{pdf?'I reviewed every page.':signature?'I checked every stroke.':'I checked image clarity.'}</label>
    </>}
    <div className="reviewActions">
      {(photo || signature || pdf?.save) && <button className="text" aria-label={'Adjust '+title} onClick={()=>show('edit')}>
        <SlidersHorizontal aria-hidden size={16}/> Adjust</button>}
      {url && (pdf || review.checked) && <a href={url} download={name} className="text" aria-label={'Save '+title}>
        <Download aria-hidden size={16}/> Save {title}</a>}
    </div>
    {pdf && !pdf.save && <p>Limit set by your profile.</p>}
    {review.problem && <p role="alert">{review.problem}</p>}
    <dialog className="reviewDialog" ref={dialog} aria-label={title+' review'}
      onCancel={e=>{if(saving)e.preventDefault()}} onClose={()=>setMode(null)}>
      <div className="reviewActions"><h2>{title}</h2><button disabled={saving} onClick={()=>dialog.current?.close()}>Close</button></div>
      {mode==='preview' && url && blob && (pdf?<><PdfViewer blob={blob}/>
        <p>If the preview is unavailable, <a download={name} href={url}>save the PDF</a> and inspect it on your device.</p></>:
        <div className="reviewFull"><img src={url} alt={title+' at original output size'}/></div>)}
      {mode==='edit' && photo && <PhotoEditor photo={photo.original} rules={photo.rules} frame={frame}
        change={setFrame} busy={saving} cancel={()=>dialog.current?.close()} apply={applyPhoto}/>}
      {mode==='edit' && (signature || pdf?.save) && <form onSubmit={event=>{
        event.preventDefault()
        const values=new FormData(event.currentTarget)
        if(signature){
          const rules={width:Number(values.get('width')),height:Number(values.get('height')),bytes:Number(values.get('bytes'))}
          if(!validRules(rules)){setError('Use positive whole numbers within 12 MP, 8,192 px per side and 10 MB.');return}
          signature.save(rules)
        }else pdf?.save?.(Number(values.get('kb')))
        dialog.current?.close()
      }}>
        <p>Changing limits prepares a new copy from the original. Review it again before export.</p>
        {signature?(['width','height','bytes'] as const).map((key,i)=><label key={key}>{['Width (px)','Height (px)','Maximum bytes'][i]}
          <input type="number" required min="1" name={key} defaultValue={signature.rules[key]}/></label>):
          <label>Maximum size (KB)<input type="number" required min="1" max="10000" name="kb" defaultValue={pdf?.kb}/></label>}
        <button className="action">Apply limits</button>
      </form>}
      {error && <p role="alert">{error}</p>}
    </dialog>
  </div>
}
