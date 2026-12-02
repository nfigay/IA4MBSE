import test from 'node:test';
import assert from 'node:assert/strict';
import { reparentNode } from '../src/modeling/reparent-node.js';

const initial = [
  { group: 'nodes', data: { id: 'root', type: 'ArchitectureElement' } },
  { group: 'nodes', data: { id: 'other', type: 'ArchitectureElement' } },
  { group: 'nodes', data: { id: 'child', type: 'Capability', parent: 'root' } },
  { group: 'edges', data: { id: 'e1', source: 'root', target: 'child', edgeType: 'association' } }
];

test('faire entrer un noeud modifie exclusivement sa parente visuelle', () => {
  const result = reparentNode(initial, {nodeId:'child',parentId:'other'});
  assert.equal(result[2].data.parent, 'other');
  assert.equal(result[3].data.edgeType, 'association');
  assert.equal(initial[2].data.parent, 'root');
});
test('sortir un noeud supprime parent sans supprimer le conteneur', () => {
  const result = reparentNode(initial, {nodeId:'child',parentId:null});
  assert.equal(result[2].data.parent, undefined);
  assert.ok(result.find(e => e.data.id === 'root'));
});
test('cycles, parents absents et auto-contenance rejetes', () => {
  assert.throws(() => reparentNode(initial,{nodeId:'root',parentId:'child'}),/Cycle/);
  assert.throws(() => reparentNode(initial,{nodeId:'root',parentId:'root'}),/se contenir/);
  assert.throws(() => reparentNode(initial,{nodeId:'child',parentId:'absent'}),/absent/);
});
test('le modèle accepte plusieurs niveaux même si le plugin graphique est limité', () => {
  const result = reparentNode(initial,{nodeId:'other',parentId:'root'});
  assert.equal(result[1].data.parent,'root');
});
