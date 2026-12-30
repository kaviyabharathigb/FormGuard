import test from 'node:test'
import assert from 'node:assert/strict'
import { matches, positive, sameShape } from '../src/rules.ts'

const rules = {width:300,height:400,bytes:80000}
const photo = (size, type='image/jpeg') => ({width:300,height:400,blob:new Blob([new Uint8Array(size)],{type})})
test('Reject empty, fractional, unsafe and negative limits',()=>{
  for (const value of ['', '1.5','0','-1','x','999999999999999']) assert.equal(positive(value,10000),false)
  assert.equal(positive('80',10000),true)
})
test('Accept exactly 80 KB and reject one byte over',()=>{
  for (const n of [79999,80000,80001]) assert.equal(matches(photo(n),rules),n<=80000)
})
test('Size cannot compensate for wrong format or dimensions',()=>{
  assert.equal(matches(photo(100,'image/png'),rules),false)
  assert.equal(matches({...photo(100),width:299},rules),false)
})
test('Resize only when aspect ratio matches',()=>{
  assert.equal(sameShape({width:600,height:800},rules),true)
  assert.equal(sameShape({width:600,height:799},rules),false)
})
