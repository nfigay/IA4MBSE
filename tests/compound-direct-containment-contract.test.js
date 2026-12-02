import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const drag=fs.readFileSync(new URL('../src/graph/compound-drag-drop.js',import.meta.url),'utf8');
const main=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const editor=fs.readFileSync(new URL('../src/ui/editor-workbench.js',import.meta.url),'utf8');
test('DaD direct sans créer de conteneur supplémentaire',()=>{
  assert.match(drag,/newParentNode:\s*\(_grabbed,\s*sibling\)\s*=>\s*(?:sibling|\{[\s\S]*?return sibling;\s*\})/);
  assert.match(drag,/dropSibling:/);
  assert.match(drag,/const onDrop = \(event, dropTarget, dropSibling\)/);
  assert.doesNotMatch(drag,/newParentNode:.*=>\s*\(\{\}\)/);
});
test('déposer ne reconstruit pas la vue et conserve expand-collapse',()=>{
  assert.match(main,/setModelElements: next => \{ elements = next; \}/);
  assert.match(editor,/setModelElements\(candidate\)/);
  const block=editor.split('onReparent({nodeId, parentId, previousParentId}) {')[1]?.split('onReject')[0];
  assert.ok(block);
  assert.doesNotMatch(block,/commit\(|setElements\(|refresh\(|expand\(/);
});
