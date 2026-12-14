# Finlogik · Préparer, publier et installer un plugin GitHub Copilot

**Formateur** — Les sections 1 à 3 expliquent le packaging et la première publication. La section 5 montre comment ajouter un autre plugin.

**Collaborateur** — Après publication, passez directement à [l’installation dans VS Code ou dans le terminal](#4-installer-et-lancer-minibank).

## 1. Que contient MiniBank ?

Le plugin `minibank` réunit trois agents et cinq skills pour contrôler les virements.

| Agent | Rôle | Skills |
| --- | --- | --- |
| 🔵 Orchestrator | Répartit les tâches, recueille les résultats et rédige le rapport. | `minibank-orchestration`, `minibank-rapport` |
| 🟠 CodeScene | Analyse le code via MCP, corrige les bloqueurs confirmés et relance le scan. | `minibank-codescene` |
| 🟢 Testeur | Prépare les cas de test et rejoue les mêmes tests avant et après correction. | `minibank-cas-tests`, `minibank-xunit` |

Le serveur MCP utilise un référentiel pédagogique local de trois règles. Le plugin s’installe depuis le [dépôt de distribution Finlogik](https://github.com/bassambhamed/maketplace-finlogik). Les analyses, les corrections et les tests portent sur le [projet MiniBank](https://github.com/bassambhamed/agentic-coding-github-copilot/tree/main/application-minibank), qui reste dans son propre dépôt.

## 2. Comment réaliser le packaging ?

**Le packaging consiste à réunir les fichiers dans un dossier autonome, à décrire le plugin, puis à l’inscrire au catalogue.** Le ZIP fourni contient déjà le résultat pour MiniBank. Décompressez-le sur votre Mac et ouvrez `maketplace-finlogik/`. Utilisez **⌘ ⇧ .** dans Finder pour afficher `.github/`.

### A. Regrouper les composants

Créez un dossier par plugin sous `plugins/`. Pour MiniBank, les chemins suivants partent de `plugins/minibank/`.

| Étape | Fichiers à préparer | Rôle |
| --- | --- | --- |
| 1 | `plugin.json` | Déclare le nom, la version et la description. |
| 2 | `com.github.copilot/agents/*.agent.md` | Reprend les trois profils du kit initial avec leurs outils et leurs skills. |
| 3 | `com.github.copilot/AGENTS.md` | Regroupe les règles communes. Chaque profil y fait explicitement référence. |
| 4 | `skills/<nom>/SKILL.md` | Décrit chaque procédure. Rangez les modèles et scripts dans le même dossier que leur skill. |
| 5 | `mcp.json`, `mcp/server.mjs`, `mcp/scan.mjs` et `codescene-minibank.json` | Fournissent le serveur MCP, le scanner et le référentiel. Cette partie est facultative pour un nouveau plugin. |

### B. Déclarer le plugin et adapter les chemins

Le manifeste `plugins/minibank/plugin.json` utilise le format Agent Plugins 1.0.

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "minibank",
  "version": "1.0.0",
  "description": "Orchestration MiniBank avec contrôle local des virements et tests xUnit.",
  "repository": "https://github.com/bassambhamed/maketplace-finlogik"
}
```

Le plugin est installé en dehors de l’application. Trois adaptations permettent de le déplacer d’un poste à un autre.

- Dans `mcp.json`, le serveur est lancé par `node` avec l’argument `${PLUGIN_ROOT}/mcp/server.mjs`. Conservez cette variable telle quelle. Copilot la remplace par le dossier du plugin.
- Les skills utilisent des liens relatifs à leur `SKILL.md`, par exemple `[Lancer les tests](./tests.mjs)`. Le testeur exécute ce script depuis le dossier contenant `MiniBank.slnx`.
- L’orchestrateur délègue à `minibank:codescene` et `minibank:testeur`. Il transmet le chemin de l’application ouverte pour que le scanner examine le bon projet.

### C. Inscrire le plugin dans la marketplace

À la racine du dépôt de distribution, créez `.github/plugin/marketplace.json`. Le champ `source` pointe vers le dossier du plugin à partir de cette racine.

```json
{
  "name": "formation-copilot",
  "owner": { "name": "Bassem Ben Hamed" },
  "plugins": [
    {
      "name": "minibank",
      "description": "Orchestration MiniBank avec contrôle local des virements et tests xUnit.",
      "version": "1.0.0",
      "source": "./plugins/minibank"
    }
  ]
}
```

**À retenir** — `bassambhamed/maketplace-finlogik` est l’adresse du dépôt GitHub. `formation-copilot` est le nom du catalogue. `minibank@formation-copilot` désigne le plugin à installer.

## 3. Publier depuis le Mac vers le dépôt GitHub vide

Le dépôt distant existe déjà. Depuis le dossier décompressé `maketplace-finlogik/` qui contient `.github/`, `plugins/` et `scripts/`, ouvrez un terminal et lancez le contrôle.

```bash
node scripts/verifier.mjs
```

Le résultat attendu est **3 profils, 5 skills et 3 outils MCP**. Pour le premier envoi depuis ce dossier local, exécutez les commandes suivantes une seule fois.

```bash
git init -b main
git add .github/plugin/marketplace.json plugins/minibank scripts/verifier.mjs README.md .gitignore
git diff --cached --stat
git commit -m "Publier le plugin MiniBank 1.0.0"
git remote add origin https://github.com/bassambhamed/maketplace-finlogik.git
git push -u origin main
```

Sur GitHub, vérifiez que `.github/plugin/marketplace.json` et `plugins/minibank/plugin.json` sont accessibles à partir de la racine de `main`. Les collaborateurs installent directement les fichiers publiés. Si le dépôt est privé, accordez-leur l’accès avant l’installation.

## 4. Installer et lancer MiniBank

Choisissez **un seul parcours**. Les deux utilisent le même plugin et le même prompt. Prévoyez Git, Node.js 20 ou supérieur, le SDK .NET 10 et un compte GitHub ayant accès à Copilot et au dépôt. Ouvrez une copie de `application-minibank/` sans l’ancien kit local pour éviter les doublons.

### Parcours A · Extension GitHub Copilot dans VS Code

1. Ouvrez le dossier `application-minibank/` contenant `MiniBank.slnx`. Connectez-vous à GitHub dans VS Code et ouvrez le chat Copilot. Choisissez **Copilot** comme cible de session.
2. Sur Mac, ouvrez la palette avec **⌘ ⇧ P** et lancez **Chat: Open Customizations**.
3. Dans **Browse**, ouvrez le menu des sources, puis **Configure Marketplaces → Add Marketplace**. Collez l’adresse suivante et confirmez après vérification.

   ```text
   https://github.com/bassambhamed/maketplace-finlogik
   ```

4. Revenez dans **Browse**, choisissez **formation-copilot** et cherchez **minibank**. Ouvrez la fiche, vérifiez son contenu puis cliquez sur **Install**. Dans **Plugins**, vérifiez que le plugin est activé.
5. Ouvrez un nouveau chat Copilot. Dans le menu **Agent**, sélectionnez **orchestrator** du plugin **minibank**. Acceptez le démarrage du serveur local `minibank-quality` si VS Code vous le demande et que vous reconnaissez sa source. Envoyez le prompt commun ci-dessous.

Si la page **Browse** est absente, cherchez **Plugins → Browse Marketplace**. Dans une session Copilot qui propose `/plugin`, vous pouvez aussi saisir successivement `/plugin marketplace add bassambhamed/maketplace-finlogik` et `/plugin install minibank@formation-copilot` dans le chat. Utilisez la même interface pour les deux opérations.

### Parcours B · GitHub Copilot CLI dans le terminal

Utilisez la commande `copilot` de **GitHub Copilot CLI**. La commande `gh` appartient à GitHub CLI et ne sert pas au lancement de cet agent. Depuis le dossier `application-minibank/`, ajoutez le dépôt, installez le plugin et vérifiez sa présence.

```bash
copilot plugin marketplace add bassambhamed/maketplace-finlogik
copilot plugin install minibank@formation-copilot
copilot plugin list
```

Pour démarrer une session avec l’orchestrateur dans le terminal, lancez cette commande.

```bash
copilot --agent minibank:orchestrator
```

### Prompt commun aux deux parcours

```text
Corrige les bloqueurs de MiniBank identifiés par le référentiel local.
Crée et exécute les tests de non-régression, puis rédige un rapport
comparant les résultats avant et après correction.
```

Vérifiez dans l’historique les appels aux deux sous-agents, puis ouvrez `docs/orchestration/session-01/rapport.md` dans MiniBank. Le numéro de session augmente à chaque nouvelle exécution.

## 5. Exercice · Ajouter un deuxième plugin

Créez un plugin indépendant nommé **`revue-api`**. Il vérifie la documentation des routes HTTP en lecture seule. Cet exemple est à réaliser par les apprenants. Le ZIP initial contient uniquement MiniBank.

### A. Créer le dossier

Depuis la racine du dépôt `maketplace-finlogik/`, préparez un agent et un skill. Aucun serveur MCP supplémentaire n’est nécessaire.

```bash
mkdir -p plugins/revue-api/com.github.copilot/agents
mkdir -p plugins/revue-api/skills/verifier-routes
```

### B. Créer les trois fichiers

**1. Manifeste** — `plugins/revue-api/plugin.json`

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "revue-api",
  "version": "1.0.0",
  "description": "Compare les routes HTTP du projet avec sa documentation."
}
```

**2. Agent** — `plugins/revue-api/com.github.copilot/agents/relecteur.agent.md`

```markdown
---
name: relecteur
description: "Relit les routes HTTP et leur documentation en français."
tools: ["read", "search"]
skills: ["verifier-routes"]
---
Applique le [skill de vérification](../../skills/verifier-routes/SKILL.md).
Présente les écarts dans le chat. Ne modifie aucun fichier.
```

**3. Skill** — `plugins/revue-api/skills/verifier-routes/SKILL.md`

```markdown
---
name: verifier-routes
description: "Comparer les routes ASP.NET Core aux routes documentées."
---
1. Lis le README et les fichiers de déclaration des routes dans src/.
2. Reconstitue les chemins en tenant compte des préfixes MapGroup.
3. Compare chaque couple méthode HTTP et chemin aux routes documentées.
4. Distingue les routes publiques des opérations internes.
5. Présente un tableau avec méthode, chemin, fichier source et écart constaté.
   Si une information manque, indique ce qui reste à vérifier.
```

### C. Ajouter une entrée au catalogue

Ouvrez `.github/plugin/marketplace.json`. Dans le tableau `plugins`, conservez l’objet `minibank`, ajoutez une virgule après son accolade fermante puis insérez cet objet avant le crochet final.

```json
{
  "name": "revue-api",
  "description": "Compare les routes HTTP du projet avec sa documentation.",
  "version": "1.0.0",
  "source": "./plugins/revue-api"
}
```

### D. Tester et publier

Avec Copilot CLI, testez les deux entrées dans un profil temporaire sur Mac. Le sous-shell évite de mélanger la marketplace locale et celle déjà enregistrée depuis GitHub.

```bash
(
  set -e
  export COPILOT_HOME="$(mktemp -d)"
  copilot plugin marketplace add "$PWD"
  copilot plugin marketplace browse formation-copilot
  copilot plugin install revue-api@formation-copilot
  copilot plugin list
  copilot skill list
)
```

Vérifiez que le catalogue propose `minibank` et `revue-api` et que le skill `verifier-routes` est chargé. Dans VS Code, vous pouvez tester le plugin local avec **Chat: Install Plugin from Source** en sélectionnant le dossier `plugins/revue-api/`. Retirez cette installation locale avant d’essayer la version publiée.

```bash
git add plugins/revue-api .github/plugin/marketplace.json
git diff --cached --stat
git commit -m "Ajouter le plugin de revue des API"
git push
```

**Dans VS Code**, utilisez **Configure Marketplaces → formation-copilot → Refresh Marketplace**, installez `revue-api` puis sélectionnez `relecteur` dans un nouveau chat.

**Dans le terminal**, actualisez le catalogue, installez le second plugin et lancez son agent depuis le projet à examiner.

```bash
copilot plugin marketplace update formation-copilot
copilot plugin install revue-api@formation-copilot
copilot --agent revue-api:relecteur
```

Pour une évolution du même plugin, augmentez sa version dans `plugin.json` et dans son entrée de `marketplace.json` avant de publier.

### Documentation officielle

[Plugins dans VS Code](https://code.visualstudio.com/docs/agent-customization/agent-plugins) · [Format d’un plugin](https://code.visualstudio.com/docs/agents/reference/agent-plugin-reference) · [Agents personnalisés](https://code.visualstudio.com/docs/agent-customization/custom-agents) · [GitHub Copilot CLI](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference)
