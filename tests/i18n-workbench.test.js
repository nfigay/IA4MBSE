import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

const source = fs.readFileSync(
  new URL('../src/ui/editor-workbench.js', import.meta.url),
  'utf8'
);

test('I18N workbench: translation keys exist in both languages', async () => {
  const keys = new Set([
    ...source.matchAll(
      /data-i18n(?:-placeholder)?="([^"]+)"/g
    )
  ].map(match => match[1]));

  for (const match of source.matchAll(
    /'(editor\.[A-Za-z]+|workbench\.[A-Za-z]+)'/g
  )) {
    keys.add(match[1]);
  }

  assert.ok(keys.size >= 25);

  const instance = createI18n();

  await instance.init({
    lng: 'fr',
    fallbackLng: false,
    resources
  });

  for (const language of ['fr', 'en']) {
    await instance.changeLanguage(language);

    for (const key of keys) {
      assert.ok(
        instance.exists(key),
        `Missing translation: ${language}/${key}`
      );
    }
  }
});

test('I18N workbench: renderer does not invoke model operations', () => {
  const start = source.indexOf(
    'function renderWorkbenchLanguage()'
  );

  const end = source.indexOf(
    'onLanguageChanged(renderWorkbenchLanguage)',
    start
  );

  assert.ok(start >= 0);
  assert.ok(end > start);

  const renderer = source.slice(start, end);

  assert.doesNotMatch(renderer, /\bcy\s*\./);
  assert.doesNotMatch(renderer, /\bcommit\s*\(/);
  assert.doesNotMatch(renderer, /\bclearTool\s*\(/);
  assert.doesNotMatch(renderer, /\bsyncSelection\s*\(/);
  assert.doesNotMatch(renderer, /\bsetElements\s*\(/);
  assert.doesNotMatch(renderer, /\bsetModelElements\s*\(/);
  assert.doesNotMatch(renderer, /\blayout\.(?:html|refresh|set)\s*\(/);
  assert.doesNotMatch(renderer, /\.innerHTML\s*=/);
});

test('I18N workbench: property inputs remain outside translated spans', () => {
  assert.doesNotMatch(
    source,
    /<label[^>]*data-i18n=/
  );

  for (const field of [
    'label',
    'type',
    'edgeType',
    'parent',
    'sourceRef'
  ]) {
    assert.ok(source.includes(`name="${field}"`));
  }
});
