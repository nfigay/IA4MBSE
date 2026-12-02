import './ui/styles.css';
import { demoElements } from './model/demo.js';
import { normalizeElements } from './model/import.js';
import { validateElements } from './model/validate.js';
import { listRequirements, addCandidateRequirement } from './requirements/requirements.js';
import { createGraph } from './graph/create-graph.js';
import { checkLocalService } from './api/local-service.js';

const app = document.querySelector('#app');
app.innerHTML = `
<header><div><h1>IA4MBSE <small>— Engineering workbench V0.1</small></h1><small>Graphe composite • exigences candidates • contrôles déterministes</small></div><div id="mode" class="small"></div></header>
<main><section class="panel"><h2>Architecture candidate — visualisation Cytoscape</h2><div class="toolbar"><button id="demo">Recharger la démo</button><button id="fit">Cadrer</button><button id="layout">Réorganiser</button><button id="export">Exporter JSON</button><label class="filelike" for="import">Importer JSON</label><input id="import" type="file" accept=".json,application/json" style="display:none"/></div><div id="graph"></div><footer>Les conteneurs Cytoscape ne prouvent pas à eux seuls une relation métier de composition. Types d'exemple non normatifs UAF.</footer></section>
<div class="side"><section class="panel"><h2>Exigences candidates</h2><div class="body"><ul id="requirements"></ul><form id="add"><label for="req-label">Nouvelle exigence (texte de travail)</label><input id="req-label" required placeholder="Ex. Le système doit..."/><label for="req-source">Référence source exacte</label><input id="req-source" required placeholder="Document, version, section..."/><button type="submit">Ajouter comme candidate</button></form></div></section><section class="panel"><h2>Sélection / propriétés</h2><div class="body"><pre id="selected" class="status">Sélectionner un nœud ou un arc</pre></div></section><section class="panel"><h2>Contrôles structurels</h2><div class="body"><div id="findings" class="status"></div><p class="small">Vérifie IDs, types, extrémités d'arcs et parenté. Ne vérifie pas la conformité UAF.</p></div></section><section class="panel"><h2>Service Node.js</h2><div class="body"><div id="service" class="status">Diagnostic en cours...</div><p class="small">Le LLM est désactivé dans cette version : aucune clé ni document transmis.</p></div></section></div></main>`;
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
let cy = createGraph($('#graph'), elements, data => { $('#selected').textContent = data ? inspectGraphData(data) : 'Sélectionner un nœud ou un arc'; });
function refresh({layout = true} = {}) {
  const problems = validateElements(elements);
  $('#findings').textContent = problems.length ? problems.map(p => `[${p.code}] ${p.message}`).join('\n') : '✓ Aucun problème structurel détecté';
  const reqs = listRequirements(elements);
  $('#requirements').replaceChildren();
  for (const r of reqs) {
    const li = document.createElement('li');
    const strong = document.createElement('strong'); strong.textContent = r.label;
    const detail = document.createElement('div'); detail.className = 'small'; detail.textContent = `Source : ${r.sourceRef || 'non renseignée'} · ${r.status || 'non qualifié'}`;
    li.append(strong, detail); $('#requirements').append(li);
  }
  cy.elements().remove();
  // Cytoscape rejette les graphes structurellement invalides : on conserve le signal sans planter l'UI.
  try { cy.add(elements); if (layout) cy.layout({ name: 'breadthfirst', directed: true, padding: 40 }).run(); else cy.fit(undefined, 30); }
  catch (error) { $('#findings').textContent += `\nAffichage impossible : ${error.message}`; }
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
    if (problems.length) throw new Error(problems.map(p => p.message).join('; '));
    elements = candidate; refresh();
  } catch (error) { alert(`Import refusé : ${error.message}`); }
  finally { event.target.value = ''; }
});
$('#add').addEventListener('submit', event => {
  event.preventDefault();
  try {
    elements = addCandidateRequirement(elements, {label: $('#req-label').value, sourceRef: $('#req-source').value});
    $('#add').reset(); refresh();
  } catch (error) { alert(error.message); }
});
$('#mode').textContent = location.port === '8787' ? 'Mode local' : 'Mode navigateur autonome';
checkLocalService().then(info => { $('#service').textContent = JSON.stringify(info, null, 2); }).catch(error => { $('#service').textContent = `Indisponible : ${error.message}`; });
refresh();

// IA4MBSE_MAC21_ARCHICG_PALETTE
import('./ui/editor-workbench.js').then(({mountEditorWorkbench}) => {
  mountEditorWorkbench({ app, cy, getElements: () => elements, setElements: next => { elements = next; refresh({layout:false}); }, setModelElements: next => { elements = next; }, validateElements });
}).catch(error => { console.error('IA4MBSE editor initialization failed', error); alert('Initialisation éditeur w2ui impossible : ' + error.message); });
