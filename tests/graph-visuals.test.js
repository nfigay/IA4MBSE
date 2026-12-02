import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProfile} from '../src/profiles/candidate-profile.js';
import {createSymbolRegistry} from '../src/modeling/symbol-registry.js';
import {createProfileStyle,svgToDataUri} from '../src/graph/profile-visuals.js';
const symbols=createSymbolRegistry(candidateProfile.symbols);
test('la palette et les noeuds utilisent le meme symbole SVG',()=>{
  const style=createProfileStyle(candidateProfile,symbols);
  const rule=style.find(r=>r.selector.includes('node[type = "Capability"]'));
  assert.equal(rule.style['background-image'],svgToDataUri(symbols.get('capability')));
});
test('les relations sont rendues par leurs edgeType, avec losange de composition',()=>{
  const style=createProfileStyle(candidateProfile,symbols);
  const rule=style.find(r=>r.selector.includes('edge[edgeType = "composition"]'));
  assert.equal(rule.style['source-arrow-shape'],'diamond');
  assert.equal(rule.style['target-arrow-shape'],'none');
});
test('la désignation des types reste générique et vérifiée',()=>{
  assert.throws(()=>svgToDataUri('<svg onload="alert(1)"></svg>'));
  assert.equal(candidateProfile.status,'candidate');
});
