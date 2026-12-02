import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  applyInterfaceLanguage
} from '../src/ui/language-controls.js';

test('I18N UI: all shell translation keys exist', async () => {
  const source = fs.readFileSync(
    new URL('../src/main.js', import.meta.url),
    'utf8'
  );

  const keys = [...source.matchAll(
    /data-i18n(?:-placeholder)?="([^"]+)"/g
  )].map(match => match[1]);

  assert.ok(keys.length >= 20);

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
        `Missing key: ${language}/${key}`
      );
    }
  }
});

test('I18N UI: language rendering preserves input value', async () => {
  const button = {
    dataset: {i18n: 'common.save'},
    textContent: ''
  };

  const input = {
    dataset: {
      i18nPlaceholder: 'shell.requirementPlaceholder'
    },
    placeholder: '',
    value: 'Unmodified user requirement'
  };

  const root = {
    querySelectorAll(selector) {
      if (selector === '[data-i18n]') return [button];
      if (selector === '[data-i18n-placeholder]') return [input];
      return [];
    }
  };

  const instance = createI18n();

  await instance.init({
    lng: 'fr',
    fallbackLng: 'fr',
    resources
  });

  applyInterfaceLanguage(root, instance.t.bind(instance));

  assert.equal(button.textContent, 'Enregistrer');

  await instance.changeLanguage('en');

  applyInterfaceLanguage(root, instance.t.bind(instance));

  assert.equal(button.textContent, 'Save');
  assert.equal(input.placeholder, 'E.g. The system shall...');
  assert.equal(input.value, 'Unmodified user requirement');
});

test('I18N UI: rendering does not reconstruct the graph', () => {
  const source = fs.readFileSync(
    new URL('../src/ui/language-controls.js', import.meta.url),
    'utf8'
  );

  assert.doesNotMatch(source, /\bcy\s*\./);
  assert.doesNotMatch(source, /\brefresh\s*\(/);
  assert.doesNotMatch(source, /\.innerHTML\s*=/);
  assert.doesNotMatch(source, /\.replaceChildren\s*\(/);
});
