import './ui/styles.css';
import { mountLanguageControls } from './ui/language-controls.js';
import { t, onLanguageChanged } from './i18n/index.js';
import { formatFinding, formatFindings } from './i18n/format-finding.js';
import { createLocalizedMessage } from './i18n/localized-message.js';
import {
  formatRequirementDetail,
  formatServiceInfo,
  formatRequirementError
} from './i18n/shell-presentation.js';
import { demoElements } from './model/demo.js';
import { normalizeElements } from './model/import.js';
import { validateElements } from './model/validate.js';
import { listRequirements, addCandidateRequirement } from './requirements/requirements.js';
import { createGraph } from './graph/create-graph.js';
import { checkLocalService } from './api/local-service.js';

const app = document.querySelector('#app');
app.innerHTML = `
<header><div><h1>IA4MBSE <small data-i18n="shell.subtitle">— Engineering workbench V0.1</small></h1><small data-i18n="shell.description">Graphe composite • exigences candidates • contrôles déterministes</small></div><div id="mode" class="small"></div></header>
<main><section class="panel"><h2 data-i18n="shell.architecture">Architecture candidate — visualisation Cytoscape</h2><div class="toolbar"><button id="demo" data-i18n="shell.reloadDemo">Recharger la démo</button><button id="fit" data-i18n="workbench.fit">Cadrer</button><button id="layout" data-i18n="workbench.layout">Réorganiser</button><button id="export" data-i18n="shell.exportJson">Exporter JSON</button><label class="filelike" for="import" data-i18n="shell.importJson">Importer JSON</label><input id="import" type="file" accept=".json,application/json" style="display:none"/></div><div id="graph"></div><footer data-i18n="shell.graphWarning">Les conteneurs Cytoscape ne prouvent pas à eux seuls une relation métier de composition. Types d'exemple non normatifs UAF.</footer></section>
<div class="side"><section class="panel"><h2 data-i18n="shell.requirements">Exigences candidates</h2><div class="body"><ul id="requirements"></ul><form id="add"><label for="req-label" data-i18n="shell.newRequirement">Nouvelle exigence (texte de travail)</label><input id="req-label" required placeholder="Ex. Le système doit..." data-i18n-placeholder="shell.requirementPlaceholder"/><label for="req-source" data-i18n="shell.sourceReference">Référence source exacte</label><input id="req-source" required placeholder="Document, version, section..." data-i18n-placeholder="shell.sourcePlaceholder"/><button type="submit" data-i18n="shell.addRequirement">Ajouter comme candidate</button></form></div></section><section class="panel"><h2 data-i18n="shell.selection">Sélection / propriétés</h2><div class="body"><pre id="selected" class="status">Sélectionner un nœud ou un arc</pre></div></section><section class="panel"><h2 data-i18n="shell.structuralChecks">Contrôles structurels</h2><div class="body"><div id="findings" class="status"></div><p class="small" data-i18n="shell.validationScope">Vérifie IDs, types, extrémités d'arcs et parenté. Ne vérifie pas la conformité UAF.</p></div></section><section class="panel"><h2 data-i18n="shell.nodeService">Service Node.js</h2><div class="body"><div id="service" class="status">Diagnostic en cours...</div><p class="small" data-i18n="shell.llmDisabled">Le LLM est désactivé dans cette version : aucune clé ni document transmis.</p></div></section></div></main>`;
const $ = selector => document.querySelector(selector);

function inspectGraphData(data) {
  const visited = new WeakSet();

  return JSON.stringify(data, (key, value) => {
    if (typeof value === 'function') {
      return '[Function]';
    }

    if (value && typeof value === 'object') {
      if (
        typeof value.id === 'function' &&
        typeof value.data === 'function'
      ) {
        return '[Cytoscape element: ' + value.id() + ']';
      }

      if (visited.has(value)) {
        return '[Circular/reference]';
      }

      visited.add(value);
    }

    return value;
  }, 2);
}

let elements = structuredClone(demoElements);
// IA4MBSE_MAC_I18N_11C2
const selectionMessage = createLocalizedMessage($('#selected'), t);
const serviceMessage = createLocalizedMessage($('#service'), t);

let serviceInfo = null;

selectionMessage.set(
  'workbench.selectionEmpty',
  {},
  'Sélectionner un nœud ou un arc'
);

serviceMessage.set(
  'runtime.diagnosticPending',
  {},
  'Diagnostic en cours...'
);

let cy = createGraph($('#graph'), elements, data => {
  if (data) {
    selectionMessage.setRaw(inspectGraphData(data));
  } else {
    selectionMessage.set('workbench.selectionEmpty');
  }
});
// IA4MBSE_MAC_I18N_11B
let displayedFindings = [];
let graphDisplayError = null;

