import i18next from 'i18next';

import fr from './locales/fr.json' with { type: 'json' };
import en from './locales/en.json' with { type: 'json' };

import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  normalizeLanguage,
  readLanguage,
  writeLanguage
} from './language-preferences.js';

export const resources = {
  fr: { translation: fr },
  en: { translation: en }
};

function getStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createI18n() {
  return i18next.createInstance();
}

export const i18n = createI18n();

let initialization;

export async function initializeI18n({
  storage = getStorage(),
  browserLanguage = globalThis.navigator?.language
} = {}) {
  if (!initialization) {
    initialization = i18n.init({
      lng: readLanguage(storage, browserLanguage),
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: SUPPORTED_LANGUAGES,
      resources,
      interpolation: {
        escapeValue: false
      }
    }).catch(error => {
      initialization = undefined;
      throw error;
    });
  }

  await initialization;
  return i18n;
}

export function t(key, options) {
  return i18n.t(key, options);
}

export function getLanguage() {
  return i18n.resolvedLanguage
    || i18n.language
    || DEFAULT_LANGUAGE;
}

export async function setLanguage(
  language,
  storage = getStorage()
) {
  await initializeI18n({ storage });

  const normalized = normalizeLanguage(language);

  await i18n.changeLanguage(normalized);
  writeLanguage(storage, normalized);

  return getLanguage();
}

export function onLanguageChanged(callback) {
  i18n.on('languageChanged', callback);

  return () => i18n.off('languageChanged', callback);
}
