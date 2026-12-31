import test from 'node:test'
import assert from 'node:assert/strict'
import {placement,center,dragPosition} from '../src/framing.ts'

const wide={width:1200,height:600}, target={width:300,height:400}
test('Crop fills a portrait frame without changing the source ratio',()=>{
  assert.deepEqual(placement(wide,target,center),{width:800,height:400,x:-250,y:0})
})
test('Padding retains every edge and allows alignment',()=>{
  assert.deepEqual(placement(wide,target,{...center,mode:'pad',y:100}),{width:300,height:150,x:0,y:250})
})
test('Zoom and pan stay within bounds for both modes',()=>{
  for(const mode of ['crop','pad']) for(const zoom of [-5,0.5,1,2,10]) for(const x of [-300,0,400]){
    const box=placement(wide,target,{mode,zoom,x,y:-x})
    assert.equal(box.width,2*box.height)
    for(const [pos,size,max] of [[box.x,box.width,300],[box.y,box.height,400]]){
      assert.ok(mode==='crop'?pos<=0 && pos+size>=max:pos>=0 && pos+size<=max)
    }
  }
})
test('Drag moves the image with the pointer and stops at edges',()=>{
  assert.equal(dragPosition(0,50,-500),-20)
  assert.equal(dragPosition(0,50,100),100)
  assert.equal(dragPosition(0,100,0),0)
})
test('A matching image can still be reframed',()=>{
  assert.deepEqual(placement(target,target,{...center,zoom:2,x:-100}),{width:600,height:800,x:0,y:-200})
})
