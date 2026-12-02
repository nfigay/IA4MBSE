// IA4MBSE_MAC36_COMPOUND_PARITY: styles ArchiCG pour composites ouverts et repliés.
// IA4MBSE_MAC34_VISUAL_AND_COMPOUND: SVG dimensionnés de manière identique pour la palette et Cytoscape.
import { relationshipStyle } from './relationship-notation.js';
// MAC-31: relationship-notation shared palette graph
// A single profile/SVG registry drives both palette glyphs and graph glyphs.
// This is an IA4MBSE adapter, not an assertion of UAF notation compliance.
export function svgToDataUri(svg) {
  if (typeof svg !== 'string' || !/^<svg[\s>]/i.test(svg) || /<script|on\w+\s*=|<foreignObject|<image|href\s*=/i.test(svg)) {
    throw new Error('SVG non autorisé');
  }
  const normalized = svg.replace(/^<svg\b/i, '<svg width="32" height="32" preserveAspectRatio="xMidYMid meet" stroke="#244b6b" fill="none" stroke-width="1.7"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalized)}`;
}

export function createProfileStyle(profile, symbols) {
  const rules = [];
  for (const type of profile.nodes) {
    const uri = svgToDataUri(symbols.get(type.symbolId));
    rules.push({ selector: `node[type = "${CSS_SAFE(type.id)}"]`, style: {
      'shape':'round-rectangle', 'background-opacity':0, 'background-image':uri,
      'background-fit':'contain','background-repeat':'no-repeat','background-width':'48px','background-height':'48px',
      'background-image-opacity':1, 'width':70,'height':70,
      'border-width':1, 'border-color':'#557c95', 'text-valign':'bottom',
      'text-margin-y':8, 'text-wrap':'wrap','text-max-width':'125px'
    }});
  }
  for (const type of profile.edges) {
    const visual = relationshipStyle(type.id, type.visual || {});
    rules.push({selector:`edge[edgeType = "${CSS_SAFE(type.id)}"]`,style:{
      'line-color':'#496c87','target-arrow-color':'#496c87','source-arrow-color':'#496c87',
      'width':2.5,'curve-style':'bezier','arrow-scale':1.4,
      'line-style':'solid','source-arrow-shape':'none','target-arrow-shape':'none',
      ...visual
    }});
  }
  return rules;
}
function CSS_SAFE(value) {
  if (!/^[\w-]+$/.test(value)) throw new Error('Identifiant de type non compatible avec un sélecteur Cytoscape : ' + value);
  return value;
}

export function applyProfileVisuals(cy, profile, symbols) {
  const rules = createProfileStyle(profile, symbols);
  for (const rule of rules) cy.style().selector(rule.selector).style(rule.style);
  const iconByType = new Map(profile.nodes.map(type => [
    type.id, svgToDataUri(symbols.get(type.symbolId))
  ]));
  const compositeIcon = ele => iconByType.get(ele.data('type')) || 'none';
  cy.style().selector(':parent').style({
    'background-image': compositeIcon,
    'background-repeat':'no-repeat',
    'background-fit':'none',
    'background-width':'36px',
    'background-height':'36px',
    'background-position-x':'100%',
    'background-position-y':'0%',
    'background-image-opacity':1,
    'background-opacity':0.13,
    'background-color':'#b8d7e8',
    'border-width':3,
    'border-color':'#427ea5',
    'padding':42,
    'text-valign':'top',
    'text-halign':'center',
    'text-margin-y':-9,
    'font-size':16,
    'font-weight':700,
    'text-wrap':'wrap'
  });
  cy.style().selector('node.cy-expand-collapse-collapsed-node').style({
    'shape':'round-rectangle',
    'background-image': compositeIcon,
    'background-fit':'none',
    'background-repeat':'no-repeat',
    'background-width':'42px',
    'background-height':'42px',
    'background-position-x':'100%',
    'background-position-y':'0%',
    'background-image-opacity':1,
    'background-opacity':0.2,
    'background-color':'#d7e9f4',
    'border-width':5,
    'border-color':'#254a65',
    'font-size':16,
    'font-weight':700,
    'text-valign':'bottom',
    'text-margin-y':10,
    'text-wrap':'wrap'
  });
  cy.style().selector(':selected').style({'border-color':'#de6c24','border-width':4,
    'line-color':'#de6c24','target-arrow-color':'#de6c24','source-arrow-color':'#de6c24'});
  cy.style().update();
  return rules;
}
