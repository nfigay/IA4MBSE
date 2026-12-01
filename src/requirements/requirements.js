export function listRequirements(elements) {
  return elements.filter(e => e?.data?.type === 'Requirement' && e.data.source == null).map(e => e.data);
}
export function addCandidateRequirement(elements, {label, sourceRef}) {
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Texte requis');
  if (typeof sourceRef !== 'string' || !sourceRef.trim()) throw new TypeError('Référence source requise');
  const existing = new Set(elements.map(e => e?.data?.id));
  let id;
  do { id = `req-${crypto.randomUUID()}`; } while (existing.has(id));
  return [...elements, { data: { id, label: label.trim(), type: 'Requirement', sourceRef: sourceRef.trim(), status: 'candidate' } }];
}
