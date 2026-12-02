/**
 * IA4MBSE — Reparentage visuel immutable (convention ArchiCG data.parent).
 * Ne crée jamais de relation métier de composition.
 */
export function reparentNode(elements, { nodeId, parentId = null } = {}) {
  if (!Array.isArray(elements)) throw new TypeError('elements doit être un tableau');
  const nodes = new Map(elements
    .filter(e => e?.data && e.data.source === undefined && e.data.target === undefined)
    .map(e => [e.data.id, e]));
  const child = nodes.get(nodeId);
  if (!child) throw new Error('Nœud absent : ' + nodeId);
  if (parentId !== null && parentId !== undefined && parentId !== '') {
    if (!nodes.has(parentId)) throw new Error('Conteneur absent : ' + parentId);
    if (parentId === nodeId) throw new Error('Un nœud ne peut pas se contenir');
    const visited = new Set([nodeId]);
    let cursor = parentId;
    while (cursor) {
      if (visited.has(cursor)) throw new Error('Cycle de contenance interdit');
      visited.add(cursor);
      cursor = nodes.get(cursor)?.data?.parent || null;
    }
  }
  const result = structuredClone(elements);
  const updated = result.find(e => e.data?.id === nodeId);
  if (!parentId) delete updated.data.parent;
  else updated.data.parent = parentId;
  return result;
}
