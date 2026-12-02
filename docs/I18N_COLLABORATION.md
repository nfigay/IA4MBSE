# IA4MBSE — Collaboration humain-IA

## Expérimentation

Développement incrémental de l'internationalisation
FR/EN d'une application de modélisation.

## Protocole appliqué

1. Diagnostic local du dépôt.
2. Recherche d'un précédent dans BPMNSM.
3. Identification d'une baseline technique.
4. Sauvegarde vérifiée.
5. Proposition d'un incrément par ChatGPT.
6. Exécution locale par l'utilisateur.
7. Transmission manuelle du diagnostic.
8. Analyse des résultats.
9. Tests logiciels et compilation.
10. Validation fonctionnelle humaine.
11. Capitalisation documentaire.
12. Préparation du versionnement.

## Répartition des responsabilités

ChatGPT :
- Analyse des informations transmises.
- Proposition des modifications.
- Production des scripts et tests.
- Interprétation des diagnostics.
- Proposition des documents de capitalisation.

Utilisateur :
- Contrôle des scripts.
- Exécution locale.
- Contrôle de confidentialité.
- Transmission manuelle des résultats.
- Validation fonctionnelle.
- Décisions de versionnement et de publication.

ChatGPT ne dispose pas d'un accès direct présumé
au poste de travail.

## Incidents et apprentissages

### I18N-INC-001

Commentaires Bash interprétés par zsh interactif.

Prévention :
exécution explicite avec /bin/bash et heredoc.

### I18N-INC-002

Script Bash collé dans une console JavaScript.

Prévention :
identifier explicitement l'environnement d'exécution.

### I18N-INC-003

Diagnostic navigateur non récupéré dans le presse-papiers.

Prévention :
production d'un fichier JSON téléchargeable localement.

## Résultats observés

- Progression de 36 à 74 tests logiciels réussis.
- Validation automatique de l'intégration navigateur.
- Validation fonctionnelle humaine.
- Préservation des capacités de modélisation testées.
- Sept composants de localisation potentiellement
  mutualisables.

## Limites

Aucune mesure comparative de productivité sans IA
n'a été réalisée.

Le nombre de tests ne constitue pas une mesure
exhaustive de la qualité du logiciel.

Les décisions architecturales restent soumises à
validation humaine.

Cette expérimentation ne démontre pas à elle seule
l'industrialisabilité dans un environnement Airbus.

## Confidentialité

Exécution et sauvegardes locales.
Aucun transfert automatique vers ChatGPT.

Toute transmission manuelle de données ou de fichiers
reste soumise aux règles et autorisations applicables.
