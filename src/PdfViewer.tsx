import {useEffect,useRef,useState} from 'react'
import type {PDFDocumentProxy,PDFDocumentLoadingTask,RenderTask} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {ChevronLeft,ChevronRight,Minus,Plus} from 'lucide-react'

export function PdfViewer({blob}:{blob:Blob}){
  const [doc,setDoc]=useState<PDFDocumentProxy>()
  const [page,setPage]=useState(1)
  const [zoom,setZoom]=useState(100)
  const [width,setWidth]=useState(0)
  const [problem,setProblem]=useState('')
  const [drawing,setDrawing]=useState(true)
  const area=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const box=area.current!
    const observer=new ResizeObserver(()=>setWidth(box.clientWidth))
    observer.observe(box)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    let stopped=false,task:PDFDocumentLoadingTask|undefined
    async function load(){
      const [pdf,data]=await Promise.all([import('pdfjs-dist'),blob.arrayBuffer()])
      if(stopped) return
      pdf.GlobalWorkerOptions.workerSrc=worker
      const base=new URL(import.meta.env.BASE_URL+'pdfjs/',document.baseURI).href
      task=pdf.getDocument({data,cMapUrl:base+'cmaps/',standardFontDataUrl:base+'standard_fonts/',
        wasmUrl:base+'wasm/',iccUrl:base+'iccs/',stopAtErrors:true})
      const loaded=await task.promise
      if(!stopped) setDoc(loaded)
    }
    load().catch(()=>{if(!stopped)setProblem('Preview unavailable. Download the PDF to check it locally.')})
    return ()=>{stopped=true;void task?.destroy().catch(()=>{})}
  },[blob])
  useEffect(()=>{
    if(!doc || width<=16) return
    const box=area.current!
    let stopped=false,render:RenderTask|undefined
    setDrawing(true);setProblem('')
    async function paint(documentPdf:PDFDocumentProxy){
      const sheet=await documentPdf.getPage(page)
      if(stopped) return
      const size=sheet.getViewport({scale:1})
      const scale=(width-16)/size.width*zoom/100
      const css=sheet.getViewport({scale})
      if(!Number.isFinite(css.height) || css.height<=0 || css.height>50000) throw Error()
      // Cap one backing canvas at eight megapixels, even on high-DPI screens.
      const density=Math.min(window.devicePixelRatio||1,2,8192/css.width,8192/css.height,
        Math.sqrt(8000000/(css.width*css.height)))
      const viewport=sheet.getViewport({scale:scale*density})
      const canvas=document.createElement('canvas')
      canvas.width=Math.max(1,Math.floor(viewport.width))
      canvas.height=Math.max(1,Math.floor(viewport.height))
      canvas.style.width=css.width+'px'
      canvas.style.height=css.height+'px'
      canvas.setAttribute('role','img')
      canvas.setAttribute('aria-label','PDF page '+page+' of '+documentPdf.numPages)
      render=sheet.render({canvas,viewport})
      await render.promise
      if(stopped)return
      box.replaceChildren(canvas)
      box.scrollTo(0,0)
      setDrawing(false)
    }
    paint(doc).catch(()=>{if(!stopped)setProblem('This page could not be rendered. Download the PDF to inspect it.')})
    return ()=>{stopped=true;render?.cancel();box.replaceChildren()}
  },[doc,page,width,zoom])
  return <div className="pdfViewer">
    <div className="pageTools">
      <div>
        <button aria-label="Previous page" disabled={page===1} onClick={()=>setPage(page-1)}><ChevronLeft/></button>
        <span aria-live="polite">Page {page} of {doc?.numPages??'...'}</span>
        <button aria-label="Next page" disabled={!doc||page>=doc.numPages} onClick={()=>setPage(page+1)}><ChevronRight/></button>
      </div>
      <div>
        <button aria-label="Zoom out" disabled={zoom<=50} onClick={()=>setZoom(zoom-25)}><Minus/></button>
        <span aria-live="polite">{zoom}%</span>
        <button aria-label="Zoom in" disabled={zoom>=300} onClick={()=>setZoom(zoom+25)}><Plus/></button>
        <button onClick={()=>setZoom(100)}>Fit width</button>
      </div>
    </div>
    {problem?<p role="alert">{problem}</p>:drawing && <p role="status">Rendering page...</p>}
    <div className="pdfPaper" tabIndex={0} role="region" aria-label="Scrollable PDF page" ref={area}/>
  </div>
}

export function PdfPreviewButton({blob}:{blob:Blob}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [open,setOpen]=useState(false)
  return <>
    <button className="text" onClick={()=>{setOpen(true);dialog.current?.showModal()}}>Preview pages</button>
    <dialog ref={dialog} className="reviewDialog" aria-label="PDF preview" onClose={()=>setOpen(false)}>
      <div className="reviewActions"><h2>PDF preview</h2><button onClick={()=>dialog.current?.close()}>Close</button></div>
      {open && <PdfViewer blob={blob}/>}
    </dialog>
  </>
}
