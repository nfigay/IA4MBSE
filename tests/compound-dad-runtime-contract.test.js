import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source = fs.readFileSync(new URL('../src/graph/compound-drag-drop.js', import.meta.url), 'utf8');
const editor = fs.readFileSync(new URL('../src/ui/editor-workbench.js', import.meta.url), 'utf8');
test('la synchronisation DaD survient après le cycle du plugin', () => {
  assert.match(source, /cy\.on\('cdnddrop', 'node', onDrop\)/);
  assert.match(source, /setTimeout\(\(\) =>/);
  assert.match(source, /onReparent\(\{ nodeId:id, parentId:after/);
  assert.match(source, /cy\.\$id\(id\)/);
});
test('les noeuds repliés ne sont pas exclus par leur classe', () => {
  assert.match(source, /grabbedNode: node => enabled && \(!node\.isParent\(\) \|\| isCollapsed\(node\)\)/);
  assert.match(source, /newParentNode:\s*\(_grabbed,\s*sibling\)\s*=>\s*(?:sibling|\{[\s\S]*?return sibling;\s*\})/);
  assert.match(source, /dropSibling: /);
});
test('un seul moteur DaD, retour sur l interface et aucune mutation sémantique', () => {
  assert.match(editor, /onFeedback\(text, key, params\) \{ setHint\(text, key, params\); \}/);
  assert.doesNotMatch(source, /cy\.on\('grab'|cy\.on\('free'/);
  assert.doesNotMatch(source, /edgeType|composition/);
});
