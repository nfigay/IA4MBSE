import { relationshipSymbolSvg } from '../graph/relationship-notation.js';
// MAC-31: relationship-notation shared palette graph
const svg = (body) => '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
export const candidateProfile = {
  id:'ia4mbse-candidate-not-uaf',
  status:'candidate',
  description:'Types candidats de démonstration. Ne constituent pas un profil ou une notation UAF validée.',
  nodes: [
    {id:'ArchitectureElement',label:'Élément générique',symbolId:'generic'},
    {id:'Capability',label:'Capacité (candidate)',symbolId:'capability'},
    {id:'Performer',label:'Performer (candidat)',symbolId:'performer'},
    {id:'Function',label:'Fonction (candidate)',symbolId:'function'},
    {id:'Information',label:'Information (candidate)',symbolId:'information'},
    {id:'Requirement',label:'Exigence (candidate)',symbolId:'requirement'}
  ],
  edges:[
    {id:'association',label:'Association (candidate)',symbolId:'association'},
    {id:'trace',label:'Traçabilité (candidate)',symbolId:'trace'},
    {id:'composition',label:'Composition (candidate)',symbolId:'composition'},
    {id:'dependency',label:'Dépendance (candidate)',symbolId:'dependency'}
  ],
  palette:[
    {id:'elements',label:'Éléments d’architecture',tools:[
      {id:'create.generic',kind:'node',type:'ArchitectureElement'},
      {id:'create.capability',kind:'node',type:'Capability'},
      {id:'create.performer',kind:'node',type:'Performer'},
      {id:'create.function',kind:'node',type:'Function'},
      {id:'create.information',kind:'node',type:'Information'}
    ]},
    {id:'requirements',label:'Exigences',tools:[{id:'create.requirement',kind:'node',type:'Requirement'}]},
    {id:'relations',label:'Relations',tools:[
      {id:'rel.association',kind:'edge',type:'association'},
      {id:'rel.trace',kind:'edge',type:'trace'},
      {id:'rel.composition',kind:'edge',type:'composition'},
      {id:'rel.dependency',kind:'edge',type:'dependency'}
    ]}
  ],
  symbols: {
    generic:{status:'proposed',source:'IA4MBSE original',svg:svg('<rect x="5" y="5" width="22" height="22" rx="3"/>')},
    capability:{status:'proposed',source:'IA4MBSE original',svg:svg('<path d="M16 3 28 16 16 29 4 16Z"/>')},
    performer:{status:'proposed',source:'IA4MBSE original',svg:svg('<circle cx="16" cy="9" r="5"/><path d="M6 29v-7a10 10 0 0 1 20 0v7"/>')},
    function:{status:'proposed',source:'IA4MBSE original',svg:svg('<rect x="3" y="10" width="26" height="13" rx="5"/><path d="M9 10V5m14 5V5"/>')},
    information:{status:'proposed',source:'IA4MBSE original',svg:svg('<path d="M7 3h13l6 6v20H7Z"/><path d="M20 3v7h6M11 16h11M11 21h11"/>')},
    requirement:{status:'proposed',source:'IA4MBSE original',svg:svg('<rect x="4" y="4" width="24" height="24" rx="2"/><path d="m9 17 4 4 9-10"/>')},
    association:{status:'proposed',source:'IA4MBSE original',svg:relationshipSymbolSvg('association')},
    trace:{status:'proposed',source:'IA4MBSE original',svg:relationshipSymbolSvg('trace')},
    composition:{status:'proposed',source:'IA4MBSE original',svg:relationshipSymbolSvg('composition')},
    dependency:{status:'proposed',source:'IA4MBSE original',svg:relationshipSymbolSvg('dependency')}
  }
};
