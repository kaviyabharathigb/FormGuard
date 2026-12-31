type Size={width:number,height:number}
export type Frame={mode:'crop'|'pad',compact?:boolean,zoom:number,x:number,y:number}
export const center:Frame={mode:'crop',zoom:1,x:0,y:0}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max))

// Signed free space is negative for the cropped axis and positive for padding.
export function dragPosition(start:number,delta:number,space:number){
  return Math.abs(space)<0.001?0:clamp(start+200*delta/space,-100,100)
}

export function placement(source:Size,target:Size,frame:Frame){
  const sx=target.width/source.width, sy=target.height/source.height
  const scale=frame.mode==='crop'?Math.max(sx,sy)*clamp(frame.zoom,1,4)
    :Math.min(sx,sy)*clamp(frame.zoom,0.25,1)
  const width=source.width*scale,height=source.height*scale
  const offset=(space:number,pos:number)=>space*(clamp(pos,-100,100)+100)/200 || 0
  return {width,height,x:offset(target.width-width,frame.x),y:offset(target.height-height,frame.y)}
}
