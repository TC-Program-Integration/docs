---
title: "OrgChart Sync (ligne de commande)"
---

> **Référence.** L'outil en ligne de commande `orgchart-sync` : il explore l'OrgChart de l'entreprise, apparie ses
> personnes aux utilisateurs Dataverse et écrit le plan des gestionnaires. Il n'écrit jamais dans Dataverse. L'outil XrmToolBox
> [OrgChart Manager Sync](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/) applique le plan, et peut aussi
> lancer l'exploration et bâtir le plan lui-même.

Vous n'avez besoin de cet outil que pour exécuter les étapes depuis un terminal, ou pour générer `orgchart-sync-plan.csv` pour le
bouton **Open plan CSV...** du greffon. Le greffon n'en a pas besoin pour prévisualiser ou appliquer un organigramme que vous avez
enregistré, et il lance l'exploration par l'intermédiaire de cet outil.

## Configuration

| Ce dont vous avez besoin | Pour |
|---|---|
| Node 24 et `pnpm install` une fois dans le dossier | chaque commande |
| Microsoft Edge et une session Windows connectée à l'OrgChart | l'exploration (Edge sans tête se connecte avec votre session Windows) |
| La CLI Power Platform, connectée avec `pac auth create` | lire les utilisateurs Dataverse (`match`, `plan`, `all`) |

Dataverse n'est atteint que par `pac org fetch`, en lecture seule, sous votre identité
([accès et sécurité](/docs/fr/guide/9-help/access-and-security/)). L'outil ne lit aucun cache de connexion et
ne manipule aucun jeton, témoin ou mot de passe. L'exploration réutilise la session Edge uniquement pour demander ses données
à l'OrgChart.

## Commandes

Exécutez-les depuis le dossier `orgchart-sync`, qui constitue son propre dépôt et ne fait pas partie de ce projet, donc
ses scripts `pnpm orgchart:<name>` ne figurent pas dans le `package.json` de ce projet. `<source>` est un fichier d'organigramme enregistré (JSON GetChartData, une liste de
ceux-ci, ou un HAR), une URL OrgChart ou un identifiant de case.

