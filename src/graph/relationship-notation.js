// MAC-31 — Shared relationship endpoint notation for palette SVG and Cytoscape.
// Candidate visual conventions; NOT a verified UAF notation profile.
export const relationshipNotation = Object.freeze({
  association: Object.freeze({ line: 'solid', source: 'none', target: 'none' }),
  trace: Object.freeze({ line: 'dashed', source: 'none', target: 'vee' }),
  composition: Object.freeze({ line: 'solid', source: 'diamond', sourceFill: 'filled', target: 'none' }),
  dependency: Object.freeze({ line: 'dashed', source: 'none', target: 'triangle' })
});
export function relationshipStyle(type, override = {}) {
  const def = relationshipNotation[type];
  if (!def) throw new Error('Type de relation non défini : ' + type);
  return {
    'line-style': def.line,
    'source-arrow-shape': def.source,
    'source-arrow-fill': def.sourceFill || 'filled',
    'target-arrow-shape': def.target,
    ...override
  };
}
function endpoint(shape, x, atSource, fill) {
  if (shape === 'none') return '';
  if (shape === 'diamond') {
    const pts = atSource ? `${x},16 ${x+5},11 ${x+10},16 ${x+5},21` : `${x},16 ${x-5},11 ${x-10},16 ${x-5},21`;
    return `<polygon points="${pts}" fill="${fill === 'filled' ? '#244b6b' : 'none'}" stroke="#244b6b" stroke-width="1.7"/>`;
  }
  if (shape === 'triangle' || shape === 'vee') {
    const d = atSource ? `M${x+7} 11 L${x} 16 L${x+7} 21` : `M${x-7} 11 L${x} 16 L${x-7} 21`;
    return `<path d="${d}${shape === 'triangle' ? 'Z' : ''}" fill="${shape === 'triangle' ? '#244b6b' : 'none'}" stroke="#244b6b" stroke-width="1.7"/>`;
  }
  return '';
}
export function relationshipSymbolSvg(type) {
  const def = relationshipNotation[type];
  if (!def) throw new Error('Type de relation non défini : ' + type);
  const dashed = def.line === 'dashed' ? 'stroke-dasharray="4 3"' : '';
  const start = def.source === 'diamond' ? 13 : 3;
  const end = def.target === 'none' ? 29 : 26;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M${start} 16H${end}" fill="none" stroke="#244b6b" stroke-width="1.8" ${dashed}/>${endpoint(def.source, 3, true, def.sourceFill)}${endpoint(def.target, 29, false, 'filled')}</svg>`;
}
