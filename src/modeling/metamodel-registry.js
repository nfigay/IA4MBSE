export function createMetamodelRegistry(profile) {
  if (!profile || !Array.isArray(profile.nodes) || !Array.isArray(profile.edges)) throw new TypeError('Profil invalide');
  const nodes = new Map(profile.nodes.map(t => [t.id, Object.freeze({...t})]));
  const edges = new Map(profile.edges.map(t => [t.id, Object.freeze({...t})]));
  if (nodes.size !== profile.nodes.length || edges.size !== profile.edges.length) throw new Error('Types dupliqués');
  return Object.freeze({
    id:profile.id,
    getNode:id => nodes.get(id) || null,
    getEdge:id => edges.get(id) || null,
    nodeTypes: () => [...nodes.values()],
    edgeTypes: () => [...edges.values()]
  });
}
