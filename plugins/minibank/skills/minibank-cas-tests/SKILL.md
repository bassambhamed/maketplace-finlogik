---
name: minibank-cas-tests
description: "Dériver des cas de test MiniBank à partir des contrats de virement, des seuils et des constats MCP."
---
# Concevoir les cas

Lis `README.md`, `TransferFeeCalculator.cs`, `TransferService.cs`, `TransferContracts.cs`, `TransferEndpoints.cs`, les interfaces clients et le banc `ContratsTests.cs`. Utilise le [modèle](./cas-de-test.md) dans `docs/orchestration/<session>/cas-de-test.md`. Construis au moins neuf cas distincts, un par contrôle automatisé minimum. Chaque cas cite le contrat et possède son propre identifiant.

- Frais. Comparer même devise, minimum interdevises, montant donnant exactement un demi-centime et montant immédiatement en dessous. Ajouter un cas proportionnel au-dessus du minimum. Distinguer l’exigence statique de type decimal du résultat monétaire observé.
- Débit. Simuler des lectures réussies, puis les statuts Done, NotFound et InsufficientFunds. Pour les rejets, vérifier l’absence de crédit, de succès et de nouvelle ligne dans l’historique. Documenter la simulation du compte absent, même si les données en mémoire du service réel sont stables.
- Plafond. Comparer 10 000 hors frais et un centime supplémentaire dans la même journée UTC. Option utile, faire avancer l’horloge à la journée suivante. Ne pas confondre le montant du virement et le débit frais inclus.
- Pour chaque cas, fixer les données et expliciter les effets observables. Si tu proposes une traduction en code HTTP, citer `TransferEndpoints.cs` et la distinguer d’un test HTTP réellement lancé. Les tests du banc appellent le domaine et le service directement.

Associe la méthode xUnit existante ou à écrire. En AUDIT, toute observation reste « non exécuté ». En LAB, remplis les colonnes avant et après à partir des exécutions. Une règle initialement passée mérite aussi une non-régression.
