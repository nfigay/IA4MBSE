import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const code = fs.readFileSync(new URL('../src/graph/compound-drag-drop.js', import.meta.url), 'utf8');
test('la cible simple trace son acceptation et le callback parent', () => {
  assert.match(code, /dropSibling-candidate/);
  assert.match(code, /newParentNode: \(_grabbed, sibling\) => \{/);
  assert.match(code, /return sibling;/);
});
test('la trace consigne grab over drop et la parenté effective', () => {
  for(const phase of ['cdndgrab','cdndover','cdnddrop','parent-after-plugin']) assert.ok(code.includes(phase));
  assert.match(code, /window\.IA4MBSE_DAD_TRACE = trace/);
  assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|sendBeacon/);
});
test('aucun second moteur de glisser-déposer', () => {
  assert.match(code, /cy\.compoundDragAndDrop\(\{/);
  assert.doesNotMatch(code, /cy\.on\('grab'|cy\.on\('free'/);
});
