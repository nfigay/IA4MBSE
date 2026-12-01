import test from 'node:test';
import assert from 'node:assert/strict';
import { demoElements } from '../src/model/demo.js';
import { validateElements } from '../src/model/validate.js';
import { normalizeElements } from '../src/model/import.js';
import { addCandidateRequirement, listRequirements } from '../src/requirements/requirements.js';
test('la démo est structurellement cohérente', () => assert.deepEqual(validateElements(demoElements), []));
test('les arcs ArchiCG conservent edgeType sans transposition', () => {
  const elements = [
    { data: { id: 'a', type: 'System' } },
    { data: { id: 'b', type: 'System' } },
    { data: { id: 'e', source: 'a', target: 'b', edgeType: 'composition' } }
  ];
  const result = normalizeElements(elements);
  assert.equal(result[2].data.edgeType, 'composition');
  assert.equal(result[2].data.type, undefined);
  assert.deepEqual(validateElements(result), []);
});
test('type est obligatoire pour les nœuds, edgeType pour les arcs', () => {
  const findings = validateElements([
    {data:{id:'a'}},
    {data:{id:'b',type:'System'}},
    {data:{id:'e',source:'a',target:'b',type:'wrong'}}
  ]);
  assert.ok(findings.some(f => f.code === 'MISSING_NODE_TYPE'));
  assert.ok(findings.some(f => f.code === 'MISSING_EDGE_TYPE'));
});
test('contrôle doublons et cycles', () => {
  const findings = validateElements([{data:{id:'a',type:'A',parent:'b'}},{data:{id:'b',type:'B',parent:'a'}},{data:{id:'a',type:'A'}}]);
  assert.ok(findings.some(f => f.code === 'DUPLICATE_ID'));
  assert.ok(findings.some(f => f.code === 'PARENT_CYCLE'));
});
test('ajout d’exigence avec source', () => {
  const next = addCandidateRequirement(demoElements, {label:'Exigence proposée',sourceRef:'DOC v1 §4'});
  assert.equal(listRequirements(next).length, 3);
  assert.equal(validateElements(next).length, 0);
});
