
import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshotGraphElements } from
  '../src/modeling/graph-snapshot.js';

test('snapshot sans DOM ni références circulaires', () => {
  const dom = {nodeType: 1, tagName: 'DIV'};
  const data = {
    id: 'n1',
    type: 'Function',
    parent: 'container',
    custom: {sourceRef: 'TEST', nested: ['a', 'b']},
    pluginDom: dom
  };
  data.loop = data;

  const result = snapshotGraphElements(
    [{group: 'nodes', data}],
    new Map([['n1', {x: 25, y: 50}]])
  );

  assert.equal(result[0].data.type, 'Function');
  assert.equal(result[0].data.parent, 'container');
  assert.equal(result[0].data.custom.sourceRef, 'TEST');
  assert.equal(result[0].data.pluginDom, undefined);
  assert.equal(result[0].data.loop, undefined);
  assert.deepEqual(result[0].position, {x: 25, y: 50});
  assert.doesNotThrow(() => structuredClone(result));
});

test('les arcs conservent edgeType et leurs extrémités', () => {
  const result = snapshotGraphElements([{
    group: 'edges',
    data: {
      id: 'e1',
      source: 'n1',
      target: 'n2',
      edgeType: 'composition'
    }
  }]);

  assert.equal(result[0].data.edgeType, 'composition');
  assert.equal(result[0].data.source, 'n1');
  assert.equal(result[0].data.target, 'n2');
});
