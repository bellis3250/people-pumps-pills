import test from 'node:test';
import assert from 'node:assert/strict';
import { getItemRecord } from '../src/app/itemRecord.js';

test('Crawl never presents a device-only read as shared location',()=>{
  for(let stop=0;stop<4;stop++) assert.equal(getItemRecord(0,stop).location,'Unknown');
  assert.match(getItemRecord(0,1).device,/handheld only/);
  assert.match(getItemRecord(0,3).source,/product type only/);
});
test('Walk retains the last count when the item moves without a new observation',()=>{
  assert.equal(getItemRecord(1,0).location,'Receiving');
  assert.equal(getItemRecord(1,1).location,'Stockroom');
  const floor=getItemRecord(1,2);
  assert.equal(floor.location,'Stockroom');assert.equal(floor.tone,'stale');
  assert.equal(getItemRecord(1,3).state,'Sold');
});
test('Run gains floor visibility but not when its reader is offline',()=>{
  assert.equal(getItemRecord(2,2).location,'Sales floor');
  const missed=getItemRecord(2,2,{ovh:true});
  assert.equal(missed.location,'Stockroom');assert.equal(missed.tone,'stale');
});
test('Missing receiving and checkout reads never become successful item records',()=>{
  for(const stage of [1,2]){
    assert.equal(getItemRecord(stage,0,{portal:true}).location,'Unknown');
    assert.notEqual(getItemRecord(stage,3,{pos:true}).state,'Sold');
    assert.match(getItemRecord(stage,3,{pos:true}).outcome,/missing/);
    assert.equal(getItemRecord(stage,1,{portal:true}).location,'Stockroom');
  }
});
test('Each stage provides an outcome only at checkout, including direct jumps',()=>{
  for(let stage=0;stage<3;stage++){
    for(let stop=0;stop<3;stop++) assert.equal(getItemRecord(stage,stop).outcome,'');
    assert(getItemRecord(stage,3).outcome.length>0);
  }
  assert.throws(()=>getItemRecord(3,0),RangeError);
});
