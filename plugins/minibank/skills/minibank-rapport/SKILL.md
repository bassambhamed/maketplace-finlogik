---
name: minibank-rapport
description: "Consolider les retours MCP et xUnit de MiniBank dans un rapport Markdown avec une décision vérifiable."
---
# Rédiger le rapport

Utilise [le modèle](./rapport.md) et remplace chaque exemple ou champ entre chevrons. Écris `docs/orchestration/<session>/rapport.md`. Utilise des liens relatifs valides, la session, le mode et les versions constatées.

- Rapproche les retours en utilisant les identifiants MB et UC. Un même échec peut illustrer deux règles. Compare chaque identifiant, sans déduire les corrections de la seule différence des totaux. Indique les changements non demandés, les statuts REVIEW et les données manquantes.
- Pour chaque exécution, inscris la commande, le code de sortie, les tests découverts, réussis, échoués, ignorés et non exécutés, les erreurs du lanceur et une preuve par échec. À défaut, note « non mesuré ». N’annonce aucun pourcentage de couverture sans mesure.
- Vérifie le contenu des fichiers retournés, l’existence des nouvelles méthodes de test, les chemins et la cohérence des comptes. Ne déduis jamais une exécution à partir d’un fichier de test. Une erreur de build ou de restauration constitue un blocage.
- Décision par priorité. **INCOMPLET** pour toute preuve obligatoire absente ou contradictoire, MCP indisponible, REVIEW, erreur technique, tests ignorés ou non exécutés en LAB ou VERIF. **AUDIT SEUL** pour un AUDIT complet, même si des OPEN sont présents, avec liste des points à traiter. **À REPRENDRE** en LAB ou VERIF pour un OPEN résiduel ou un test final en échec. **VALIDÉ POUR LE TP** exige trois PASS, zéro OPEN et REVIEW, des cas traçables, les cinq tests du kit et au moins quatre tests ajoutés exécutés avec succès, aucune erreur ni modification hors périmètre. En VERIF, seule l’exécution courante est requise avec les preuves des cas existants. Si le périmètre ne permet pas ces conditions, indiquer INCOMPLET ou À REPRENDRE.
- En VERIF, ajuster les liens vers les cas de la session de référence. Citer les limites du scan statique et de la simulation du débit.
