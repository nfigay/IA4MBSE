import cytoscape from 'cytoscape';
import fcose from 'cytoscape-fcose';
import undoRedo from 'cytoscape-undo-redo';
import expandCollapse from 'cytoscape-expand-collapse';

let registered = false;
export function registerGraphExtensions() {
  if (registered) return;
  cytoscape.use(fcose);
  cytoscape.use(undoRedo);
  cytoscape.use(expandCollapse);
  registered = true;
}

export function installGraphExtensions(cy) {
  registerGraphExtensions();
  return cy.expandCollapse({
    undoable: true,
    edgeTypeInfo: "edgeType",
    layoutBy: null,
    fisheye: false,
    animate: true,
    cueEnabled: true,
    expandCollapseCuePosition:'top-left',
    expandCollapseCueSize:13
  });
}

export function runFcose(cy, {animated = true} = {}) {
  return cy.layout({
    name:'fcose', quality:'default', randomize:true,
    animate:animated, animationDuration:1100,
    animationEasing:'ease-out', fit:true, padding:48,
    nodeDimensionsIncludeLabels:true,
    idealEdgeLength:90, nodeRepulsion:node => 6000,
    packComponents:false
  }).run();
}
