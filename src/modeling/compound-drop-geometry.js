/** Géométrie pure pour une proposition de contenance graphique (sans objet Cytoscape). */
export function pointInRect(point, box) {
  return Boolean(box) && Number.isFinite(point?.x) && Number.isFinite(point?.y) &&
    point.x >= box.x1 && point.x <= box.x2 && point.y >= box.y1 && point.y <= box.y2;
}
export function chooseCompoundDropTarget(point, candidates, blockedIds = new Set()) {
  const matches = candidates.filter(item =>
    !blockedIds.has(item.id) && pointInRect(point, item.bounds)
  );
  matches.sort((a,b) => {
    // Le plus petit conteneur sous le pointeur a priorité sur un ancêtre.
    const aa = (a.bounds.x2 - a.bounds.x1) * (a.bounds.y2 - a.bounds.y1);
    const bb = (b.bounds.x2 - b.bounds.x1) * (b.bounds.y2 - b.bounds.y1);
    return aa - bb;
  });
  return matches[0]?.id ?? null;
}
