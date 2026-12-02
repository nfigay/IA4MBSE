import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  createLocalizedMessage
} from '../src/i18n/localized-message.js';

const dragSource = fs.readFileSync(
  new URL(
    '../src/graph/compound-drag-drop.js',
    import.meta.url
  ),
  'utf8'
);

async function fixture() {
  const instance = createI18n();

  await instance.init({
    lng: 'fr',
    fallbackLng: false,
    resources,
    interpolation: {
      escapeValue: false
    }
  });

  return instance;
}

test('I18N DaD: all feedback keys exist in both languages', async () => {
  const keys = new Set(
    [...dragSource.matchAll(/'(dad\.[A-Za-z]+)'/g)]
      .map(match => match[1])
  );

  assert.equal(keys.size, 10);

  const instance = await fixture();

  for (const language of ['fr', 'en']) {
    await instance.changeLanguage(language);

    for (const key of keys) {
      assert.ok(instance.exists(key), language + '/' + key);
    }
  }
});

test('I18N DaD: containment feedback preserves identifiers', async () => {
  const instance = await fixture();
  const element = {textContent: ''};

  const message = createLocalizedMessage(
    element,
    instance.t.bind(instance)
  );

  message.set(
    'dad.entered',
    {nodeId: 'N-003', parentId: 'N-001'}
  );

  const before = message.getDescriptor();

  assert.equal(
    element.textContent,
    'DaD : N-003 contenu visuellement dans N-001.'
  );

  await instance.changeLanguage('en');

  message.render();

  assert.equal(
    element.textContent,
    'Drag and drop: N-003 visually contained in N-001.'
  );

  assert.deepEqual(
    message.getDescriptor(),
    before
  );
});

test('I18N DaD: root and missing target are translated', async () => {
  const instance = await fixture();

  await instance.changeLanguage('en');

  assert.equal(
    instance.t('dad.unchangedNoTarget', {
      nodeId: 'N-003'
    }),
    'Drag and drop unchanged: N-003; no target.'
  );

  assert.match(
    instance.t('dad.rootMismatch', {
      targetId: 'N-001'
    }),
    /remains at root level/
  );
});

test('I18N DaD: historical text remains first callback argument', () => {
  assert.match(
    dragSource,
    /onFeedback\?\.\(text, key, params\)/
  );

  assert.doesNotMatch(
    dragSource,
    /import.*i18next/
  );

  assert.doesNotMatch(
    dragSource,
    /import.*\/i18n\//
  );
});
