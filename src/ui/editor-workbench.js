// IA4MBSE_MAC37_SINGLE_DAD: interface w2ui pilotant exclusivement compoundDragAndDrop.
import { w2layout, w2toolbar } from 'w2ui';
import { initializeI18n, onLanguageChanged, t } from '../i18n/index.js';
import { applyInterfaceLanguage } from './language-controls.js';
import { localizePalette } from '../i18n/localize-palette.js';
import { createLocalizedMessage } from '../i18n/localized-message.js';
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
  const localized = localizePalette(
    paletteDefinition,
    candidateProfile.id,
    t
  );
  const groups = groupPaletteTools(localized, filter);
  return groups.map(group => '<fieldset class="ia-palette-fieldset"><legend>' + escapeHtml(group.label) + '</legend>'
    + group.tools.map(tool => '<button type="button" class="ia-tool" title="' + escapeHtml(tool.description || tool.label) + '" '
    + (tool.kind === 'node' ? 'data-node-type="' : 'data-edge-type="') + escapeHtml(tool.type) + '">'
    + '<span class="ia-symbol" aria-hidden="true">' + symbols.get(tool.symbolId) + '</span>'
    + '<span>' + escapeHtml(tool.label) + '</span></button>').join('')
    + '</fieldset>').join('') || '<p>' + escapeHtml(t('palette.noMatch', {defaultValue: 'Aucun outil correspondant.'})) + '</p>';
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
    + '<h3 data-i18n="editor.modelingPalette">Palette de modélisation</h3>'
    + '<div class="ia-warning" data-i18n="editor.profileWarning">Types candidats pour amorcer l’édition. Profil, symboles et contraintes UAF non encore validés.</div>'
    + '<label class="ia-filter-label"><span data-i18n="editor.filterTools">Filtrer les outils</span> <input id="ia-palette-filter" type="search" placeholder="Famille, type, nom…" data-i18n-placeholder="editor.filterPlaceholder"></label>'
    + '<div id="ia-palette-tools">' + renderPaletteTools() + '</div>'
    + '<div id="ia-action-hint" class="ia-hint">Sélectionner un outil pour créer un élément.</div>'
    + '<button type="button" class="ia-tool" id="ia-cancel" data-i18n="editor.cancelTool">Quitter l’outil actif</button></div>';
  const propsHTML = '<div class="ia-properties"><h3 data-i18n="editor.selectedProperties">Propriétés de l’élément sélectionné</h3><div id="ia-empty" data-i18n="workbench.selectionEmpty">Sélectionner un nœud ou une relation.</div>'
    + '<form id="ia-props" hidden><label>ID <input name="id" readonly></label><label><span data-i18n="editor.label">Libellé</span> <input name="label"></label>'
    + '<label id="ia-type-row"><span data-i18n="editor.nodeType">Type de nœud</span> <input name="type"></label><label id="ia-edge-row"><span data-i18n="editor.relationshipType">Type de relation</span> <input name="edgeType"></label>'
    + '<label id="ia-parent-row"><span data-i18n="editor.visualParent">Conteneur visuel (ID parent)</span> <input name="parent"></label>'
    + '<label><span data-i18n="editor.sourceReference">Référence source</span> <input name="sourceRef"></label>'
    + '<div class="ia-property-actions"><button type="submit" data-i18n="common.save">Enregistrer</button><button type="button" id="ia-delete" data-i18n="editor.deleteSelection">Supprimer sélection</button></div></form>'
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

  const hintMessage = createLocalizedMessage(hint, t);
  const propertyMessage = createLocalizedMessage(message, t);

  function setHint(text, key, params = {}) {
    if (key) hintMessage.set(key, params, text);
    else hintMessage.setRaw(text);
  }

  function setPropertyMessage(text, key, params = {}) {
    if (key) propertyMessage.set(key, params, text);
    else propertyMessage.setRaw(text);
  }

  hintMessage.set(
    'feedback.selectTool',
    {},
    'Sélectionner un outil pour créer un élément.'
  );
  const compoundDrag = installCompoundDragDrop(cy, {
    getElements,
    onFeedback(text, key, params) { setHint(text, key, params); },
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
          hintMessage.setFindings(problems, {
            prefixKey: 'feedback.containmentRejected',
            fallback: 'DaD refusé : '
          });
          return;
        }
        setModelElements(candidate);
        syncSelection(nodeId);
        setHint(
          parentId ? 'DaD direct : ' + nodeId + ' contenu dans ' + parentId
            : 'DaD : ' + nodeId + ' sorti de son conteneur.',
          parentId
            ? 'feedback.containmentEntered'
            : 'feedback.containmentExited',
          {nodeId, parentId}
        );
      } catch(error) {
        rollback();
        setHint(
          'DaD refusé : ' + error.message,
          'feedback.containmentRejected',
          {reason: error.message}
        );
        console.error('IA4MBSE DaD validation',error);
      }
    },
    onReject(error) {
      setElements(getElements());
      setHint(
        'Glisser-déposer refusé : ' + error.message,
        'feedback.dragRejected',
        {reason: error.message}
      );
    }
  });
  function clearTool() {
    activeNodeType = activeEdgeType = edgeSource = null;
    for (const button of palette.querySelectorAll('.ia-tool')) button.classList.remove('ia-active');
    setHint('Sélectionner un outil pour créer un élément.', 'feedback.selectTool');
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
    propertyMessage.clear();
  }
  function commit(candidate, selectId = selectionId) {
    const problems = validateElements(candidate);
    if (problems.length) {
      propertyMessage.setFindings(problems);
      return false;
    }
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
    if (source === target) { setPropertyMessage('Choisir deux nœuds distincts', 'feedback.distinctNodes'); return false; }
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
    setHint(
      'ArchiCG : éléments de type « ' + type + ' » masqués dans cette vue.',
      'feedback.typeHidden',
      {type}
    );
  });
  palette.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'ia-cancel') { clearTool(); return; }
    clearTool();
    button.classList.add('ia-active');
    if (button.dataset.nodeType) {
      activeNodeType = button.dataset.nodeType;
      setHint(
        'Cliquez dans le graphe pour positionner « ' + activeNodeType + ' », ou cliquez « Ajouter au centre ».',
        'feedback.placeNode',
        {type: activeNodeType}
      );
    }
    if (button.dataset.edgeType) {
      activeEdgeType = button.dataset.edgeType;
      setHint('Cliquez le nœud source, puis le nœud cible.', 'feedback.selectSourceTarget');
    }
  });
  cy.on('tap', 'node', event => {
    const id = event.target.id();
    if (activeEdgeType) {
      if (!edgeSource) { edgeSource = id; setHint('Source : ' + id + ' — sélectionner la cible.', 'feedback.sourceSelected', {id}); }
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
    if (commit(next)) setPropertyMessage('Propriétés enregistrées', 'feedback.propertiesSaved');
  });
  document.getElementById('ia-delete').addEventListener('click', () => {
    const current = getElements();
    const target = current.find(e => e.data?.id === selectionId);
    if (!target) return;
    const descendants = current.some(e => e.data?.parent === selectionId);
    if (descendants) { setPropertyMessage('Supprimer d’abord les éléments contenus.', 'feedback.deleteChildrenFirst'); return; }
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
      if (id === 'add-node') { if (activeNodeType) addNode(activeNodeType); else setHint('Choisir un type dans la palette ArchiCG adaptée.', 'feedback.chooseType'); }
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
        setHint('Glisser-déposer activé : déplacer un nœud simple dans un conteneur ou hors de celui-ci.', 'feedback.dragEnabled');
      }
      if (id === 'drag-disable') {
        compoundDrag.disable();
        setHint('Glisser-déposer de contenance désactivé : déplacement libre.', 'feedback.dragDisabled');
      }
      if (id === 'cancel') clearTool();
    }
  });
  toolbar.render(top);

  // IA4MBSE_MAC_I18N_09A
  // Update presentation only; preserve editor state.

  function renderLocalizedPalette() {
    const filter = palette.querySelector('#ia-palette-filter');
    const tools = palette.querySelector('#ia-palette-tools');

    if (!filter || !tools) return;

    tools.innerHTML = renderPaletteTools(filter.value);

    for (const button of tools.querySelectorAll('.ia-tool')) {
      const active =
        (activeNodeType !== null &&
          button.dataset.nodeType === activeNodeType) ||
        (activeEdgeType !== null &&
          button.dataset.edgeType === activeEdgeType);

      button.classList.toggle('ia-active', active);
    }
  }

  function renderWorkbenchLanguage() {
    renderLocalizedPalette();
    applyInterfaceLanguage(app);

    hintMessage.render();
    propertyMessage.render();

    const panelTitles = {
      left: 'workbench.palette',
      main: 'workbench.graph',
      right: 'workbench.requirements',
      bottom: 'workbench.properties'
    };

    for (const [panel, key] of Object.entries(panelTitles)) {
      const title = t(key);
      const config = layout.get(panel);

      if (config) config.title = title;

      const panelElement = document.getElementById(
        'layout_' + layout.name + '_panel_' + panel
      );

      const titleElement = panelElement?.querySelector(
        '.w2ui-panel-title'
      );

      if (titleElement) titleElement.textContent = title;
    }

    const toolbarKeys = {
      'add-node': 'editor.addNode',
      'fit': 'workbench.fit',
      'layout': 'workbench.layout',
      'compound-menu': 'editor.compoundGraph',
      'layout-menu': 'editor.layoutMenu',
      'cancel': 'editor.cancelTool'
    };

    const menuKeys = {
      'drag-enable': 'editor.dragEnable',
      'drag-disable': 'editor.dragDisable',
      'collapse-selected': 'editor.collapseSelected',
      'expand-selected': 'editor.expandSelected',
      'collapse-all': 'editor.collapseAll',
      'expand-all': 'editor.expandAll',
      'fcose-animated': 'editor.fcoseAnimated',
      'fcose-instant': 'editor.fcoseInstant'
    };

    for (const [id, key] of Object.entries(toolbarKeys)) {
      const item = toolbar.get(id);
      if (!item) continue;

      const options = { text: t(key) };

      if (Array.isArray(item.items)) {
        options.items = item.items.map(subItem => {
          const subKey = menuKeys[subItem.id];

          return subKey
            ? {...subItem, text: t(subKey)}
            : subItem;
        });
      }

      toolbar.set(id, options);
    }
  }

  onLanguageChanged(renderWorkbenchLanguage);

  initializeI18n()
    .then(renderWorkbenchLanguage)
    .catch(error => {
      console.error('Workbench i18n initialization failed', error);
    });
  window.addEventListener('resize', () => { layout.resize(); cy.resize(); });
  return {layout,toolbar,cy};
}
