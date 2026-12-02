import test from 'node:test';
import assert from 'node:assert/strict';
import { candidateProfile } from '../src/profiles/candidate-profile.js';
import { createMetamodelRegistry } from '../src/modeling/metamodel-registry.js';
import { createPaletteDefinition, groupPaletteTools } from '../src/modeling/palette-definition.js';
import { createSymbolRegistry } from '../src/modeling/symbol-registry.js';
import { createModelingCommands } from '../src/modeling/modeling-commands.js';
const registry = createMetamodelRegistry(candidateProfile);
test('palette ArchiCG adaptée: familles et filtre',()=>{
  const palette=createPaletteDefinition(candidateProfile,registry);
  assert.equal(palette.length,3);
  assert.equal(groupPaletteTools(palette,'exigence').length,1);
});
test('symboles SVG originaux marqués proposed',()=>{
  const symbols=createSymbolRegistry(candidateProfile.symbols);
  assert.match(symbols.get('capability'),/^<svg/);
  assert.equal(symbols.describe('capability').status,'proposed');
});
test('commandes immuables: type noeud et edgeType arc',()=>{
  const actions=createModelingCommands({metamodel:registry});
  const one=actions.createNode([],{id:'n1',type:'Capability'});
  const two=actions.createNode(one,{id:'n2',type:'Performer'});
  const all=actions.createEdge(two,{id:'e1',source:'n1',target:'n2',edgeType:'association'});
  assert.equal(one.length,1);
  assert.equal(all[0].data.type,'Capability');
  assert.equal(all[2].data.edgeType,'association');
  assert.equal(all[2].data.type,undefined);
});
