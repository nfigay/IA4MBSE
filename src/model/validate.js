// Contrôles structurels uniquement ; PAS une validation normative UAF.
export function validateElements(elements) {
  if (!Array.isArray(elements)) return [{ code: 'INVALID_COLLECTION', message: 'Éléments absents' }];
  const findings = [];
  const ids = new Set();
  const nodes = new Map();
  const edges = [];
  elements.forEach((element, index) => {
    const d = element?.data;
    if (!d || typeof d.id !== 'string' || !d.id.trim()) {
      findings.push({ code: 'MISSING_ID', message: `Élément ${index} sans identifiant` }); return;
    }
    if (ids.has(d.id)) findings.push({ code: 'DUPLICATE_ID', message: `Identifiant dupliqué : ${d.id}` });
    ids.add(d.id);
    const isEdge = d.source != null || d.target != null || element.group === 'edges';
    if (isEdge) {
      edges.push(d);
      if (typeof d.edgeType !== 'string' || !d.edgeType.trim()) findings.push({ code: 'MISSING_EDGE_TYPE', message: `Type d’arc absent : ${d.id}` });
      if (typeof d.source !== 'string' || !d.source.trim() || typeof d.target !== 'string' || !d.target.trim()) findings.push({ code: 'INVALID_EDGE', message: `Arc incomplet : ${d.id}` });
    } else {
      if (!nodes.has(d.id)) nodes.set(d.id, d);
      if (typeof d.type !== 'string' || !d.type.trim()) findings.push({ code: 'MISSING_NODE_TYPE', message: `Type de nœud absent : ${d.id}` });
    }
  });
  for (const d of edges) {
    if (!nodes.has(d.source)) findings.push({ code: 'MISSING_SOURCE', message: `Source introuvable : ${d.id} → ${d.source}` });
    if (!nodes.has(d.target)) findings.push({ code: 'MISSING_TARGET', message: `Cible introuvable : ${d.id} → ${d.target}` });
  }
  for (const d of nodes.values()) {
    if (d.parent == null) continue;
    if (!nodes.has(d.parent)) findings.push({ code: 'MISSING_PARENT', message: `Parent introuvable : ${d.id} → ${d.parent}` });
    const visited = new Set([d.id]);
    let current = d;
    while (current?.parent != null && nodes.has(current.parent)) {
      if (visited.has(current.parent)) {
        findings.push({ code: 'PARENT_CYCLE', message: `Cycle de parenté : ${d.id}` }); break;
      }
      visited.add(current.parent);
      current = nodes.get(current.parent);
    }
  }
  return findings;
}
