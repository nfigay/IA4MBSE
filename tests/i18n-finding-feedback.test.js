import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  createLocalizedMessage
} from '../src/i18n/localized-message.js';

import {
  validateElements
} from '../src/model/validate.js';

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

  const element = {textContent: ''};

  const message = createLocalizedMessage(
    element,
    instance.t.bind(instance)
  );

  const findings = validateElements([
    {
      data: {
        id: 'N-003',
        type: 'Function',
        parent: 'N-009'
      }
    }
  ]);

  return {instance, element, message, findings};
}

test('I18N findings: displayed anomaly follows language', async () => {
  const {
    instance,
    element,
    message,
    findings
  } = await fixture();

  message.setFindings(findings);

  assert.equal(
    element.textContent,
    '[MISSING_PARENT] Parent introuvable : N-003 → N-009'
  );

  await instance.changeLanguage('en');

  message.render();

  assert.equal(
    element.textContent,
    '[MISSING_PARENT] Parent not found: N-003 → N-009'
  );
});

test('I18N findings: translated rejection preserves diagnostic', async () => {
  const {
    instance,
    element,
    message,
    findings
  } = await fixture();

  message.setFindings(findings, {
    prefixKey: 'feedback.containmentRejected',
    fallback: 'DaD refusé : '
  });

  const before = message.getDescriptor();

  assert.match(
    element.textContent,
    /^DaD refusé/
  );

  await instance.changeLanguage('en');

  message.render();

  assert.equal(
    element.textContent,
    'Containment rejected: [MISSING_PARENT] Parent not found: N-003 → N-009'
  );

  assert.deepEqual(
    message.getDescriptor(),
    before
  );
});

test('I18N findings: snapshot and clearing are independent', async () => {
  const {
    instance,
    element,
    message,
    findings
  } = await fixture();

  message.setFindings(findings);

  findings[0].params.id = 'CHANGED';

  await instance.changeLanguage('en');

  message.render();

  assert.match(element.textContent, /N-003/);
  assert.doesNotMatch(element.textContent, /CHANGED/);

  message.clear();

  await instance.changeLanguage('fr');

  message.render();

  assert.equal(element.textContent, '');
});
