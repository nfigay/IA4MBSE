export const LANGUAGE_STORAGE_KEY = 'ia4mbse.language';

export const DEFAULT_LANGUAGE = 'fr';

export const SUPPORTED_LANGUAGES = Object.freeze([
  'fr',
  'en'
]);

export function normalizeLanguage(value) {
  const language = String(value ?? '')
    .toLowerCase()
    .split(/[-_]/)[0];

  return SUPPORTED_LANGUAGES.includes(language)
    ? language
    : DEFAULT_LANGUAGE;
}

export function readLanguage(storage, browserLanguage) {
  try {
    const saved = storage?.getItem(LANGUAGE_STORAGE_KEY);
    if (saved) return normalizeLanguage(saved);
  } catch {
    // Storage may be unavailable.
  }

  return normalizeLanguage(browserLanguage);
}

export function writeLanguage(storage, language) {
  const normalized = normalizeLanguage(language);

  try {
    storage?.setItem(LANGUAGE_STORAGE_KEY, normalized);
  } catch {
    // Language switching remains available.
  }

  return normalized;
}
