import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  validateElements
} from '../src/model/validate.js';

import {
  formatFinding,
  translateFinding
} from '../src/i18n/format-finding.js';

async function fixture(language = 'fr') {
  const instance = createI18n();

  await instance.init({
    lng: language,
    fallbackLng: false,
    resources,
    interpolation: {
      escapeValue: false
    }
  });

  return instance;
}

test('I18N validation: all validator codes have translations', async () => {
  const source = fs.readFileSync(
    new URL('../src/model/validate.js', import.meta.url),
    'utf8'
  );

  const codes = new Set(
    [...source.matchAll(/code:\s*'([A-Z_]+)'/g)]
      .map(match => match[1])
  );

  assert.equal(codes.size, 10);

  for (const language of ['fr', 'en']) {
    const instance = await fixture(language);

    for (const code of codes) {
      assert.ok(
        instance.exists(`validation.${code}`),
        `${language}: ${code}`
      );
    }
  }
});

test('I18N validation: findings include stable parameters', () => {
  const findings = validateElements([
    {
      data: {
        id: 'N-003',
        type: 'Function',
        parent: 'N-009'
      }
    }
  ]);

  const finding = findings.find(
    p => p.code === 'MISSING_PARENT'
  );

  assert.ok(finding);

  assert.deepEqual(finding.params, {
    id: 'N-003',
    parentId: 'N-009'
  });

  assert.equal(
    finding.message,
    'Parent introuvable : N-003 → N-009'
  );
});

test('I18N validation: findings remain invariant across languages', async () => {
  const instance = await fixture('fr');

  const model = [{
    data: {
      id: 'N-003',
      type: 'Function',
      parent: 'N-009'
    }
  }];

  const original = JSON.stringify(model);
  const findings = validateElements(model);
  const before = structuredClone(findings);

  const fr = formatFinding(
    findings[0],
    instance.t.bind(instance)
  );

  await instance.changeLanguage('en');

  const en = formatFinding(
    findings[0],
    instance.t.bind(instance)
  );

  assert.equal(
    fr,
    '[MISSING_PARENT] Parent introuvable : N-003 → N-009'
  );

  assert.equal(
    en,
    '[MISSING_PARENT] Parent not found: N-003 → N-009'
  );

  assert.deepEqual(findings, before);
  assert.deepEqual(validateElements(model), before);
  assert.equal(JSON.stringify(model), original);
});

test('I18N validation: unknown diagnostic preserves raw message', async () => {
  const instance = await fixture('en');

  const finding = {
    code: 'EXTERNAL_ERROR',
    message: 'Original diagnostic'
  };

  assert.equal(
    translateFinding(
      finding,
      instance.t.bind(instance)
    ),
    'Original diagnostic'
  );
});

test('I18N validation: rendering does not reconstruct the graph', () => {
  const source = fs.readFileSync(
    new URL('../src/main.js', import.meta.url),
    'utf8'
  );

  const start = source.indexOf(
    'function renderStructuralFindings()'
  );

  const end = source.indexOf(
    'onLanguageChanged(renderStructuralFindings)',
    start
  );

  assert.ok(start >= 0);
  assert.ok(end > start);

  const renderer = source.slice(start, end);

  assert.doesNotMatch(renderer, /\bcy\s*\./);
  assert.doesNotMatch(renderer, /\brefresh\s*\(/);
  assert.doesNotMatch(renderer, /\bvalidateElements\s*\(/);
  assert.doesNotMatch(renderer, /\.innerHTML\s*=/);
});
