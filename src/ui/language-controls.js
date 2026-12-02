import {
  initializeI18n,
  getLanguage,
  setLanguage,
  onLanguageChanged,
  t
} from '../i18n/index.js';

export function applyInterfaceLanguage(root, translate = t) {
  for (const element of root.querySelectorAll('[data-i18n]')) {
    // A translated text leaf must never destroy child controls.
    if (element.children?.length > 0) continue;

    element.textContent = translate(element.dataset.i18n);
  }

  for (const element of root.querySelectorAll('[data-i18n-placeholder]')) {
    element.placeholder = translate(
      element.dataset.i18nPlaceholder
    );
  }
}

export async function mountLanguageControls(root) {
  await initializeI18n();

  const header = root.querySelector('header');

  if (!header) {
    throw new Error('Application header not found');
  }

  if (header.querySelector('#ia-language-select')) {
    return;
  }

  const container = document.createElement('label');
  container.id = 'ia-language-control';

  const caption = document.createElement('span');
  caption.dataset.i18n = 'app.language';

  const select = document.createElement('select');
  select.id = 'ia-language-select';

  const languages = [
    ['fr', 'Français'],
    ['en', 'English']
  ];

  for (const [value, name] of languages) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = name;
    select.append(option);
  }

  container.style.display = 'inline-flex';
  container.style.alignItems = 'center';
  container.style.gap = '0.5rem';

  container.append(caption, select);
  header.append(container);

  function renderLanguage() {
    const language = getLanguage();

    document.documentElement.lang = language;
    select.value = language;

    applyInterfaceLanguage(root);
  }

  const unsubscribe = onLanguageChanged(renderLanguage);

  async function handleChange() {
    select.disabled = true;

    try {
      await setLanguage(select.value);
    } catch (error) {
      console.error('Language change failed', error);
    } finally {
      select.value = getLanguage();
      select.disabled = false;
    }
  }

  select.addEventListener('change', handleChange);

  renderLanguage();

  return {
    destroy() {
      unsubscribe();
      select.removeEventListener('change', handleChange);
      container.remove();
    }
  };
}
