import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  formatRequirementDetail,
  formatServiceInfo,
  formatRequirementError
} from '../src/i18n/shell-presentation.js';

import {
  applyInterfaceLanguage
} from '../src/ui/language-controls.js';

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

test('I18N shell: requirement presentation preserves model data', async () => {
  const instance = await fixture();

  const requirement = {
    id: 'REQ-001',
    label: 'Texte original',
    sourceRef: 'Document A, section 4',
    status: 'candidate'
  };

  const before = structuredClone(requirement);
  const translate = instance.t.bind(instance);

  assert.equal(
    formatRequirementDetail(requirement, translate),
    'Source : Document A, section 4 · candidate'
  );

  await instance.changeLanguage('en');

  assert.equal(
    formatRequirementDetail(requirement, translate),
    'Source: Document A, section 4 · candidate'
  );

  assert.deepEqual(requirement, before);
});

test('I18N shell: missing requirement fields are translated', async () => {
  const instance = await fixture();

  await instance.changeLanguage('en');

  assert.equal(
    formatRequirementDetail({}, instance.t.bind(instance)),
    'Source: not provided · not qualified'
  );
});

test('I18N shell: service presentation preserves diagnostics', async () => {
  const instance = await fixture();

  const info = {
    status: 'unavailable',
    reason: 'GitHub Pages : service local non connecté (mode navigateur autonome)'
  };

  const before = structuredClone(info);
  const translate = instance.t.bind(instance);

  await instance.changeLanguage('en');

  assert.equal(
    formatServiceInfo(info, translate),
    'Unavailable: Local service not connected (standalone browser mode)'
  );

  assert.deepEqual(info, before);

  const technical = {
    status: 'ok',
    version: '0.2.0'
  };

  assert.equal(
    formatServiceInfo(technical, translate),
    JSON.stringify(technical, null, 2)
  );
});

test('I18N shell: known requirement errors translated, unknown errors preserved', async () => {
  const instance = await fixture();

  await instance.changeLanguage('en');

  const translate = instance.t.bind(instance);

  assert.equal(
    formatRequirementError(
      new Error('Texte requis'),
      translate
    ),
    'Requirement text is required'
  );

  assert.equal(
    formatRequirementError(
      new Error('External technical error'),
      translate
    ),
    'External technical error'
  );
});

test('I18N shell: translated containers cannot destroy child controls', () => {
  const container = {
    children: [{value: 'Pending user input'}],
    dataset: {i18n: 'common.save'},
    get textContent() {return 'Original';},
    set textContent(value) {
      throw new Error('Destructive translation attempted');
    }
  };

  const leaf = {
    children: [],
    dataset: {i18n: 'common.save'},
    textContent: ''
  };

  const root = {
    querySelectorAll(selector) {
      return selector === '[data-i18n]'
        ? [container, leaf]
        : [];
    }
  };

  applyInterfaceLanguage(root, () => 'Save');

  assert.equal(leaf.textContent, 'Save');
  assert.equal(
    container.children[0].value,
    'Pending user input'
  );

  const source = fs.readFileSync(
    new URL('../src/main.js', import.meta.url),
    'utf8'
  );

  const start = source.indexOf(
    'function renderShellLanguage()'
  );

  const end = source.indexOf(
    'onLanguageChanged(renderShellLanguage)',
    start
  );

  assert.ok(start >= 0);
  assert.ok(end > start);

  const renderer = source.slice(start, end);

  assert.doesNotMatch(renderer, /\brefresh\s*\(/);
  assert.doesNotMatch(renderer, /\bcy\s*\./);
});
