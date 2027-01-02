import {useEffect,useRef,useState} from 'react'
import type {PDFDocumentProxy,PDFDocumentLoadingTask,RenderTask} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {ChevronLeft,ChevronRight,Minus,Plus,Search} from 'lucide-react'
import 'pdfjs-dist/web/pdf_viewer.css'

export function PdfViewer({blob}:{blob:Blob}){
  const [doc,setDoc]=useState<PDFDocumentProxy>()
  const [page,setPage]=useState(1)
  const [zoom,setZoom]=useState(100)
  const [width,setWidth]=useState(0)
  const [problem,setProblem]=useState('')
  const [drawing,setDrawing]=useState(true)
  const [query,setQuery]=useState('')
  const [matches,setMatches]=useState<number[]>([])
  const [matchIndex,setMatchIndex]=useState(0)
  const [searching,setSearching]=useState(false)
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
      const layer=document.createElement('div')
      layer.className='pdfTextLayer'
      box.replaceChildren(canvas,layer)
      const pdf=await import('pdfjs-dist')
      const text=await sheet.getTextContent()
      if(stopped)return
      const textLayer=new pdf.TextLayer({textContentSource:text,container:layer,viewport:css})
      await textLayer.render()
      if(stopped)return
      layer.querySelectorAll('span').forEach(span=>{if(query && span.textContent?.toLowerCase().includes(query.trim().toLowerCase()))span.classList.add('pdfSearchMatch')})
      box.scrollTo(0,0)
      setDrawing(false)
    }
    paint(doc).catch(()=>{if(!stopped)setProblem('This page could not be rendered. Download the PDF to inspect it.')})
    return ()=>{stopped=true;render?.cancel();box.replaceChildren()}
  },[doc,page,width,zoom,query])
  useEffect(()=>{
    if(!doc || !query.trim()){setMatches([]);setMatchIndex(0);setSearching(false);return}
    let cancelled=false
    setSearching(true)
    async function find(){
      const pages:number[]=[]
      const term=query.trim().toLocaleLowerCase()
      for(let i=1;i<=doc!.numPages;i++){
        const content=await (await doc!.getPage(i)).getTextContent()
        if(cancelled)return
        if(content.items.some(item=>'str' in item && item.str.toLocaleLowerCase().includes(term))) pages.push(i)
      }
      if(!cancelled){setMatches(pages);setMatchIndex(pages.length?0:-1);setSearching(false);if(pages.length)setPage(pages[0])}
    }
    find().catch(()=>{if(!cancelled){setMatches([]);setMatchIndex(-1);setSearching(false)}})
    return ()=>{cancelled=true}
  },[doc,query])
  function moveMatch(delta:number){
    if(!matches.length)return
    const next=(matchIndex+delta+matches.length)%matches.length
    setMatchIndex(next);setPage(matches[next])
  }
  return <div className="pdfViewer">
    <div className="pdfSearch">
      <label htmlFor="pdf-search"><Search aria-hidden/> Search PDF text</label>
      <input id="pdf-search" type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Find text in this PDF" disabled={!doc}/>
      <span role="status" aria-live="polite">{searching?'Searching…':query.trim()?(matches.length?matches.length+' matching page(s)':'No matches'):''}</span>
      <button aria-label="Previous search result" disabled={!matches.length} onClick={()=>moveMatch(-1)}>Previous match</button>
      <span aria-live="polite">{matches.length?matchIndex+1+' of '+matches.length:''}</span>
      <button aria-label="Next search result" disabled={!matches.length} onClick={()=>moveMatch(1)}>Next match</button>
    </div>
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

import 'pdfjs-dist/web/pdf_viewer.css'
