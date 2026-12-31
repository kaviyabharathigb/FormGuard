import {PhotoEditor} from './PhotoEditor'
import {center,type Frame} from './framing'
import {useCallback,useLayoutEffect,useEffect,useRef,useState} from 'react'
import {PdfPanel} from './PdfPanel'
import {autoPrepare,inspect,prepare} from './image'
import {sameShape,validRules,type Rules,type Photo} from './rules'
import {pdfChecks,type PdfState,type Group} from './readiness'

export type Extra={selected?:boolean,kb?:number,upload?:File,version?:number,initial?:Rules,id:number,kind:'Signature'|'PDF'|'Photo',group:Group}
type Update=(id:number,group:Group,rules?:Rules,selected?:boolean,kb?:number)=>void

function AdditionalPdf({item,update}:{item:Extra,update:Update}) {
  const {id,group:{title}}=item
  const publish=useCallback((state:PdfState)=>{
    update(id,{title,review:state.review,source:'Additional PDF',blob:state.blob,rows:pdfChecks(state)},undefined,state.selected,state.limit/1000)
  },[id,title,update])
  return <PdfPanel initialFile={item.upload} initialKB={item.kb?.toString()} embedded locked={false} confirmed="" update={publish}/>
}

function Picture({item,update}:{item:Extra,update:Update}) {
  const signature=item.kind==='Signature'
  const [rules,setRules]=useState(item.initial ?? (signature?{width:280,height:100,bytes:50000}:{width:300,height:400,bytes:80000}))
  const [original,setOriginal]=useState<Photo>()
  const [frame,setFrame]=useState<Frame>()
  const [file,setFile]=useState<File|undefined>(item.upload)
  const [result,setResult]=useState<Photo>()
  const [url,setUrl]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [review,setReview]=useState(false)
  const job=useRef<AbortController | null>(null)
  const {id,group:{title}}=item
  useEffect(()=>()=>job.current?.abort(),[])
  useEffect(()=>{
    if(!result) return
    const link=URL.createObjectURL(result.blob)
    setUrl(link)
    return ()=>URL.revokeObjectURL(link)
  },[result])
  useLayoutEffect(()=>{
    update(id,{title,review:file?{
      name:file.name,checked:review,check:setReview,problem:error,
      signature:signature?{rules,save:next=>{clear();setRules(next)}}:undefined,
      photo:!signature && original && result?{original,rules,frame,save:(copy,next)=>{
        setFrame(next);setReview(false);setResult(copy);setError('')
      }}:undefined
    }:undefined,source:'JPEG · '+rules.width+' × '+rules.height+' px · maximum '+rules.bytes+' bytes',blob:result?.blob,rows:[
      {label:'Format, dimensions and size',status:result?'Pass':error?'Fail':'Pending',
        detail:result?result.blob.size+' bytes · verified JPEG':error?'Check the source and limits.':'Prepare the image.'},
      {label:'Clarity',status:review && result?'Pass':'Pending',detail:review?'Reviewed by you.':'Check the full image.'}
    ]},rules,!!file)
  },[id,title,update,result,review,error,rules,file,original,frame,signature])
  function clear(){
    setOriginal(undefined);setFrame(undefined)
    job.current?.abort()
    setBusy(false);setError('');setReview(false);setResult(undefined);setUrl('')
  }
  useEffect(()=>{
    if(!file || !validRules(rules)) return
    const timer=window.setTimeout(()=>void run(),300)
    return ()=>window.clearTimeout(timer)
  },[signature,file,rules])

  async function run(edit=false){
    const source=file
    if(!source) return
    job.current?.abort()
    setError('');setReview(false);setResult(undefined);setUrl('')
    const controller=new AbortController()
    job.current=controller
    setBusy(true)
    try{
      const input=original??await inspect(source)
      if(controller.signal.aborted)return
      if(!signature){
        setOriginal(input)
        if(edit){
          setFrame(frame??{...center,mode:'pad'})
          return
        }
      }
      const output=signature || frame
        ? await prepare(input,rules,controller.signal,signature,frame)
        : await autoPrepare(input,rules,controller.signal)
      if(!controller.signal.aborted) setResult(output)
    }catch(e){
      if(!controller.signal.aborted) setError(e instanceof Error?e.message:'Try another image.')
    }finally{if(!controller.signal.aborted) setBusy(false)}
  }
  return <>
    <p>{signature?'Your signature is fitted automatically with white padding. Adjust the limits below if needed. Check every stroke.':'JPEG and PNG photos are fitted automatically. Check clarity and any white borders.'} Replace the example limits with your portal requirements.</p>
    <div className="inputs">
      {(['width','height','bytes'] as const).map((key,i)=><label key={key}>{['Width (px)','Height (px)','Maximum bytes'][i]}
        <input type="number" min="1" value={rules[key]||''} onChange={e=>{clear();setRules({...rules,[key]:+e.target.value})}}/></label>)}
      <label>Choose image<input type="file" accept="image/jpeg,image/png" onChange={e=>{clear();setFile(e.target.files?.[0])}}/></label>
    </div>
    {file && <p className="localFile"><b>{file.name}</b></p>}
    {!validRules(rules) && <p>Use positive integers up to 10 MB, 12 MP and 8,192 px per side.</p>}
    {original && frame && !result ? <PhotoEditor photo={original} frame={frame} change={setFrame}
      rules={rules} busy={busy} apply={()=>run()} cancel={clear}/> : <>
      {signature && busy && <p role="status">Preparing signature...</p>}
      {!result && (!signature || error) && <button className="action" disabled={!file||busy||!validRules(rules)} onClick={()=>run()}>{busy?'Preparing…':'Prepare '+item.kind.toLowerCase()}</button>}
      {!signature && file && <button className="text" disabled={busy||!validRules(rules)} onClick={()=>run(true)}>Crop or pad photo</button>}
    </>}
    {error && <p role="alert">{error}</p>}
    {url && result && <>
      {signature && <p role="status">Signature ready for review. JPEG, {result.width} x {result.height} px.</p>}
      {original && !frame && !sameShape(original,rules) && <p>White padding keeps the full photo visible.</p>}
      <img src={url} alt={title+' preview'} style={{display:'block',maxWidth:'100%',margin:'20px auto'}}/>
      <a href={url} download={item.kind+'.jpg'}>Download JPEG · {result.blob.size} bytes</a>
      <label className="clarity"><input type="checkbox" checked={review} onChange={e=>setReview(e.target.checked)}/>I checked the complete image for clarity.</label>
    </>}
  </>
}

export function ExtraCard({item,remove,update}:{item:Extra,remove:()=>void,update:Update}){
  return <article className="extra" aria-labelledby={'doc-'+item.id}>
    <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap'}}><h2 id={'doc-'+item.id}>{item.group.title}</h2>
      <button aria-describedby={'doc-'+item.id} onClick={remove}>Remove</button></div>
    {item.kind==='PDF'?<AdditionalPdf item={item} update={update}/>:<Picture item={item} update={update}/>}
  </article>
}
