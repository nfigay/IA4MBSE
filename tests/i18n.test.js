import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeLanguage,
  readLanguage,
  writeLanguage,
  LANGUAGE_STORAGE_KEY
} from '../src/i18n/language-preferences.js';

import {
  resources,
  createI18n,
  initializeI18n,
  t,
  getLanguage,
  setLanguage,
  onLanguageChanged
} from '../src/i18n/index.js';

function memoryStorage() {
  const values = new Map();

  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
}

function leafKeys(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    return typeof value === 'object' && value !== null
      ? leafKeys(value, path)
      : [path];
  }).sort();
}

test('I18N: language normalization', () => {
  assert.equal(normalizeLanguage('fr-FR'), 'fr');
  assert.equal(normalizeLanguage('en-GB'), 'en');
  assert.equal(normalizeLanguage('en-US'), 'en');
  assert.equal(normalizeLanguage('xx'), 'fr');
});

test('I18N: language persistence', () => {
  const storage = memoryStorage();

  assert.equal(readLanguage(storage, 'en-GB'), 'en');

  writeLanguage(storage, 'fr-FR');

  assert.equal(storage.getItem(LANGUAGE_STORAGE_KEY), 'fr');
  assert.equal(readLanguage(storage, 'en'), 'fr');
});

test('I18N: unavailable storage is tolerated', () => {
  const storage = {
    getItem() { throw new Error('Unavailable'); },
    setItem() { throw new Error('Unavailable'); }
  };

  assert.equal(readLanguage(storage, 'en'), 'en');
  assert.equal(writeLanguage(storage, 'en'), 'en');
});

test('I18N: translation dictionary parity', () => {
  assert.deepEqual(
    leafKeys(resources.fr.translation),
    leafKeys(resources.en.translation)
  );
});

test('I18N: isolated translation instance', async () => {
  const instance = createI18n();

  await instance.init({
    lng: 'en',
    fallbackLng: 'fr',
    resources
  });

  assert.equal(instance.t('common.save'), 'Save');

  await instance.changeLanguage('fr');

  assert.equal(instance.t('common.save'), 'Enregistrer');
});

test('I18N: translation and interpolation', async () => {
  const storage = memoryStorage();

  await initializeI18n({
    storage,
    browserLanguage: 'fr'
  });

  await setLanguage('en', storage);

  assert.equal(getLanguage(), 'en');
  assert.equal(t('common.save'), 'Save');

  assert.equal(
    t('workbench.selectedElement', { id: 'N-001' }),
    'Element N-001 selected'
  );

  assert.equal(storage.getItem(LANGUAGE_STORAGE_KEY), 'en');
});

test('I18N: dynamic language notification', async () => {
  const storage = memoryStorage();
  const events = [];

  await initializeI18n({ storage });
  await setLanguage('en', storage);

  const unsubscribe = onLanguageChanged(
    language => events.push(language)
  );

  await setLanguage('fr', storage);
  assert.equal(t('common.save'), 'Enregistrer');

  await setLanguage('en', storage);
  assert.equal(t('common.save'), 'Save');

  assert.deepEqual(events, ['fr', 'en']);

  unsubscribe();
  await setLanguage('fr', storage);

  assert.deepEqual(events, ['fr', 'en']);
});
