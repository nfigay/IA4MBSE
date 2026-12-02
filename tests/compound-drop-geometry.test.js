import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseCompoundDropTarget, pointInRect } from '../src/modeling/compound-drop-geometry.js';
const outer = {id:'outer',bounds:{x1:0,y1:0,x2:400,y2:400}};
const inner = {id:'inner',bounds:{x1:100,y1:100,x2:200,y2:200}};
test('la cible la plus précise est choisie dans une composition imbriquée', () => {
  assert.equal(chooseCompoundDropTarget({x:150,y:150},[outer,inner]),'inner');
});
test('un conteneur ne peut pas être déposé dans son descendant', () => {
  assert.equal(chooseCompoundDropTarget({x:150,y:150},[outer,inner], new Set(['inner'])),'outer');
});
test('hors des cibles, le dépôt propose un retour à la racine', () => {
  assert.equal(chooseCompoundDropTarget({x:500,y:500},[outer,inner]),null);
  assert.equal(pointInRect({x:500,y:500}, outer.bounds),false);
});
