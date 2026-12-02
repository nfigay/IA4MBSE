export function createSymbolRegistry(definitions = {}) {
  const entries = new Map(Object.entries(definitions));
  return Object.freeze({
    get(id) {
      const item = entries.get(id);
      if (!item) return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="3"/></svg>';
      if (item.status !== 'proposed' && item.status !== 'verified') throw new Error('Statut symbole invalide');
      if (!/^<svg[\s>]/.test(item.svg) || /<script|on\w+\s*=|<foreignObject|<image|href\s*=/i.test(item.svg)) throw new Error('SVG non autorisé : ' + id);
      return item.svg;
    },
    describe(id) { return entries.has(id) ? {...entries.get(id)} : null; }
  });
}
