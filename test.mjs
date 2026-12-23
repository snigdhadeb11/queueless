import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,apply,status,wait} from './model.js'
const d=apply(fresh(),'join')
test('unique tickets',()=>assert.deepEqual(apply(d,'join').waiting,[22,23,24,25,26]))
test('pause blocks admission',()=>assert.deepEqual(apply(apply(d,'pause'),'join').waiting,d.waiting))
test('five minutes times four',()=>assert.equal(wait(d,25),20))
test('no show advances line',()=>assert.equal(apply(d,'miss').serving,22))
test('return to back',()=>assert.equal(apply(apply(d,'away',22),'return',22).waiting.at(-1),22))
test('leave while away',()=>assert.equal(status(apply(apply(d,'away',22),'leave',22),22),'closed'))
test('empty queue stays empty',()=>assert.equal(apply(fresh(false),'next').completed,0))
test('move to counter',()=>assert.equal(status(apply(d,'next'),22),'called'))
