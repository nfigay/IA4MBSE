// Import du format générique Cytoscape ; conventions ArchiCG conservées.
// Aucun import complet des archives/profils ArchiCG n'est garanti.
export function normalizeElements(input) {
  const elements = Array.isArray(input) ? input : input?.elements;
  if (!Array.isArray(elements)) throw new TypeError('JSON attendu : tableau d’éléments ou {elements:[...]}');
  return elements.map((element) => {
    if (!element || typeof element !== 'object' || !element.data || typeof element.data !== 'object') {
      throw new TypeError('Chaque élément doit contenir un objet data');
    }
    return { ...element, data: { ...element.data } };
  });
}
