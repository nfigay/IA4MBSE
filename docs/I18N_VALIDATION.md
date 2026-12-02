# IA4MBSE — Registre de validation I18N

## Résultats logiciels

| Incrément | Tests réussis |
|---|---:|
| Baseline initiale | 36 |
| MAC-I18N-07B | 43 |
| MAC-I18N-08 | 46 |
| MAC-I18N-09A | 49 |
| MAC-I18N-10A | 53 |
| MAC-I18N-11A | 57 |
| MAC-I18N-11B | 62 |
| MAC-I18N-11C1 | 65 |
| MAC-I18N-11C2 | 70 |
| MAC-I18N-13A | 70 |
| MAC-I18N-13B | 74 |

38 tests supplémentaires par rapport à la baseline.

## Validation navigateur

MAC-I18N-12A-R1 : 22 contrôles réussis.

Preuve : rapport JSON produit par le navigateur.

## Recette fonctionnelle humaine

MAC-I18N-12B : 15 contrôles réussis.

Source : compte rendu détaillé transmis par
l'utilisateur dans la conversation de développement.

Périmètre :
- Invariance des positions et du cadrage.
- Conservation de la sélection.
- Conservation des conteneurs repliés.
- Conservation de l'outil actif.
- Création de relations.
- Contenance directe et sortie de conteneur.
- Repli et dépli.
- Conservation des saisies.
- Traduction des menus et messages.
- Persistance linguistique.
- Gestion des exigences.
- Import et export JSON.

## Dernière recette ciblée

MAC-I18N-13B-V : 7 contrôles déclarés réussis.

Source : confirmation utilisateur « tout est ok ».

Cette confirmation globale est interprétée comme
validation des sept contrôles proposés :

1. Traduction du message de déplacement.
2. Entrée dans un conteneur et message traduit.
3. Sortie du conteneur et message traduit.
4. Retraduction du dernier message.
5. Message de dépôt sans changement.
6. Activation et désactivation du DaD.
7. Libellés Auto layout et Layout options.

## Bilan

- 74 tests logiciels.
- 22 contrôles navigateur.
- 15 contrôles fonctionnels humains.
- 7 contrôles humains ciblés.

Total cumulé : 118 contrôles réussis sur les
incréments successifs.

Ces résultats ne constituent pas une preuve exhaustive
d'absence de défaut ni de conformité normative.

Les recettes détaillées antérieures ne sont pas
automatiquement imputables à chaque modification
ultérieure.

## Reproduction

    npm test
    npm run build
    npm run dev -- --host 127.0.0.1
