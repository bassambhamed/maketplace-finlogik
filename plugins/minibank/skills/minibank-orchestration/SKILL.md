---
name: minibank-orchestration
description: "Coordonner les deux spécialistes MiniBank dans le bon ordre, depuis le diagnostic initial jusqu’à la vérification finale."
---
# Conduire une session

1. Vérifie la présence de `MiniBank.slnx`, de `src/MiniBank.Transfers` et du kit. Applique le mode déduit de l’objectif par l’orchestrateur. Une demande de correction des bloqueurs avec tests et rapport déclenche la séquence LAB complète, même sans mot-clé. Sans nom de session fourni, choisis le premier dossier libre parmi `docs/orchestration/session-01/`, `session-02/` et les suivants. Si la session demandée existe, ajoute un suffixe numérique libre. Communique le même identifiant aux deux sous-agents et indique le chemin du rapport dans ta réponse.
2. Délègue à `minibank:codescene` la phase DIAGNOSTIC en lecture seule. Demande les trois états, les preuves, les critères et les empreintes. Si MCP manque, interdis toute correction et fais seulement concevoir les cas indépendants à `minibank:testeur` à partir des contrats connus. Signale les limites.
3. Délègue à `minibank:testeur` le constat reçu, les critères, le dossier de session et la phase du tableau. Il doit être invoqué même si le premier retour est vide. Récupère et lis ses livrables.
4. En LAB, exige une compilation réussie et une véritable exécution avant correction. Des échecs d’assertions cohérents avec les défauts sont attendus. Si l’exécution est absente, l’environnement échoue ou les preuves sont incohérentes, suspends l’édition de production et documente la cause.
5. En LAB uniquement, si des OPEN autorisés subsistent, redélègue à `minibank:codescene` en CORRIGER avec les empreintes initiales, les identifiants autorisés et les cas en échec. Exige le nouveau scan. Sinon, conserve le constat initial et note « aucun changement ». Ensuite, en LAB, redélègue à `minibank:testeur` en APRÈS sur le même arbre sans modifier les assertions. Demande le détail même en cas d’échec. N’effectue aucune autre boucle de correction sans demande.
6. Applique la procédure de rapport, même si une étape a échoué. Ne mélange jamais les résultats de deux sessions.

| Mode | 1. codescene | 2. testeur | 3. codescene | 4. testeur |
| --- | --- | --- | --- | --- |
| AUDIT | DIAGNOSTIC | CONCEVOIR | — | — |
| LAB | DIAGNOSTIC | AVANT | CORRIGER si nécessaire et rescanner | APRÈS |
| VERIF | DIAGNOSTIC | VÉRIFIER | — | — |

En VERIF, demande à l’utilisateur de préciser la session de référence seulement si plusieurs suites sont ambiguës. Une vérification autonome reste possible en indiquant l’absence d’historique. Explique toute différence entre un état initial réellement observé et une valeur issue d’une autre session.
