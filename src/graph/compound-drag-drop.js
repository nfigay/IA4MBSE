// IA4MBSE_MAC38_DAD_RUNTIME: synchronisation APRÈS la mutation du plugin, et déplacement des composites repliés lorsqu'ils deviennent des feuilles Cytoscape.
/**
 * IA4MBSE — une seule interaction de contenance: cytoscape-compound-drag-and-drop.
 * Les changements produits par le plugin sont propagés au modèle canonique
 * après la fin du cycle d'événements, avant rafraîchissement du graphe.
 */
import cytoscape from 'cytoscape';
import compoundDragAndDrop from '../vendor/compound-drag-and-drop-ia4mbse.js';

let registered = false;
export function registerCompoundDragDrop() {
  if (!registered) {
    cytoscape.use(compoundDragAndDrop);
    registered = true;
  }
}

export function installCompoundDragDrop(cy, { getElements, onReparent, onReject, onFeedback } = {}) {
  if (typeof getElements !== 'function' || typeof onReparent !== 'function') {
    throw new TypeError('getElements et onReparent requis');
  }
  registerCompoundDragDrop();
  let enabled = true;
  let destroyed = false;
  // IA4MBSE_MAC41_SIBLING_OBSERVABILITY: trace mémoire locale, jamais envoyée sur le réseau.
  const trace = [];
  const traceEvent = (phase, details = {}) => {
    const entry = { phase, ...details };
    trace.push(entry);
    if (trace.length > 80) trace.shift();
    // Visible dans DevTools : copy(JSON.stringify(window.IA4MBSE_DAD_TRACE, null, 2))
    if (typeof window !== 'undefined') window.IA4MBSE_DAD_TRACE = trace;
    console.info('[IA4MBSE DaD]', entry);
  };
  const originalParents = new Map();
  const pending = new Set();
  const report = (text, key, params = {}) => {
    if (!destroyed) onFeedback?.(text, key, params);
  };
  const canonicalParent = id => {
    const item = getElements().find(e => e?.data?.id === id);
    return item?.data?.parent || null;
  };
  const isCollapsed = node => node.hasClass('cy-expand-collapse-collapsed-node');

  const cdnd = cy.compoundDragAndDrop({
    // Un composite replié n'a normalement plus d'enfants dans la vue Cytoscape.
    // Ne pas l'exclure en raison de sa classe de repli, contrairement à MAC-37.
    grabbedNode: node => enabled && (!node.isParent() || isCollapsed(node)),
    dropTarget: (target, grabbed) => enabled && target.isParent()
      && target.id() !== grabbed.id() && !isCollapsed(target),
    // Le plugin permet de transformer un nœud racine simple en parent.
    dropSibling: (sibling, grabbed) => {
      const valid = enabled && sibling.isNode() && !sibling.isParent()
        && sibling.parent().empty() && sibling.id() !== grabbed.id()
        && !isCollapsed(sibling);
      traceEvent('dropSibling-candidate', {
        grabbed:grabbed.id(), sibling:sibling.id(), accepted:valid,
        siblingParent:sibling.parent().id() || null,
        siblingIsParent:sibling.isParent(), siblingCollapsed:isCollapsed(sibling)
      });
      return valid;
    },
    // IA4MBSE_MAC40_DIRECT_CONTAINMENT: utiliser la cible existante, pas un troisième nœud.
    newParentNode: (_grabbed, sibling) => {
      traceEvent('newParentNode', {grabbed:_grabbed.id(), sibling:sibling.id()});
      return sibling;
    },
    boundingBoxOptions: { includeOverlays:false, includeLabels:true },
    overThreshold: 16,
    outThreshold: 12
  });

  const onGrab = event => {
    const id = event.target.id();
    traceEvent('cdndgrab', {node:id, parent:event.target.parent().id() || null});
    originalParents.set(id, canonicalParent(id));
    report(
      'DaD : déplacement de ' + id + ' en cours.',
      'dad.moving',
      {nodeId: id}
    );
  };
  const onOver = (event, target, sibling) => {
    const candidate = sibling?.nonempty?.() ? sibling : target;
    traceEvent('cdndover', {grabbed:event.target.id(), target:target?.id?.() || null,
      sibling:sibling?.id?.() || null});
    if (candidate?.nonempty?.()) {
      report(
        'DaD : cible détectée ' + candidate.id() + ' — relâcher pour contenir.',
        'dad.targetDetected',
        {targetId: candidate.id()}
      );
    }
  };
  const onDrop = (event, dropTarget, dropSibling) => {
    const id = event.target.id();
    traceEvent('cdnddrop', {grabbed:id, target:dropTarget?.id?.() || null,
      sibling:dropSibling?.id?.() || null});
    const hoveredSiblingId = dropSibling?.nonempty?.() ? dropSibling.id() : null;
    const dropTargetId = dropTarget?.nonempty?.() ? dropTarget.id() : null;
    const before = originalParents.has(id) ? originalParents.get(id) : canonicalParent(id);
    originalParents.delete(id);
    // Le plugin peut encore travailler dans le même cycle d'événements.
    // Ne jamais appeler setElements()/refresh() depuis cdnddrop lui-même.
    const task = { id };
    pending.add(task);
    setTimeout(() => {
      pending.delete(task);
      if (destroyed || !enabled) return;
      try {
        const node = cy.$id(id);
        if (node.empty()) throw new Error('Nœud déplacé absent de la vue après DaD : ' + id);
        const after = node.parent().id() || null;
        traceEvent('parent-after-plugin', {grabbed:id, before, after});
        if (hoveredSiblingId && after !== hoveredSiblingId) {
          report(
            'DaD : dépôt sur ' + hoveredSiblingId + ' détecté, mais parent réel=' + (after || '(racine)') + '. Aucune modification forcée.',
            after ? 'dad.parentMismatch' : 'dad.rootMismatch',
            {targetId: hoveredSiblingId, parentId: after}
          );
        }
        if (after === before) {
          report(
            'DaD sans changement : ' + id + '; cible=' + (hoveredSiblingId || dropTargetId || '(aucune)') + '.',
            hoveredSiblingId || dropTargetId
              ? 'dad.unchanged'
              : 'dad.unchangedNoTarget',
            {nodeId: id, targetId: hoveredSiblingId || dropTargetId}
          );
          return;
        }
        // L'extension a déjà effectué la modification visuelle : pas de .move() ici.
        onReparent({ nodeId:id, parentId:after, previousParentId:before });
        report(
          after
            ? 'DaD : ' + id + ' contenu visuellement dans ' + after + '.'
            : 'DaD : ' + id + ' sorti de son conteneur.',
          after ? 'dad.entered' : 'dad.exited',
          {nodeId: id, parentId: after}
        );
      } catch(error) {
        onReject?.(error);
      }
    }, 0);
  };
  cy.on('cdndgrab', 'node', onGrab);
  cy.on('cdndover', 'node', onOver);
  cy.on('cdnddrop', 'node', onDrop);
  cy.style().append([
    {selector:'node.cdnd-drop-target',style:{'border-width':5,'border-color':'#15905d','border-style':'dashed'}},
    {selector:'node.cdnd-drop-sibling',style:{'border-width':5,'border-color':'#15905d','border-style':'dashed'}},
    {selector:'node.cdnd-grabbed-node',style:{'border-width':3,'border-color':'#c77c20'}}
  ]).update();

  return Object.freeze({
    enable() { enabled=true; cdnd.enable(); report(
      'DaD actif : déposer un nœud simple sur un nœud ou dans un conteneur.',
      'dad.enabled'
    ); },
    disable() { enabled=false; cdnd.disable(); originalParents.clear(); report('DaD désactivé.', 'dad.disabled'); },
    isEnabled() { return enabled; },
    destroy() {
      destroyed=true;
      enabled=false;
      originalParents.clear();
      pending.clear();
      cy.off('cdndgrab', 'node', onGrab);
      cy.off('cdndover', 'node', onOver);
      cy.off('cdnddrop', 'node', onDrop);
      cdnd.destroy();
    }
  });
}
