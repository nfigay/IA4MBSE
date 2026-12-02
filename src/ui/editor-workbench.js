// IA4MBSE_MAC37_SINGLE_DAD: interface w2ui pilotant exclusivement compoundDragAndDrop.
import { w2layout, w2toolbar } from 'w2ui';
import { snapshotGraphElements } from '../modeling/graph-snapshot.js';
import 'w2ui/w2ui-2.0.min.css';
import './editor-workbench.css';

import { createPaletteDefinition, groupPaletteTools } from '../modeling/palette-definition.js';
import { createMetamodelRegistry } from '../modeling/metamodel-registry.js';
import { createSymbolRegistry } from '../modeling/symbol-registry.js';
import { createModelingCommands } from '../modeling/modeling-commands.js';
import { candidateProfile } from '../profiles/candidate-profile.js';
import { applyProfileVisuals } from '../graph/profile-visuals.js';
import { installGraphExtensions, runFcose } from '../graph/graph-extensions.js';
import { installCompoundDragDrop } from '../graph/compound-drag-drop.js';
import { reparentNode } from '../modeling/reparent-node.js';
// IA4MBSE_MAC32_COMPOUND_DRAG_DROP

const metamodel = createMetamodelRegistry(candidateProfile);
const symbols = createSymbolRegistry(candidateProfile.symbols);
const paletteDefinition = createPaletteDefinition(candidateProfile, metamodel);
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function snapshotPositions(elements, cy) {
  const positions = new Map(
    cy.nodes().map(node => [node.id(), {...node.position()}])
  );
  return snapshotGraphElements(elements, positions);
}
function nextId(prefix, elements) {
  const ids = new Set(elements.map(e => e.data?.id));
  let i = 1;
  while (ids.has(prefix + '-' + String(i).padStart(3, '0'))) i++;
  return prefix + '-' + String(i).padStart(3, '0');
}

function renderPaletteTools(filter = '') {
  const groups = groupPaletteTools(paletteDefinition, filter);
  return groups.map(group => '<fieldset class="ia-palette-fieldset"><legend>' + escapeHtml(group.label) + '</legend>'
    + group.tools.map(tool => '<button type="button" class="ia-tool" title="' + escapeHtml(tool.description || tool.label) + '" '
    + (tool.kind === 'node' ? 'data-node-type="' : 'data-edge-type="') + escapeHtml(tool.type) + '">'
    + '<span class="ia-symbol" aria-hidden="true">' + symbols.get(tool.symbolId) + '</span>'
    + '<span>' + escapeHtml(tool.label) + '</span></button>').join('')
    + '</fieldset>').join('') || '<p>Aucun outil correspondant.</p>';
}