function renderStructuralFindings() {
  const text = displayedFindings.length
    ? displayedFindings.map(p => formatFinding(p, t)).join('\n')
    : t('validation.noProblems', {
        defaultValue: '✓ Aucun problème structurel détecté'
      });

  $('#findings').textContent = text;

  if (graphDisplayError !== null) {
    $('#findings').textContent += '\n' + t(
      'validation.displayError',
      {
        reason: graphDisplayError,
        defaultValue: 'Affichage impossible : ' + graphDisplayError
      }
    );
  }
}

onLanguageChanged(renderStructuralFindings);

function renderRequirements() {
    const reqs = listRequirements(elements);

    $('#requirements').replaceChildren();

    for (const r of reqs) {
      const li = document.createElement('li');

      const strong = document.createElement('strong');
      strong.textContent = r.label;

      const detail = document.createElement('div');
      detail.className = 'small';
      detail.textContent = formatRequirementDetail(r, t);

      li.append(strong, detail);
      $('#requirements').append(li);
    }
  }

function renderShellLanguage() {
  selectionMessage.render();

  if (serviceInfo !== null) {
    serviceMessage.setRaw(formatServiceInfo(serviceInfo, t));
  } else {
    serviceMessage.render();
  }

  renderRequirements();
}

onLanguageChanged(renderShellLanguage);

function refresh({layout = true} = {}) {
  const problems = validateElements(elements);
  displayedFindings = problems;
  graphDisplayError = null;
  renderStructuralFindings();
  renderRequirements();
  cy.elements().remove();
  // Cytoscape rejette les graphes structurellement invalides : on conserve le signal sans planter l'UI.
  try { cy.add(elements); if (layout) cy.layout({ name: 'breadthfirst', directed: true, padding: 40 }).run(); else cy.fit(undefined, 30); }
  catch (error) {
    graphDisplayError = error.message;
    renderStructuralFindings();
  }
}
$('#demo').addEventListener('click', () => { elements = structuredClone(demoElements); refresh(); });
$('#fit').addEventListener('click', () => cy.fit(undefined, 35));
$('#layout').addEventListener('click', () => cy.layout({ name: 'breadthfirst', directed: true, padding: 40 }).run());
$('#export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ schema: 'ia4mbse.elements.v0.1', elements }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'IA4MBSE_graph.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#import').addEventListener('change', async event => {
  const file = event.target.files?.[0]; if (!file) return;
  try {
    const candidate = normalizeElements(JSON.parse(await file.text()));
    const problems = validateElements(candidate);
    if (problems.length) {
      alert(t('runtime.importRejected', {
        reason: formatFindings(problems, t, '; '),
        defaultValue: 'Import refusé'
      }));
      return;
    }
    elements = candidate; refresh();
  } catch (error) {
    alert(t('runtime.importRejected', {
      reason: error.message,
      defaultValue: 'Import refusé : ' + error.message
    }));
  }
  finally { event.target.value = ''; }
});
$('#add').addEventListener('submit', event => {
  event.preventDefault();
  try {
    elements = addCandidateRequirement(elements, {label: $('#req-label').value, sourceRef: $('#req-source').value});
    $('#add').reset(); refresh();
  } catch (error) {
    alert(formatRequirementError(error, t));
  }
});
$('#mode').textContent = location.port === '8787' ? 'Mode local' : 'Mode navigateur autonome';
checkLocalService()
  .then(info => {
    serviceInfo = info;
    serviceMessage.setRaw(formatServiceInfo(info, t));
  })
  .catch(error => {
    serviceInfo = null;

    serviceMessage.set(
      'runtime.serviceUnavailable',
      {reason: error.message},
      'Indisponible : ' + error.message
    );
  });
refresh();

// IA4MBSE_MAC_I18N_08
$('#mode').dataset.i18n = location.port === '8787'
  ? 'app.localMode'
  : 'app.browserMode';

mountLanguageControls(app).catch(error => {
  console.error('IA4MBSE i18n initialization failed', error);
});

// IA4MBSE_MAC21_ARCHICG_PALETTE
import('./ui/editor-workbench.js').then(({mountEditorWorkbench}) => {
  mountEditorWorkbench({ app, cy, getElements: () => elements, setElements: next => { elements = next; refresh({layout:false}); }, setModelElements: next => { elements = next; }, validateElements });
}).catch(error => { console.error('IA4MBSE editor initialization failed', error); alert(t('runtime.editorInitializationFailed', {
    reason: error.message,
    defaultValue: 'Initialisation éditeur w2ui impossible : ' + error.message
  })); });
