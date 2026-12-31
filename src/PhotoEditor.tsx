import {useEffect,useRef,useState} from 'react'
import {center,dragPosition,placement,type Frame} from './framing'
import type {Photo,Rules} from './rules'

type Props={photo:Photo,rules:Rules,frame:Frame,change:(frame:Frame)=>void,
  apply:()=>void,cancel:()=>void,busy:boolean}

export function PhotoEditor({photo,rules,frame,change,apply,cancel,busy}:Props){
  const [url,setUrl]=useState('')
  const drag=useRef<{id:number,left:number,top:number,start:Frame}|undefined>(undefined)
  const crop=frame.mode==='crop'
  const box=placement(photo,rules,frame)
  useEffect(()=>{
    const link=URL.createObjectURL(photo.blob)
    setUrl(link)
    return ()=>URL.revokeObjectURL(link)
  },[photo])
  const pos=(axis:'x'|'y',name:string,space:number)=>
    <label>{name}
      <input type="range" min="-100" max="100" disabled={Math.abs(space)<0.001}
        value={Math.round(frame[axis])*Math.sign(space)}
        onChange={e=>change({...frame,[axis]:+e.target.value*Math.sign(space)})}/>
    </label>
  return <fieldset className="framing" disabled={busy}>
    <legend>Frame your photo</legend>
    <div className="frameModes">
      <button type="button" aria-pressed={crop} onClick={()=>change(center)}>Crop to fit</button>
      <button type="button" aria-pressed={!crop} onClick={()=>change({...center,mode:'pad'})}>White padding</button>
    </div>
    <p>{crop?'Drag the image or use the sliders. Anything outside the frame will be removed.':'Keeps the whole image. Check that the portal allows white borders.'}</p>
    <div className="framePair">
      <figure><figcaption>Before</figcaption><div><img src={url||undefined} alt="Original photo before editing"/></div></figure>
      <figure><figcaption>After · {rules.width} × {rules.height}</figcaption><div>
        <div className="frameWindow" style={{aspectRatio:rules.width+'/'+rules.height,width:'min(100%, '+240*rules.width/rules.height+'px)'}}
          onPointerDown={e=>{
            if(busy || !e.isPrimary || e.button!==0)return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current={id:e.pointerId,left:e.clientX,top:e.clientY,start:frame}
          }}
          onLostPointerCapture={()=>{drag.current=undefined}}
          onPointerMove={e=>{
            const d=drag.current
            if(!d || busy || e.pointerId!==d.id)return
            const rect=e.currentTarget.getBoundingClientRect()
            change({...d.start,
              x:dragPosition(d.start.x,e.clientX-d.left,rect.width*(1-box.width/rules.width)),
              y:dragPosition(d.start.y,e.clientY-d.top,rect.height*(1-box.height/rules.height))})
          }}>
          <img alt="Framing preview" draggable={false} src={url||undefined} style={{
            width:box.width/rules.width*100+'%',height:box.height/rules.height*100+'%',
            left:box.x/rules.width*100+'%',top:box.y/rules.height*100+'%'}}/>
        </div>
      </div></figure>
    </div>
    <label>Zoom · {Math.round(frame.zoom*100)}%
      <input aria-label="Zoom" type="range" min={crop?100:25} max={crop?400:100} value={Math.round(frame.zoom*100)}
        onChange={e=>change({...frame,zoom:+e.target.value/100})}/>
    </label>
    {pos('x','Horizontal position',rules.width-box.width)}
    {pos('y','Vertical position',rules.height-box.height)}
    <label className="strongCompression"><input type="checkbox" checked={!!frame.compact}
      onChange={e=>change({...frame,compact:e.target.checked})}/> Try stronger compression if needed</label>
    {frame.compact && <p>Very small limits can blur faces and text. Inspect the full-size JPEG before using it.</p>}
    <button type="button" className="text" onClick={()=>change({...center,mode:frame.mode})}>Reset framing</button>
    <button type="button" className="text" onClick={cancel}>Cancel edit</button>
    <button type="button" className="action" onClick={apply} disabled={!url}>{busy?'Preparing…':'Apply and verify JPEG'}</button>
  </fieldset>
}
