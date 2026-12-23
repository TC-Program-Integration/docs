---
title: "Travailler avec un agent IA"
description: "Comment un projet créé à partir du starter prépare Codex ou Claude Code : le fichier de règles, les compétences, les sous-agents et les notes du projet."
sidebar:
  order: 3
---

Chaque projet créé à partir du starter contient, dans son dépôt, ce dont un agent de programmation IA a besoin : ainsi,
l’agent de chaque développeur suit les mêmes règles et connaît les mêmes procédures. Cela fonctionne avec le CLI
Codex et avec Claude Code.

## Ce que contient le dépôt

| Fichier ou dossier              | Lu par                                              | Contenu                                                                                                                                                          |
| ------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                     | Codex directement; Claude Code par `CLAUDE.md`      | Les règles, le plan du dépôt, les commandes et la compétence à utiliser pour chaque tâche. Il reste court : Codex en lit au plus 32 Kio.                         |
| `CLAUDE.md`                     | Claude Code                                         | Une ligne, `@AGENTS.md`, pour que les deux agents partagent un seul fichier de règles.                                                                           |
| `.agents/skills/<nom>/SKILL.md` | Codex (et Claude Code quand `AGENTS.md` l’y envoie) | Une procédure par tâche récurrente : les étapes, les commandes exactes, les vérifications et les pièges connus. Une compétence peut avoir un dossier `scripts/`. |
| `.codex/agents/*.toml`          | Codex                                               | Les sous-agents du projet, par exemple un réviseur qui vérifie un changement par rapport aux règles.                                                             |
| `.codex/config.toml`            | Codex, une fois le projet approuvé                  | Les réglages du projet, comme le mode de bac à sable.                                                                                                            |
| `notes/`                        | l’agent, quand `AGENTS.md` l’y renvoie              | Les décisions de conception et les connaissances d’exploitation du projet.                                                                                       |

Le kit du starter fournit trois compétences communes à chaque projet : `kit-change` (modifier et diffuser power-kit,
power-flowkit ou un fichier du kit), `docs-change` (écrire une page de ce site) et `kit-troubleshooting` (les pannes
connues des outils et leurs solutions). Un projet ajoute ses propres compétences à côté, par exemple une compétence
de déploiement.

Les réglages personnels restent hors de git : `AGENTS.override.md`, `CLAUDE.local.md`, le dossier `.claude/` et le
reste de `.codex/` sont ignorés par le `.gitignore` du kit.

## Préparer Codex sur un projet

1. Installez les outils du projet comme dans [Installer](/docs/fr/internal/guide/2-set-up/01-install/) et connectez-vous à pac, az et gh.
2. Installez le CLI Codex et connectez-vous.
3. Lancez `codex` dans le dossier du projet et approuvez le projet quand il le demande, pour qu’il applique
   `.codex/config.toml`.
4. Demandez-lui ce qu’il ferait avant de le laisser agir, par exemple : « Quelle compétence s’applique au déploiement
   d’un flux modifié en développement, et avec quelles commandes? Ne change rien. » Il doit nommer la compétence et
   les fichiers qu’il a lus.

## Garder les connaissances dans le projet

Un agent apprend en travaillant : un détail d’environnement, un piège, une décision. Demandez-lui d’écrire les
connaissances durables dans les notes du projet, et non dans une mémoire privée sur un seul poste, pour que l’agent
du développeur suivant en profite. Les décisions vont dans la note numérotée des décisions du projet, l’état actuel
dans sa note des prochaines étapes.

:::caution
Les notes sont dans un dépôt de projet privé. Ce site et les paquets sont publics : un agent ne doit jamais y copier
des noms d’environnement, des identifiants, des noms de personnes ou des clés tirés des notes. Faites vérifier un
changement de documentation par l’agent avant la demande de tirage.
:::

## Écrire une bonne compétence

- Une tâche par compétence, nommée d’après la tâche (`deploy-dev`, `change-a-flow`). Les versions récentes de Codex
  listent les compétences par nom : le nom doit dire quand l’utiliser, et `AGENTS.md` reprend la liste avec « à
  utiliser quand ».
- L’en-tête contient `name` et `description`; la description dit quand la compétence s’applique.
- Des commandes exactes qui fonctionnent dans Windows PowerShell, les vérifications à faire et ce que l’agent ne doit
  pas faire sans demander.
- Renvoyez aux pages du guide au lieu de les recopier, et mettez la compétence à jour quand la procédure change.
