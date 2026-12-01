// Aucun appel direct à un LLM, aucune clé API dans le navigateur.
export async function checkLocalService() {
  if (location.origin.startsWith('http://127.0.0.1:8787') || location.origin.startsWith('http://localhost:8787')) {
    const response = await fetch('/api/health', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
  return { status: 'unavailable', reason: 'GitHub Pages : service local non connecté (mode navigateur autonome)' };
}
