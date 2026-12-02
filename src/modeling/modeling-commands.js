export function createModelingCommands({metamodel}) {
  function ids(elements) { return new Set(elements.map(e => e.data?.id)); }
  return Object.freeze({
    createNode(elements, {id,type,label,position,parent}) {
      if (!metamodel.getNode(type)) throw new Error('Type de nœud inconnu : '+type);
      if (!id || ids(elements).has(id)) throw new Error('Identifiant de nœud invalide ou dupliqué');
      if (parent && !elements.some(e => e.data?.id===parent && e.group !== 'edges')) throw new Error('Parent absent');
      return [...structuredClone(elements), {group:'nodes',data:{id,type,label:label || type,...(parent?{parent}:{})},position:position || {x:0,y:0}}];
    },
    createEdge(elements, {id,source,target,edgeType,label}) {
      if (!metamodel.getEdge(edgeType)) throw new Error('Type de relation inconnu : '+edgeType);
      if (!id || ids(elements).has(id)) throw new Error('Identifiant de relation invalide ou dupliqué');
      if (!elements.some(e => e.data?.id===source && e.group!=='edges') || !elements.some(e => e.data?.id===target && e.group!=='edges')) throw new Error('Extrémité absente');
      return [...structuredClone(elements),{group:'edges',data:{id,source,target,edgeType,label:label || edgeType}}];
    }
  });
}