export function mountEditorWorkbench({ app, cy, getElements, setElements, setModelElements, validateElements }) {
  if (!app || !cy || document.getElementById('ia-workbench')) return;
  const oldMain = app.querySelector('main');
  const graphPanel = oldMain?.querySelector(':scope > .panel');
  const sidePanel = oldMain?.querySelector(':scope > .side');
  if (!oldMain || !graphPanel || !sidePanel) throw new Error('Interface initiale inattendue');

  const header = app.querySelector('header');
  if (header) header.classList.add('ia-editor-header');
  const top = document.createElement('div');
  top.id = 'ia-editor-toolbar';
  const host = document.createElement('div');
  host.id = 'ia-workbench';
  oldMain.before(top);
  oldMain.replaceWith(host);

  const paletteHTML = '<div id="ia-palette" class="ia-palette">'
    + '<h3>Palette de modélisation</h3>'
    + '<div class="ia-warning">Types candidats pour amorcer l’édition. Profil, symboles et contraintes UAF non encore validés.</div>'
    + '<label class="ia-filter-label">Filtrer les outils <input id="ia-palette-filter" type="search" placeholder="Famille, type, nom…"></label>'
    + '<div id="ia-palette-tools">' + renderPaletteTools() + '</div>'
    + '<div id="ia-action-hint" class="ia-hint">Sélectionner un outil pour créer un élément.</div>'
    + '<button type="button" class="ia-tool" id="ia-cancel">Quitter l’outil actif</button></div>';
  const propsHTML = '<div class="ia-properties"><h3>Propriétés de l’élément sélectionné</h3><div id="ia-empty">Sélectionner un nœud ou une relation.</div>'
    + '<form id="ia-props" hidden><label>ID <input name="id" readonly></label><label>Libellé <input name="label"></label>'
    + '<label id="ia-type-row">Type de nœud <input name="type"></label><label id="ia-edge-row">Type de relation <input name="edgeType"></label>'
    + '<label id="ia-parent-row">Conteneur visuel (ID parent) <input name="parent"></label>'
    + '<label>Référence source <input name="sourceRef"></label>'
    + '<div class="ia-property-actions"><button type="submit">Enregistrer</button><button type="button" id="ia-delete">Supprimer sélection</button></div></form>'
    + '<div id="ia-property-message" role="status"></div></div>';
  const layout = new w2layout({
    name: 'ia4mbse_editor_layout',
    box: host,
    padding: 2,
    panels: [
      {type: 'left', size: 235, minSize: 190, resizable: true, title: 'Palette'},
      {type: 'main', minSize: 360, title: 'Éditeur Cytoscape'},
      {type: 'right', size: 360, minSize: 270, resizable: true, title: 'Exigences et contrôles'},
      {type: 'bottom', size: 205, minSize: 140, resizable: true, title: 'Propriétés'}
    ],
    onResizing() { requestAnimationFrame(() => cy.resize()); },
    onResize() { requestAnimationFrame(() => cy.resize()); }
  });
  layout.html('left', paletteHTML);
  layout.html('main', '<div id="ia-graph-slot"></div>');
  layout.html('right', '<div id="ia-side-slot"></div>');
  layout.html('bottom', propsHTML);
  document.getElementById('ia-graph-slot')?.append(graphPanel);
  document.getElementById('ia-side-slot')?.append(sidePanel);
  graphPanel.classList.add('ia-graph-panel');
  sidePanel.classList.add('ia-sidebar');
  requestAnimationFrame(() => { cy.resize(); cy.fit(undefined, 25); });

  const commands = createModelingCommands({metamodel});
  applyProfileVisuals(cy, candidateProfile, symbols);
  const expandApi = installGraphExtensions(cy);
  const palette = document.getElementById('ia-palette');
  const hint = document.getElementById('ia-action-hint');
  const form = document.getElementById('ia-props');
  const empty = document.getElementById('ia-empty');
  const message = document.getElementById('ia-property-message');
  let activeNodeType = null;
  let activeEdgeType = null;
  let edgeSource = null;
  let selectionId = null;

  function setHint(text) { hint.textContent = text; }
  const compoundDrag = installCompoundDragDrop(cy, {
    getElements,
    onFeedback(text) { setHint(text); },
    onReparent({nodeId, parentId, previousParentId}) {
      // IA4MBSE_MAC40_DIRECT_CONTAINMENT: garder la vue générée par l'extension et l'état expand-collapse.
      const rollback = () => {
        const node = cy.$id(nodeId);
        if (node.nonempty()) node.move({parent: previousParentId || null});
      };
      try {
        const candidate = reparentNode(snapshotPositions(getElements(), cy), {nodeId, parentId});
        const problems = validateElements(candidate);
        if (problems.length) {
          rollback();
          setHint('DaD refusé : ' + problems.map(p => p.message).join('; '));
          return;
        }
        setModelElements(candidate);
        syncSelection(nodeId);
        setHint(parentId ? 'DaD direct : ' + nodeId + ' contenu dans ' + parentId
          : 'DaD : ' + nodeId + ' sorti de son conteneur.');
      } catch(error) {
        rollback();
        setHint('DaD refusé : ' + error.message);
        console.error('IA4MBSE DaD validation',error);
      }
    },
    onReject(error) {
      setElements(getElements());
      setHint('Glisser-déposer refusé : ' + error.message);
    }
  });
  function clearTool() {
    activeNodeType = activeEdgeType = edgeSource = null;
    for (const button of palette.querySelectorAll('.ia-tool')) button.classList.remove('ia-active');
    setHint('Sélectionner un outil pour créer un élément.');
  }
  function syncSelection(id) {
    selectionId = id;
    const item = getElements().find(e => e.data?.id === id);
    if (!item) { form.hidden = true; empty.hidden = false; return; }
    const d = item.data;
    const isEdge = d.source !== undefined && d.target !== undefined;
    form.hidden = false; empty.hidden = true;
    for (const name of ['id','label','type','edgeType','parent','sourceRef']) form.elements.namedItem(name).value = String(d[name] ?? '');
    document.getElementById('ia-type-row').hidden = isEdge;
    document.getElementById('ia-edge-row').hidden = !isEdge;
    document.getElementById('ia-parent-row').hidden = isEdge;
    message.textContent = '';
  }
  function commit(candidate, selectId = selectionId) {
    const problems = validateElements(candidate);
    if (problems.length) { message.textContent = problems.map(p => p.message).join('; '); return false; }
    setElements(candidate);
    requestAnimationFrame(() => {
      cy.resize();
      if (selectId) { cy.$id(selectId).select(); syncSelection(selectId); }
    });
    return true;
  }
  function addNode(type) {
    const original = getElements();
    const id = nextId('N', original);
    const pos = {x: cy.extent().x1 + cy.width() / (2 * cy.zoom()), y: cy.extent().y1 + cy.height() / (2 * cy.zoom())};
    const next = commands.createNode(snapshotPositions(original, cy), {id, type, label:type + ' ' + id, position:pos});
    return commit(next, id);
  }
  function addEdge(source, target, type) {
    if (source === target) { message.textContent = 'Choisir deux nœuds distincts'; return false; }
    const original = getElements();
    const id = nextId('E', original);
    const next = commands.createEdge(snapshotPositions(original, cy), {id, source, target, edgeType:type, label:type});
    return commit(next,id);
  }
  palette.querySelector('#ia-palette-filter').addEventListener('input', event => {
    palette.querySelector('#ia-palette-tools').innerHTML = renderPaletteTools(event.target.value);
    clearTool();
  });
  palette.addEventListener('dblclick', event => {
    if (!event.shiftKey) return;
    const button = event.target.closest('button[data-node-type],button[data-edge-type]');
    if (!button) return;
    const type = button.dataset.nodeType || button.dataset.edgeType;
    cy.elements().filter(el => el.data('type') === type || el.data('edgeType') === type).style('display', 'none');
    setHint('ArchiCG : éléments de type « ' + type + ' » masqués dans cette vue.');
  });
  palette.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'ia-cancel') { clearTool(); return; }
    clearTool();
    button.classList.add('ia-active');
    if (button.dataset.nodeType) {
      activeNodeType = button.dataset.nodeType;
      setHint('Cliquez dans le graphe pour positionner « ' + activeNodeType + ' », ou cliquez « Ajouter au centre ».');
    }
    if (button.dataset.edgeType) {
      activeEdgeType = button.dataset.edgeType;
      setHint('Cliquez le nœud source, puis le nœud cible.');
    }
  });
  cy.on('tap', 'node', event => {
    const id = event.target.id();
    if (activeEdgeType) {
      if (!edgeSource) { edgeSource = id; setHint('Source : ' + id + ' — sélectionner la cible.'); }
      else { addEdge(edgeSource, id, activeEdgeType); clearTool(); }
    } else syncSelection(id);
  });
  cy.on('tap', 'edge', event => { if (!activeEdgeType) syncSelection(event.target.id()); });
  cy.on('tap', event => {
    if (event.target !== cy) return;
    if (activeNodeType) {
      const original = getElements();
      const id = nextId('N', original);
      const next = commands.createNode(snapshotPositions(original,cy), {id,label:activeNodeType+' '+id,type:activeNodeType,position:event.position});
      commit(next,id);
      clearTool();
    } else if (!activeEdgeType) syncSelection(null);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const current = getElements();
    const item = current.find(e => e.data?.id === selectionId);
    if (!item) return;
    const edge = item.data.source !== undefined && item.data.target !== undefined;
    const next = snapshotPositions(current, cy).map(e => {
      if (e.data.id !== selectionId) return e;
      const d = {...e.data};
      d.label = form.elements.namedItem('label').value.trim();
      if (edge) d.edgeType = form.elements.namedItem('edgeType').value.trim();
      else {
        d.type = form.elements.namedItem('type').value.trim();
        const parent = form.elements.namedItem('parent').value.trim();
        if (parent) d.parent = parent; else delete d.parent;
      }
      const sourceRef = form.elements.namedItem('sourceRef').value.trim();
      if (sourceRef) d.sourceRef = sourceRef; else delete d.sourceRef;
      return {...e,data:d};
    });
    if (commit(next)) message.textContent = 'Propriétés enregistrées';
  });
  document.getElementById('ia-delete').addEventListener('click', () => {
    const current = getElements();
    const target = current.find(e => e.data?.id === selectionId);
    if (!target) return;
    const descendants = current.some(e => e.data?.parent === selectionId);
    if (descendants) { message.textContent = 'Supprimer d’abord les éléments contenus.'; return; }
    const next = snapshotPositions(current,cy).filter(e => e.data.id !== selectionId && e.data.source !== selectionId && e.data.target !== selectionId);
    if (commit(next, null)) syncSelection(null);
  });

  const toolbar = new w2toolbar({
    name: 'ia4mbse_editor_toolbar',
    items: [
      {type:'button',id:'add-node',text:'Ajouter un nœud'},
      {type:'button',id:'fit',text:'Cadrer'},
      {type:'button',id:'layout',text:'Réorganiser'},
      {type:'menu',id:'compound-menu',text:'Graphe composite',items:[
        {id:'drag-enable',text:'Activer glisser-déposer'},
        {id:'drag-disable',text:'Désactiver glisser-déposer'},
        {type:'break'},
        {id:'collapse-selected',text:'Replier sélection'},
        {id:'expand-selected',text:'Déplier sélection'},
        {id:'collapse-all',text:'Tout replier'},
        {id:'expand-all',text:'Tout déplier'}
      ]},
      {type:'menu',id:'layout-menu',text:'Disposition',items:[
        {id:'fcose-animated',text:'fCoSE animé'},
        {id:'fcose-instant',text:'fCoSE sans animation'}
      ]},
      {type:'button',id:'cancel',text:'Quitter outil actif'}
    ],
    onClick(event) {
      const id = event.detail?.subItem?.id || event.subItem?.id || String(event.target).split(':').pop();
      if (id === 'add-node') { if (activeNodeType) addNode(activeNodeType); else setHint('Choisir un type dans la palette ArchiCG adaptée.'); }
      if (id === 'fit') cy.fit(undefined, 30);
      if (id === 'layout') cy.layout({name:'breadthfirst',directed:true,padding:40}).run();
      if (id === 'fcose-animated') runFcose(cy,{animated:true});
      if (id === 'fcose-instant') runFcose(cy,{animated:false});
      if (id === 'collapse-selected') expandApi.collapse(cy.nodes(':selected'));
      if (id === 'expand-selected') expandApi.expand(cy.nodes(':selected'));
      if (id === 'collapse-all') expandApi.collapseAll();
      if (id === 'expand-all') expandApi.expandAll();
      if (id === 'drag-enable') {
        compoundDrag.enable();
        setHint('Glisser-déposer activé : déplacer un nœud simple dans un conteneur ou hors de celui-ci.');
      }
      if (id === 'drag-disable') {
        compoundDrag.disable();
        setHint('Glisser-déposer de contenance désactivé : déplacement libre.');
      }
      if (id === 'cancel') clearTool();
    }
  });
  toolbar.render(top);
  window.addEventListener('resize', () => { layout.resize(); cy.resize(); });
  return {layout,toolbar,cy};
}
