import cytoscape from 'cytoscape';
export function createGraph(container, elements, onSelect) {
  const cy = cytoscape({
    container,
    elements,
    style: [
      { selector: 'node', style: { 'background-color': '#3b79a5', 'label': 'data(label)', 'color': '#152637', 'font-size': 11, 'text-wrap': 'wrap', 'text-max-width': 118, 'text-valign': 'bottom', 'text-margin-y': 6, 'width': 62, 'height': 42, 'border-color': '#173f60', 'border-width': 1 } },
      { selector: ':parent', style: { 'background-color': '#cde4ee', 'background-opacity': 0.26, 'border-color': '#4283a6', 'border-width': 2, 'padding': 28, 'text-valign': 'top', 'font-weight': 600 } },
      { selector: 'node[type="Requirement"]', style: { 'background-color': '#e5b968', 'shape': 'round-rectangle', 'width': 95, 'height': 45 } },
      { selector: 'edge', style: { 'width': 2, 'line-color': '#8495a5', 'target-arrow-color': '#8495a5', 'target-arrow-shape': 'triangle', 'curve-style': 'bezier', 'label': 'data(edgeType)', 'font-size': 9, 'text-background-opacity': 1, 'text-background-color': '#ffffff' } },
      { selector: ':selected', style: { 'border-color': '#de6c24', 'border-width': 4, 'line-color': '#de6c24', 'target-arrow-color': '#de6c24' } }
    ],
    layout: { name: 'breadthfirst', directed: true, padding: 45, spacingFactor: 1.15 }
  });
  cy.on('tap', 'node, edge', event => onSelect?.(event.target.data()));
  cy.on('tap', event => { if (event.target === cy) onSelect?.(null); });
  return cy;
}
