import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  createLocalizedMessage
} from '../src/i18n/localized-message.js';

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

  return {instance, element, message};
}

test('I18N feedback: message rerendered after language change', async () => {
  const {instance, element, message} = await fixture();

  message.set(
    'feedback.propertiesSaved'
  );

  assert.equal(
    element.textContent,
    'Propriétés enregistrées.'
  );

  await instance.changeLanguage('en');

  message.render();

  assert.equal(
    element.textContent,
    'Properties saved.'
  );
});

test('I18N feedback: semantic parameters remain invariant', async () => {
  const {instance, element, message} = await fixture();

  const params = {
    nodeId: 'N-003',
    parentId: 'N-001'
  };

  message.set(
    'feedback.containmentEntered',
    params
  );

  const before = message.getDescriptor();

  await instance.changeLanguage('en');

  message.render();

  assert.equal(
    element.textContent,
    'Direct drag and drop: N-003 contained in N-001.'
  );

  assert.deepEqual(
    message.getDescriptor(),
    before
  );
});

test('I18N feedback: raw technical messages are preserved', async () => {
  const {instance, element, message} = await fixture();

  message.setRaw('PLUGIN_ERROR_42');

  await instance.changeLanguage('en');

  message.render();

  assert.equal(
    element.textContent,
    'PLUGIN_ERROR_42'
  );
});

test('I18N feedback: cleared messages remain empty', async () => {
  const {instance, element, message} = await fixture();

  message.set('feedback.propertiesSaved');

  message.clear();

  await instance.changeLanguage('en');

  message.render();

  assert.equal(element.textContent, '');
});
