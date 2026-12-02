# IA4MBSE — Internationalisation

## Statut

Internationalisation FR/EN validée sur les scénarios
testés le 2 décembre 2026.

## Origine

Le projet reprend le principe d'utilisation d'i18next
identifié dans le dépôt Semantic-Process-Mediator.

Référence historique BPMNSM :
commit 9b19ef46601dac41d0b927655fbb41c48f0c87ed
du 8 juin 2026.

L'intégration complète dans IA4MBSE constitue un
développement complémentaire.

## Socle technique

- JavaScript ES modules.
- Vite.
- W2UI 2.0.0.
- Cytoscape.
- i18next 26.0.8, licence MIT.
- Dictionnaires JSON embarqués.
- Fonctionnement sans service de traduction distant.

## Composants

| ID | Module | Responsabilité |
|---|---|---|
| I18N-CAP-001 | src/i18n/index.js | Moteur i18next |
| I18N-CAP-002 | src/i18n/language-preferences.js | Préférences |
| I18N-CAP-003 | src/ui/language-controls.js | Traduction DOM |
| I18N-CAP-004 | src/i18n/localize-palette.js | Localisation des profils |
| I18N-CAP-005 | src/i18n/localized-message.js | Messages réactualisables |
| I18N-CAP-006 | src/i18n/format-finding.js | Présentation des anomalies |
| I18N-CAP-007 | src/i18n/shell-presentation.js | Présentation métier |

## Dictionnaires

- src/i18n/locales/fr.json
- src/i18n/locales/en.json

Les traductions propres aux profils sont regroupées
par identifiant stable de profil.

## Préférences linguistiques

Langues initialement prises en charge : fr et en.

Ordre de résolution :
1. Préférence locale enregistrée.
2. Langue du navigateur.
3. Français comme valeur de secours.

Clé localStorage : ia4mbse.language.

## Invariance sémantique

Un changement de langue ne doit pas :
- Modifier les identifiants du modèle.
- Traduire les données métier saisies par l'utilisateur.
- Modifier les types ou les relations.
- Reconstruire le graphe Cytoscape.
- Réinitialiser la sélection ou les outils actifs.
- Réinitialiser les extensions graphiques.

Les valeurs de présentation sont séparées des
identifiants sémantiques.

Le profil candidat ne constitue pas un profil UAF
normativement validé.

## Messages dynamiques

Un message localisé est représenté par une clé stable,
des paramètres et une valeur de secours.

Les messages peuvent être réaffichés après changement
de langue sans rejouer l'opération métier.

Les anomalies structurelles conservent leurs codes,
leurs paramètres et leurs messages historiques.

Le contrat DaD conserve son premier argument textuel :

    onFeedback(text, key, params)

Le module DaD ne dépend pas directement d'i18next.

## Sécurité

Les messages et données affichés utilisent textContent
ou un échappement HTML approprié.

Aucun service de traduction distant n'est nécessaire.
L'internationalisation ne traduit pas automatiquement
les documents ou données du modèle.

## Extensibilité

L'ajout d'une langue nécessite notamment :
- Un dictionnaire complet.
- L'enregistrement de la langue dans le moteur.
- Son ajout aux préférences et au sélecteur.
- Des tests de parité et une recette fonctionnelle.

## Mutualisation

Les composants pourraient être réutilisés dans BPMNSM
et ArchiCG après analyse de compatibilité.

Aucune bibliothèque commune n'est encore constituée.
