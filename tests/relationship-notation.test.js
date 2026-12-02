import test from 'node:test';
import assert from 'node:assert/strict';
import { relationshipNotation, relationshipStyle, relationshipSymbolSvg } from '../src/graph/relationship-notation.js';
import { candidateProfile } from '../src/profiles/candidate-profile.js';
test('association: aucun marqueur de bout, palette identique', () => {
  const style = relationshipStyle('association');
  const svg = relationshipSymbolSvg('association');
  assert.equal(style['source-arrow-shape'], 'none');
  assert.equal(style['target-arrow-shape'], 'none');
  assert.doesNotMatch(svg, /<polygon|<circle/);
  assert.equal(candidateProfile.symbols.association.svg, svg);
});
test('composition: losange plein coté source, même symbole dans la palette', () => {
  const style = relationshipStyle('composition');
  const svg = relationshipSymbolSvg('composition');
  assert.equal(style['source-arrow-shape'], 'diamond');
  assert.equal(style['source-arrow-fill'], 'filled');
  assert.equal(style['target-arrow-shape'], 'none');
  assert.match(svg, /<polygon[^>]*fill="#244b6b"/);
  assert.equal(candidateProfile.symbols.composition.svg, svg);
});
test('relations candidates: registre unique SVG/style', () => {
  for (const edge of candidateProfile.edges) {
    assert.ok(relationshipNotation[edge.id], edge.id);
    assert.equal(candidateProfile.symbols[edge.symbolId].svg, relationshipSymbolSvg(edge.id));
  }
});
