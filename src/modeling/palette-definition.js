export function createPaletteDefinition(profile, registry) {
  if (!Array.isArray(profile.palette)) throw new TypeError('Palette manquante');
  const ids = new Set();
  return Object.freeze(profile.palette.map(group => {
    const tools = group.tools.map(tool => {
      if (ids.has(tool.id)) throw new Error('Outil dupliqué : ' + tool.id);
      ids.add(tool.id);
      const type = tool.kind === 'node' ? registry.getNode(tool.type) : registry.getEdge(tool.type);
      if (!type) throw new Error('Outil sans type défini : ' + tool.id);
      return Object.freeze({...tool, label:tool.label || type.label, symbolId:tool.symbolId || type.symbolId});
    });
    return Object.freeze({id:group.id,label:group.label,tools:Object.freeze(tools)});
  }));
}
export function groupPaletteTools(groups, filter = '') {
  const needle=String(filter).toLocaleLowerCase().trim();
  return groups.map(group => ({...group,tools:group.tools.filter(tool =>
    !needle || [tool.label,tool.type,group.label,tool.description].join(' ').toLocaleLowerCase().includes(needle)
  )})).filter(group => group.tools.length);
}
