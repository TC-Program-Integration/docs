---
title: "Synchronisation des affectations intérimaires (SharePoint vers Dataverse) : Le flux, dev et prod, et la suite"
sidebar:
  label: "Le flux, dev et prod, et la suite"
---

> Partie 3 sur 3 de [Synchronisation des affectations intérimaires (SharePoint vers Dataverse)](/docs/fr/internal/tan-bdn/acting-sync/).

## Flux 1 : SharePoint vers Dataverse (s'exécute en prod)

Il réside dans une **solution** avec une **référence de connexion** pour SharePoint et une pour Dataverse, si bien que
le même flux s'exécute inchangé en dev et en prod (voir « Dev et prod »). Le site et la liste sont
fixes dans le flux ; les deux environnements lisent la même liste.

1. **Récurrence** : une fois par jour (`recurrence("Day", 1)` dans `flow.py`). La liste est petite (environ 15
   éléments jusqu'ici), donc une synchronisation complète quotidienne suffit. Le code ne fixe pas l'heure du jour ; réglez-la dans
   Power Automate si l'exécution doit démarrer à une heure précise.
2. **Obtenir les éléments** (SharePoint) : site `<site>`, liste Acting Table. Paramètres : pagination
   activée, seuil 5000. Aucun filtre : la liste est petite et une lecture complète est ce qui permet au flux de détecter
   les modifications et les suppressions.
3. **Lister les lignes synchronisées** (Dataverse, `nopspi_actingassignments`) : sélectionnez la clé,
   `nopspi_sharepointitemid` et `statecode`, filtre `nopspi_sharepointitemid ne null`. Sert à
   comparer et à trouver les suppressions.
4. **Pour chaque élément SharePoint** (`For_each_SharePoint_item`, concurrence à 1 : chaque ligne ajoute aux
   listes partagées Not matched et Write errors, il ne faut donc pas l'augmenter) :
   1. **Approbateur** (`Find_approver`) : lister les lignes dans `nopspi_approvers`, nombre de lignes 1, filtre
      `nopspi_name eq '<position title>' and statecode eq 0`. Position Title est une colonne Choix, son
      texte se trouve donc sous `Value`. Les choix correspondent exactement aux noms d'approbateurs, aucune table de correspondance
      n'est donc nécessaire.
   2. **Utilisateur** (voir « Correspondance d'utilisateur » ci-dessous) : `Find_user_by_email`
      (`internalemailaddress eq '<lower-case email>' and isdisabled eq false`), puis
      `Find_user_by_name` (`fullname eq '<display name>' and isdisabled eq false`, nombre de lignes 2).
      `Matched_user` choisit la correspondance par courriel, sinon la correspondance par nom lorsqu'un seul utilisateur porte ce nom.
      Name of Actor est une colonne Personne dont le nom interne est `Name` ; son nom complet est
      `Name/DisplayName`. Une colonne Personne ou Choix vide devient `'-'`, ce qui ne correspond à rien, donc
      l'élément va dans Not matched au lieu de faire échouer le flux.
   3. **Dates**, en jours civils : `formatDateTime(<column>, 'yyyy-MM-dd')` pour Start Date et End
      Date, ou `null` lorsque la colonne est vide (un élément sans date de fin ne se termine jamais). Le connecteur
      retourne ces colonnes de date uniquement comme dates locales sans fuseau horaire
      (`2026-07-27T00:00:00.0000000`), elles ne doivent donc pas passer par `convertFromUtc`.
   4. **Mettre à jour ou ajouter** : lorsque l'approbateur et l'utilisateur ont tous deux été trouvés, `Existing_row` (une action Filtrer
      un tableau sur les lignes de l'étape 3) trouve la ligne portant cet ID SharePoint. Mettre à jour si trouvée, sinon
      Ajouter une nouvelle ligne. Définir : `nopspi_position` (`nopspi_approverses(<id>)`), `nopspi_actor`
      (`systemusers(<id>)`), `nopspi_startdate`, `nopspi_enddate` et `nopspi_actingassignment` =
      `<position title> - <user full name>`. Lorsque le poste ou l'utilisateur est introuvable, rien n'est
      écrit pour l'élément : il est ajouté à la liste « Not matched » et sa ligne active existante, le cas échéant,
      est désactivée (`Deactivate_stale_row`), afin qu'une ancienne affectation ne demeure pas active.
   5. **État** : si date de fin < aujourd'hui, c'est-à-dire
      `less(<end date>, formatDateTime(convertFromUtc(utcNow(), 'Eastern Standard Time'), 'yyyy-MM-dd'))`,
      définir `statecode` 1 / `statuscode` 2 (Inactif) ; sinon `statecode` 0 / `statuscode` 1. Une nouvelle ligne est
      déjà active, donc `Set_state_of_new_row` ne s'exécute que lorsque la nouvelle ligne est déjà terminée.
5. **Suppressions** : `SharePoint_IDs` (une action Sélectionner) collecte les ID, et `Rows_removed_from_SharePoint`
   conserve les lignes Dataverse actives de l'étape 3 dont `nopspi_sharepointitemid` n'y figure pas.
   `Deactivate_removed_rows` les désactive (ne les supprime jamais, pour préserver l'historique). Si SharePoint
   n'a retourné aucun élément du tout, rien n'est désactivé ; lorsque Dataverse possède encore des lignes synchronisées, une ligne
   « Removals skipped » s'ajoute à la liste Write errors, afin qu'une lecture vide ou en échec ne puisse pas vider la table.
6. **Sans correspondance (Not matched)** : une ligne dont le poste ou l'utilisateur est introuvable est ajoutée à la liste « Not matched ».
   L'exécution réussit tout de même ; l'historique d'exécution affiche la liste comme avertissement (la sortie `Warning_not_matched`),
   une ligne par élément (ID SharePoint, Position Title, nom, courriel, ce qui n'a pas été trouvé).
7. **Erreurs d'écriture (Write errors)** : si une mise à jour, un ajout, un changement d'état ou une désactivation échoue, son erreur Dataverse
   est ajoutée à la liste « Write errors ». Si cette liste n'est pas vide, l'exécution se termine en échec (`Failed`) avec une
   ligne par élément, Power Automate envoie au propriétaire son avis d'échec habituel par courriel, et l'historique d'exécution
   affiche la liste. L'avertissement Not matched est toujours produit en premier.

Les éléments sans correspondance et les échecs d'écriture sur une ligne n'empêchent pas les autres lignes de se synchroniser.

## Le code

```
flows/
  acting-sync-daily/flow.py        flux 1 : s'exécute une fois par jour
  acting-sync-on-change/flow.py    flux 2 : s'exécute quand un élément Acting Table est créé ou modifié
  lib/
    acting_sync/                   le code que les deux flux partagent
      settings.py
      expressions.py
      steps/ prepare_run.py, find_approver_and_user.py, write_acting_row.py,
             process_one_item.py, deactivate_removed_rows.py, report_problems.py
      tests/ test_daily.py, test_on_change.py
```

Les deux fichiers `flow.py` déclarent uniquement leur flux : nom, déclencheur et ordre des étapes. Chaque dossier de flux
ne contient que son `flow.py`, car `pnpm flows:build` compile chaque `flows/<name>/flow.py`. Le
code sous-jacent d'un flux vit dans `flows/lib/<feature>/`, un paquet Python sans `flow.py`, que la compilation
ignore donc. Son dossier porte le nom de la fonctionnalité, et non du flux, car deux flux le partagent.

| Fichier dans `flows/lib/acting_sync/` | Contenu |
|---|---|
| `settings.py` | Provenance et destination des données |
| `expressions.py` | Noms d'actions et expressions partagées par les étapes |
| `steps/prepare_run.py` | Date du jour, les deux listes de problèmes, les données à comparer |
| `steps/find_approver_and_user.py` | Trouver l'approbateur et l'utilisateur (courriel d'abord, puis nom) |
| `steps/write_acting_row.py` | Mettre à jour ou créer la ligne Dataverse |
| `steps/process_one_item.py` | Traitement d'une ligne SharePoint ; la boucle sur toutes les lignes ou sur la seule ligne modifiée |
| `steps/deactivate_removed_rows.py` | Désactiver les lignes supprimées dans SharePoint (avec la protection contre une lecture vide) et l'ancienne ligne d'un élément sans correspondance |
| `steps/report_problems.py` | Avertir pour les lignes sans correspondance ; terminer l'exécution en échec sur les erreurs d'écriture |
| `tests/test_daily.py`, `tests/test_on_change.py` | Les tests de chaque flux |

`chain()` écrit l'ordre d'exécution dans chaque action, si bien qu'une étape qu'un flux place dans sa chaîne de premier niveau
est une fonction (`today()`, `if_write_errors()`...) qui construit une nouvelle action à chaque appel ; les deux
flux n'en partagent jamais une seule. Un test charge les deux flux dans n'importe quel ordre.

Modèles à reproduire :

- Chaque action porte un nom Python (une variable, ou une fonction pour une étape partagée de premier niveau) ; `chain()` les énumère dans l'ordre d'exécution.
- `catch()` sur chaque écriture, afin qu'une mauvaise ligne n'interrompe pas la boucle. `terminate_with_list()` à la fin
  place chaque erreur d'écriture dans le message d'erreur de l'exécution.
- Les lignes supprimées à la source sont désactivées, jamais supprimées, et uniquement lorsque la lecture source a retourné des éléments.
- Les colonnes SharePoint de date uniquement sont conservées comme dates (`formatDateTime`), sans conversion depuis UTC.

## Dev et prod

La configuration recommandée évite un second flux « dev vers prod » :

- Le flux réside dans la solution. La solution va en dev et en prod ; chaque environnement exécute
  sa propre copie contre la même liste SharePoint. Dev et prod contiennent ainsi toujours les mêmes données
  d'intérim sans copie entre environnements, et rien en dev ne peut écrire en prod.
- Si dev ne doit pas lire la liste en direct, changez `SITE` et `LIST` dans `flows/lib/acting_sync/settings.py` pour pointer vers une copie de test et poussez cette version en dev.

L'autre approche, un flux copiant les lignes de prod vers dev, exige une connexion dotée de droits dans les deux
environnements et doit remapper chaque ID de recherche (approbateurs et utilisateurs diffèrent d'un environnement à l'autre),
ce qui la rend fragile.

## Compte d'exécution du flux

Le flux utilise les connexions SharePoint et Dataverse de son propriétaire. Faites du propriétaire un compte de service ou
l'équipe propriétaire de la solution, non un étudiant qui partira, et accordez-lui la lecture sur la liste et
la création/mise à jour sur `nopspi_actingassignments` uniquement.

## Liste SharePoint

Site `https://<tenant>.sharepoint.com/sites/<site>`, liste `Acting Table`
(son identifiant figure dans les paramètres du flux).

| Colonne | Nom interne | Type | Dans le flux |
|---|---|---|---|
| Title | `Title` | Texte | `items('For_each_SharePoint_item')?['Title']` |
| Name of Actor | `Name` | Personne | `?['Name']?['Email']` |
| Position Title | `PositionTitle` | Choix | `?['PositionTitle']?['Value']` |
| Start Date | `StartDate` | Date | `?['StartDate']` |
| End Date | `EndDate` | Date | `?['EndDate']` |
| Comments | `Comments` | Lignes multiples | `?['Comments']` |

Pour les lister à nouveau :
`https://<tenant>.sharepoint.com/sites/<site>/_api/web/lists/getbytitle('Acting%20Table')/fields?$filter=Hidden%20eq%20false%20and%20ReadOnlyField%20eq%20false&$select=Title,InternalName,TypeAsString`

## Flux 2 : lorsqu'un élément est créé ou modifié

La liste est saisie à la main et modifiée en continu, si bien qu'attendre l'exécution quotidienne pourrait laisser une
entrée active inconnue de la boîte de dialogue. `flows/acting-sync-on-change/flow.py` comble cet écart :

- **Déclencheur** : SharePoint « Lorsqu'un élément est créé ou modifié » sur la même liste, une exécution à la fois.
- **Étapes** : identiques au flux 1 pour un seul élément (`For_each_SharePoint_item` sur `createArray(triggerBody())`) :
  trouver l'approbateur et l'utilisateur, mettre à jour ou ajouter la ligne, définir l'état, ajouter à Not matched, désactiver
  l'ancienne ligne d'un élément qui ne correspond plus. Mêmes règles d'avertissement et d'échec.
- **Absent de ce flux** : les suppressions. Un élément supprimé ne déclenche rien, et une entrée arrivée à échéance non plus.
  Le flux 1 reste le filet de sécurité quotidien pour les deux ; conservez-le donc.
- Ses références de connexion sont `nopspi_ActingSyncOnChangeSharePoint` et `nopspi_ActingSyncOnChangeDataverse` ;
  reliez-les au même compte de service que le flux 1 lors de l'importation de la solution.

## Utilisation dans la boîte de dialogue

La table des approbateurs n'est jamais modifiée, il n'y a donc rien à rétablir lorsqu'une période d'intérim prend fin. La
boîte de dialogue lit les lignes d'intérim lorsqu'elle détecte l'approbateur (`logic/acting.ts`) : une ligne active pour
l'approbateur dont jour de début ≤ aujourd'hui ≤ jour de fin (une date de fin vide reste ouverte ; lorsque plusieurs lignes conviennent, celle
qui a commencé en dernier). L'indice sous « Whose approval are you seeking? » ajoute alors
`Currently acting: Orsolya Szent-Imrey until 2026-07-06.` et la trace de détection indique la même chose.
L'approbateur sélectionné demeure celui de la table des approbateurs ; si les lignes d'intérim ne peuvent pas être lues,
l'approbateur est tout de même trouvé et la trace le signale. Les flux d'approbation devant acheminer vers la personne intérimaire
lisent `nopspi_actingassignments` de la même façon.

## Définition du flux (JSON)

`flow.json` (dans le dépôt du projet) est le flux tel que Power Automate le stocke. Il est **généré** par
`pnpm flows:build` à partir de `flows/acting-sync-daily/flow.py` (le même fichier est écrit dans
`flows/out/ActingSync/flow.json`), et c'est ce que le greffon Flows as Code pousse pour mettre à jour le
flux sans importer toute la solution. Un test (`flows/lib/acting_sync/tests/test_daily.py`) échoue lorsque cette copie
diffère de ce que génère le code, afin qu'elle ne devienne jamais périmée : après avoir modifié le flux, exécutez
`pnpm flows:build` et copiez `flows/out/ActingSync/flow.json` ici.

---

**Précédent :** [Démarrage rapide : pousser le flux](/docs/fr/internal/tan-bdn/acting-sync/02-quick-start/)