| Commande | Effet |
|---|---|
| `pnpm orgchart` (ou `orgchart:all`) | affiche l'aperçu de la hiérarchie, puis écrit le plan |
| `pnpm orgchart:crawl <source> [--root] [--passes N] [--out file]` | explore une branche (ou tout l'organigramme) et l'enregistre |
| `pnpm orgchart:flatten <source> [--csv file]` | compte les unités, postes et personnes ; `--csv` écrit les lignes à plat, un objet JSON par ligne |
| `pnpm orgchart:match <source> [--env url] [--refresh]` | apparie les personnes aux utilisateurs Dataverse activés par nom, écrit `orgchart-match.json` |
| `pnpm orgchart:nesting <source> [--depth N] [--person name] [--summary] [--json file]` | affiche l'arbre hiérarchique, la chaîne de commandement d'une personne, ou uniquement les totaux |
| `pnpm orgchart:tree <source>` | identique à `nesting` |
| `pnpm orgchart:plan <source> [--env url] [--refresh]` | écrit le plan des gestionnaires pour le greffon |

La séquence habituelle, de l'exploration au plan que le greffon charge. `<source>` est le fichier écrit par l'étape précédente :

```powershell
pnpm orgchart:crawl <source-url> --out tools/.out/orgchart-full.json
pnpm orgchart:match tools/.out/orgchart-full.json --env https://contoso-dev.crm3.dynamics.com
pnpm orgchart:plan tools/.out/orgchart-full.json --env https://contoso-dev.crm3.dynamics.com
```

Chargez ensuite `tools/.out/orgchart-sync-plan.csv` dans OrgChart Manager Sync. Lisez les correspondances dans `orgchart-match.json` avant de charger le plan.

### Options

| Option | Par défaut | Signification |
|---|---|---|
| `--root` | désactivé | démarrer depuis le sommet de l'organigramme (case `HQ--00001`) |
| `--passes N` | 10 | cycles d'unités enfants à déployer lors d'une exploration |
| `--out file` (ou `--json file`) | `tools/.out/orgchart-full.json` | où `crawl` enregistre l'organigramme |
| `--env url` | l'environnement `pac` actif | l'environnement Dataverse d'où lire les utilisateurs |
| `--refresh` | désactivé | relire les utilisateurs au lieu d'utiliser la liste en cache |
| `--depth N`, `--person name`, `--summary` | tout l'arbre | limiter ce qu'affiche `nesting` |
| `--crawl` (ou `-r`) | désactivé | explorer même lorsqu'un organigramme enregistré existe |
| `--pw` (ou `--browser`) | désactivé | charger une URL dans Edge sans tête au lieu d'une requête directe |
| `--cookie value` | aucun | un témoin pour une requête directe (également lu depuis la variable `ORGCHART_COOKIE`) |

Variables d'environnement : `PW_CHANNEL` choisit le navigateur pour l'exploration (`msedge` par défaut) et
`PAC_CONCURRENCY` définit combien d'appels `pac` s'exécutent simultanément (6 par défaut ; 1 les exécute un à la fois).

### Quel organigramme est utilisé

- Un fichier enregistré est lu tel quel. Une URL est récupérée ; une URL OrgChart passe par Edge sans tête.
- Un identifiant de case (tout ce qui contient un `-` et n'est pas un fichier) est exploré, tout comme `crawl`, `--crawl` et `-r`.
- Sans source : `--root` signifie `HQ--00001` ; sinon `tools/.out/tc-full.json` est utilisé s'il existe
  et que `--crawl` n'est pas fourni ; sinon l'exploration commence à `HQ--00001`.

## Comment le plan est bâti

1. L'organigramme est aplati en une ligne par poste, chaque unité étant indexée par son identifiant de case.
2. Les personnes sont appariées aux utilisateurs internes Dataverse activés (pas aux utilisateurs d'application) par **prénom et nom de
   famille** : accents, casse et ponctuation ignorés, deuxièmes prénoms ignorés. Une personne n'est acceptée que lorsqu'**exactement
   un** utilisateur porte ce nom. Le greffon ajoute à cela des règles assouplies pour le deuxième prénom
   ([comment les personnes sont appariées](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/#comment-les-personnes-sont-appariées-entrée-organigramme)).
3. Le superviseur de chaque personne est trouvé en remontant les unités : le gestionnaire de sa propre unité (une autre
   personne qu'elle-même), sinon le gestionnaire de l'unité au-dessus, et ainsi de suite. Le gestionnaire propre d'une unité
   relève de l'unité au-dessus.
4. Chaque personne va dans une liste :

| Liste | Signification |
|---|---|
| `ready` | la personne et le superviseur correspondent chacun à exactement un utilisateur : une ligne du plan |
| `rootUsers` | appariée, mais personne au-dessus d'elle : aucun gestionnaire à définir |
| `missingManager` | appariée, mais le superviseur ne correspond à aucun utilisateur, ou à plusieurs |
| `unmatched` | aucun utilisateur, ou plusieurs utilisateurs, portant ce nom |

La lecture des utilisateurs prend quatre appels `pac org fetch`, un par groupe de lettres du nom de famille (A à F, G à L,
M à R, S à Z), afin qu'un grand résultat ne fasse pas déborder `pac`. La liste est mise en cache pendant 24 heures.

## Fichiers de sortie

Écrits sous `tools/.out/`, que Git ignore :

| Fichier | Contient |
|---|---|
| `orgchart-sync-plan.csv` | le plan pour le greffon : `employeeId, employeeName, employeeEmail, managerId, managerName, managerEmail, unit`, une ligne par entrée `ready` |
| `orgchart-sync-plan.json` | les mêmes lignes, plus `rootUsers`, `missingManager` et `unmatched` pour révision |
| `orgchart-match.json` | le rapport d'appariement de `orgchart:match` |
| `orgchart-full.json` | l'organigramme exploré, lorsque `--out` n'est pas fourni |
| `dataverse-users.json` | la liste des utilisateurs en cache |

:::caution[Noms réels]

Chaque fichier dans `tools/.out/` contient des noms réels et des adresses courriel. Ne les validez ni ne les partagez.

:::

## Le vérifier

`pnpm test` exécute les tests unitaires de l'explorateur, du chargeur, de l'imbrication et du générateur de plan. Les commandes de plan affichent
un résumé (personnes dans l'organigramme, prêtes, au sommet, gestionnaire manquant, non appariées) et la ligne
`No changes made to Dataverse`.

Source : le dépôt GitHub privé `orgchart-sync`. Appliquez le plan avec
[OrgChart Manager Sync](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/).
