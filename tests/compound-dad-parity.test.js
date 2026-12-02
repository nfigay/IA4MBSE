import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const drag = fs.readFileSync(new URL('../src/graph/compound-drag-drop.js', import.meta.url), 'utf8');
const editor = fs.readFileSync(new URL('../src/ui/editor-workbench.js', import.meta.url), 'utf8');
test('la contenance interactive utilise exclusivement compoundDragAndDrop', () => {
  assert.match(drag, /cy\.compoundDragAndDrop\(/);
  assert.match(drag, /cy\.on\('cdnddrop'/);
  assert.doesNotMatch(drag, /cy\.on\('grab'|cy\.on\('free'|parentDragStarts|onParentGrab|onParentFree/);
});
test('les commandes de reparentage manuel concurrentes sont absentes', () => {
  assert.doesNotMatch(editor, /moveSelectedVisualParent|move-into|move-out/);
  assert.match(editor, /compoundDrag\.enable\(\)/);
  assert.match(editor, /compoundDrag\.disable\(\)/);
});
