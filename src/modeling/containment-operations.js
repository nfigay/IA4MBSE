/**
 * IA4MBSE — opérations de modèle distinctes (pas de contrôleur graphique).
 * data.parent exprime seulement la contenance graphique, jamais une composition métier.
 */
import { reparentNode } from './reparent-node.js';

function nodesById(elements) {
  return new Map(elements.filter(e => e?.data && e.data.source === undefined && e.data.target === undefined)
    .map(e => [e.data.id,e]));
}

export function containDirectly(elements, { grabbedId, targetId }) {
  if (!targetId || grabbedId === targetId) throw new Error('Cible de contenance invalide');
  return reparentNode(elements, {nodeId:grabbedId, parentId:targetId});
}

export function groupInNewContainer(elements, { childIds, container }) {
  if (!Array.isArray(elements) || !Array.isArray(childIds) || childIds.length < 2)
    throw new Error('Il faut au moins deux nœuds distincts');
  if (!container || typeof container !== 'object' || !container.data)
    throw new Error('Conteneur explicite requis (ID, type, label)');
  const {id,type,label}=container.data;
  if (![id,type,label].every(v => typeof v === 'string' && v.trim()))
    throw new Error('ID, type et label du conteneur requis');
  const ids = [...new Set(childIds)];
  if (ids.length !== childIds.length) throw new Error('Nœuds dupliqués');
  const nodes=nodesById(elements);
  if (nodes.has(id) || elements.some(e => e?.data?.id === id)) throw new Error('ID conteneur déjà utilisé');
  for(const childId of ids) if (!nodes.has(childId)) throw new Error('Enfant inexistant : '+childId);
  const parentIds = new Set(ids.map(childId => nodes.get(childId).data.parent || null));
  if (parentIds.size !== 1) throw new Error('Enfants de parents différents : regroupement refusé');
  // Refuser de regrouper simultanément ancêtre et descendant.
  for(const childId of ids) {
    let cursor = nodes.get(childId).data.parent || null;
    const seen=new Set();
    while(cursor && !seen.has(cursor)) {
      if(ids.includes(cursor)) throw new Error('Sélection imbriquée invalide');
      seen.add(cursor); cursor=nodes.get(cursor)?.data?.parent || null;
    }
  }
  const commonParent=[...parentIds][0];
  const freshContainer={group:'nodes',...container,data:{...container.data}};
  if(commonParent) freshContainer.data.parent=commonParent;
  else delete freshContainer.data.parent;
  let result=[...elements,freshContainer];
  for(const childId of ids) result=reparentNode(result,{nodeId:childId,parentId:id});
  return result;
}
