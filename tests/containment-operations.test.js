import test from 'node:test';
import assert from 'node:assert/strict';
import {containDirectly,groupInNewContainer} from '../src/modeling/containment-operations.js';
const model=()=>[
  {group:'nodes',data:{id:'cap',type:'Capability',label:'Capability N-003'}},
  {group:'nodes',data:{id:'perf',type:'Performer',label:'Performer N-001'}},
  {group:'edges',data:{id:'e',edgeType:'association',source:'cap',target:'perf'}}
];
test('dépôt direct : la cible devient parent sans troisième nœud',()=>{
  const result=containDirectly(model(),{grabbedId:'cap',targetId:'perf'});
  assert.equal(result.length,3);
  assert.equal(result.find(e=>e.data.id==='cap').data.parent,'perf');
  assert.equal(result.find(e=>e.data.id==='perf').data.type,'Performer');
  assert.equal(result.find(e=>e.data.id==='e').data.edgeType,'association');
});
test('groupement : crée explicitement un troisième nœud, sans arc métier',()=>{
  const result=groupInNewContainer(model(),{childIds:['cap','perf'],container:{data:{id:'grp',type:'CandidateContainer',label:'Groupe'}}});
  assert.equal(result.length,4);
  assert.equal(result.find(e=>e.data.id==='cap').data.parent,'grp');
  assert.equal(result.find(e=>e.data.id==='perf').data.parent,'grp');
  assert.equal(result.filter(e=>e.group==='edges').length,1);
});
test('groupement refuse un ID existant et parents divergents',()=>{
  assert.throws(()=>groupInNewContainer(model(),{childIds:['cap','perf'],container:{data:{id:'perf',type:'x',label:'X'}}}));
  const nested=containDirectly(model(),{grabbedId:'cap',targetId:'perf'});
  assert.throws(()=>groupInNewContainer(nested,{childIds:['cap','perf'],container:{data:{id:'grp',type:'x',label:'X'}}}));
});
