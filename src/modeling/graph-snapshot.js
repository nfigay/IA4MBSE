
function clean(value, ancestors = new WeakSet()) {
  if (value === null || typeof value === 'string' ||
      typeof value === 'boolean') return value;

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }

  if (!value || typeof value !== 'object') return undefined;

  if (typeof value.nodeType === 'number' ||
      typeof value.ownerDocument === 'object' ||
      (typeof value.id === 'function' &&
       typeof value.data === 'function')) {
    return undefined;
  }

  if (ancestors.has(value)) return undefined;

  const prototype = Object.getPrototypeOf(value);
  if (!Array.isArray(value) &&
      prototype !== Object.prototype && prototype !== null) {
    return undefined;
  }

  ancestors.add(value);
  let result;

  if (Array.isArray(value)) {
    result = value.map(v => clean(v, ancestors))
      .filter(v => v !== undefined);
  } else {
    result = {};
    for (const [key, item] of Object.entries(value)) {
      if (['__proto__', 'constructor', 'prototype'].includes(key)) continue;
      const cleaned = clean(item, ancestors);
      if (cleaned !== undefined) result[key] = cleaned;
    }
  }

  ancestors.delete(value);
  return result;
}

export function snapshotGraphElements(elements, positions = new Map()) {
  return elements.map(item => {
    const data = clean(item.data);
    if (!data || typeof data.id !== 'string') {
      throw new Error('Élément sans identifiant de modèle valide');
    }

    const result = {
      group: item.group ||
        (data.source !== undefined && data.target !== undefined
          ? 'edges' : 'nodes'),
      data
    };

    if (result.group === 'nodes') {
      const position = positions.get(data.id) ?? item.position;
      const sanitizedPosition = clean(position);
      if (sanitizedPosition &&
          Number.isFinite(sanitizedPosition.x) &&
          Number.isFinite(sanitizedPosition.y)) {
        result.position = {
          x: sanitizedPosition.x,
          y: sanitizedPosition.y
        };
      }
    }

    return result;
  });
}
