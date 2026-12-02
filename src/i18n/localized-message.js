import { formatFindings } from './format-finding.js';

export function createLocalizedMessage(element, translate) {
  let current = {
    kind: 'raw',
    text: element.textContent || ''
  };

  function render() {
    if (current.kind === 'translated') {
      element.textContent = translate(
        current.key,
        {
          ...current.params,
          defaultValue: current.fallback
        }
      ) ?? current.fallback;
    } else if (current.kind === 'findings') {
      const reason = formatFindings(
        current.findings,
        translate,
        '; '
      );

      element.textContent = current.prefixKey
        ? translate(current.prefixKey, {
            reason,
            defaultValue: current.fallback + reason
          })
        : reason;
    } else {
      element.textContent = current.text;
    }
  }

  function set(key, params = {}, fallback = key) {
    current = {
      kind: 'translated',
      key,
      params: {...params},
      fallback
    };

    render();
  }

  function setRaw(text) {
    current = {
      kind: 'raw',
      text: String(text ?? '')
    };

    render();
  }

  function setFindings(
    findings,
    {
      prefixKey = null,
      fallback = ''
    } = {}
  ) {
    current = {
      kind: 'findings',
      findings: structuredClone(findings),
      prefixKey,
      fallback
    };

    render();
  }

  function clear() {
    setRaw('');
  }

  function getDescriptor() {
    return structuredClone(current);
  }

  return {
    set,
    setRaw,
    setFindings,
    clear,
    render,
    getDescriptor
  };
}
