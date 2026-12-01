# IA4MBSE — Socle V0.2 (prototype)

Nouveau dépôt **indépendant** : ni modification ni dépendance à l'arbre Git d'ArchiCG.

## Fonctionnel V0.2

- Graphes composites Cytoscape.js : **nœuds `data.type`**, **arcs `data.edgeType`**, emboîtement de vue `data.parent`.
- Démo illustrative de consultation/édition d'exigences candidates avec références sources ; import/export JSON.
- Validateur structurel (identifiants, extrémités, parentés, cycles) en JS déterministe ; ce n'est **pas** une validation UAF.
- Serveur Node.js local de distribution des fichiers statiques et `/api/health`, accessible seulement sur `127.0.0.1:8787`.
- GitHub Pages : mode navigateur autonome ; aucun appel automatique à `localhost` depuis le domaine public.
- Pas de connecteur LLM dans cette version ; aucune clé ni document transmis.

## Sur le Mac — initialisation

1. Décompresser l'archive dans `/Users/nicolasfigay/git/IA4MBSE` (sans écraser de dossier préexistant).
2. Dans le Terminal :

```zsh
cd /Users/nicolasfigay/git/IA4MBSE
npm install
npm test
npm run dev
```

3. Ouvrir l'URL affichée par Vite.

## Version locale distribuée par Node.js

```zsh
npm run build:local
npm run serve:local
```

Ouvrir http://127.0.0.1:8787/ (arrêt : Ctrl+C). Le client et `/api/health` partagent la même origine, sans CORS.

## Publication GitHub Pages

- `npm run build` compile le client pour la base `/IA4MBSE/`.
- `.github/workflows/pages.yml` compile/teste sur `main` et déploie `dist` si GitHub Pages est activé avec **Source : GitHub Actions**.
- URL future attendue : `https://nfigay.github.io/IA4MBSE/` (non créée ni vérifiée).
- Ne pas publier des sources/documents Airbus ou des secrets non autorisés dans ce dépôt public.

## État des fonctions

| Fonction | État |
|---|---|
| Vue composite Cytoscape | Implémentation candidate, à tester sur Mac |
| Import/export JSON et exigences candidates | Implémentés (prototype) |
| Validation structurelle | Implémentée, non normative |
| Méta-modèle UAF | À intégrer après vérification de la source normative |
| Intégration du code historique ArchiCG | Non réalisée |
| LLM / RAG | Non réalisé |
| w2ui / D3.js | Non intégrés à ce premier socle |

Le source ArchiCG est une **référence de conception**, sans copie automatique de son code dans ce projet.
