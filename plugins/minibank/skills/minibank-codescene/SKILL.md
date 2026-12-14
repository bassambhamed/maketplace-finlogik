---
name: minibank-codescene
description: "Interroger le catalogue local MiniBank par MCP, qualifier chaque blocage, effectuer un correctif minimal autorisé et contrôler le résultat."
---
# Contrôler les règles locales

Dans chaque appel, remplace `<chemin absolu de MiniBank>` par le chemin réel du projet ouvert, à côté de MiniBank.slnx. Ne vise jamais un autre dossier. Le service `minibank-quality` est un simulateur de contrôle statique du TP. Il lit les sources présentes sur disque à chaque requête. Ses outils ne modifient aucun fichier.

1. Appelle `list_rules({})`, puis `scan_blockers({"projectRoot":"<chemin absolu de MiniBank>"})`. Vérifie la concordance de `catalogSha256` et les trois identifiants. Consulte `get_rule({"id":"MB-001"})` puis les deux autres règles avec leurs identifiants. Utilise les outils MCP réels du client.
2. Lis les lignes signalées dans les fichiers source, le README et les contrats associés. État OPEN si le motif est détecté, PASS si la forme attendue est reconnue, REVIEW si le scanner est indécis. Un PASS reste à confirmer par les tests. Un faux positif ou une source manquante impose une revue humaine, sans retouche.
3. En DIAGNOSTIC, arrête-toi avant l’édition. Rends à orchestrator les résultats et les critères pour préparer les tests.
4. En CORRIGER, compare le nouveau scan aux empreintes transmises pour les sources et le catalogue. Si une cible a changé entre-temps, suspends sa correction. Traite seulement les OPEN confirmés et autorisés. MB-001 et MB-002 partagent une expression. Si le mandat partiel ne permet pas de les séparer, signale le conflit au lieu d’élargir la demande.
5. Sur `TransferFeeCalculator.Compute`, maintiens la grille et sa précision. Sur `TransferService.CreateAsync`, raisonne entre le débit et le crédit. Conserve le rejet des fonds insuffisants et le chemin nominal. Utilise les indications du catalogue et fais un changement local lisible. Évite tout autre remaniement.
6. Enregistre réellement les modifications avec `edit` puis appelle une nouvelle fois `scan_blockers({"projectRoot":"<chemin absolu de MiniBank>"})`. Ne contourne jamais un contrôle en supprimant une expression ou en touchant au scanner. Si une correction valide n’est pas reconnue, laisse REVIEW et explique la variante.

## Retour à orchestrator

🟠 codescene · phase, session, version et empreinte du catalogue, date des scans, liste des appels réussis ou refusés. Pour chaque ID, fournir fichier, symbole, ligne, empreinte SHA-256 du source avant et après si applicable, état, constat, contrat, critère de test et modification effective. Terminer par les totaux OPEN, PASS et REVIEW et les incertitudes. Aucun score de santé officiel.
