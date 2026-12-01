// Démonstration illustrative : types NON normatifs UAF.
export const demoElements = [
  { data: { id: 'bid', type: 'Bid', label: 'Proposition / appel d’offres' } },
  { data: { id: 'arch', parent: 'bid', type: 'Architecture', label: 'Architecture candidate' } },
  { data: { id: 'sensor', parent: 'arch', type: 'System', label: 'Sous-système capteur' } },
  { data: { id: 'service', parent: 'arch', type: 'Service', label: 'Service de surveillance' } },
  { data: { id: 'req-001', parent: 'bid', type: 'Requirement', label: 'REQ-001 — Couverture de surveillance', sourceRef: 'DEMO-RFP §2.1', status: 'candidate' } },
  { data: { id: 'req-002', parent: 'bid', type: 'Requirement', label: 'REQ-002 — Disponibilité', sourceRef: 'DEMO-RFP §3.4', status: 'candidate' } },
  { data: { id: 'rel-001', source: 'req-001', target: 'service', edgeType: 'trace' } },
  { data: { id: 'rel-002', source: 'req-002', target: 'sensor', edgeType: 'trace' } }
];
