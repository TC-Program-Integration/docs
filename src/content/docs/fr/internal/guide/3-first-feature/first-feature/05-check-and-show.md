---
title: "Votre première fonctionnalité : 5. Vérifier et montrer"
sidebar:
  label: "Vérifier et montrer"
---

> Partie 5 de 6 de [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/). Étapes 8 et 9.

## Étape 8. Exécuter la vérification

```powershell
pnpm first-feature:check          # les deux parties (32 vérifications)
pnpm first-feature:check --web    # partie 1 seule : boîte de dialogue, composant, tests web et compilation (21 vérifications)
pnpm first-feature:check --flow   # partie 2 seule : flux d'alerte, vérifications et compilation des flux (11 vérifications)
```

(`pnpm first-feature:check some-other-name` vérifie une fonctionnalité portant un autre nom ; le dossier du flux est
toujours `flows/callback-alert/`. `--flow` fonctionne sans la partie 1 : il utilise `<prefix>_callbackrequest`
depuis `flows/solution.json`, ou passez `--table <name>`.) Elle fait deux choses, dans l'ordre.

**1. Vos fichiers.** Elle examine les fichiers et affiche `ok` ou `TODO` avec ce qu'il faut faire :

```text
  ok   src/features/callback-request/ has all its files
  TODO page/fields.ts is your own
         -> describe the exercise's fields
```

Elle ne peut pas juger votre code. Elle relève ce qui manque ou reste identique au squelette :

| Elle vérifie | Étape |
|---|---|
| tous les fichiers de la fonctionnalité, et la fonctionnalité dans `features` de `webresources.config.mjs` | 2 |
| le bouton dans `buttons` de `webresources.config.mjs` ; `config.ts` pointant vers une autre table que celle du squelette ; cette table dans les deux fichiers de données simulées | 3 |
| `rules.ts`, `fields.ts` et la page modifiés par rapport au squelette de plus de quelques lignes de code | 4 |
| au moins 5 tests unitaires de plus que ceux du squelette (comptés sur tous les `test/unit/<name>*.test.ts(x)`, hors `CharCounter`) ; un test navigateur qui vous est propre | 5 |
| `CharCounter` dans `page/char-counter/` de la fonctionnalité, utilisé par la page, avec son propre test | 6 |
| `flows/callback-alert/flow.py` avec le déclencheur sur votre table et son filtre, les deux lectures `GetItem`, le courriel, `NoOwnerEmail` et un try/catch ; au moins 5 tests dans `flows/tests/test_callback_alert.py` | 7 |

Corrigez d'abord les lignes TODO.

**2. Vérifications de qualité**, uniquement lorsque les fichiers sont tous `ok` : formatage, linter, vérification des types, tests
unitaires avec leur seuil de couverture, test navigateur de votre fonctionnalité, vérifications et tests de flux, compilation
des flux et compilation des ressources web (qui doit produire votre page dans `dist/`). Une étape en échec affiche la
fin de sa sortie ; corrigez-la et relancez la vérification.

Elle se termine par une ligne :

```text
READY. 32 checks passed.
```

ou `NOT READY: 2 of 32 checks left.` READY signifie « rien ne manque ni n'est cassé ». Cela ne signifie pas
« bon » : c'est le rôle de la revue. Copiez toute la sortie pour votre mentor.

## Étape 9. Revue, puis dev

1. **Revue.** Votre mentor lit le code avec vous ([ce qu'il examine](/docs/fr/internal/guide/3-first-feature/first-feature/06-for-the-mentor/)). Attendez-vous à des
   commentaires ; les corriger fait partie de l'exercice. Relancez la vérification après chaque correction.
2. **Déployer en dev.** Suivez [Déployer votre première solution](/docs/fr/internal/guide/6-ship/deploy/01-first-time/) : ce guide
   utilise cet exercice comme exemple. Avec votre mentor, vous créez la table *Callback request* — soit
   en code (`pnpm schema:init`, `pnpm build` et **Schema as Code** dans XrmToolBox,
   [comment faire](/docs/fr/internal/guide/6-ship/deploy/02-solution-and-table/#ou--la-solution-et-la-table-en-code)), soit
   à la main comme l'indique [le cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/#où-vont-les-données) — puis
   vous poussez les ressources web avec le fichier de liens que `pnpm build` a généré, créez le bouton à
   partir de `dist/deploy.json` et poussez le flux.
3. **Comparer les noms.** Maintenant que la table existe, `pnpm dv:pull pidev_callbackrequest --columns
   pidev_topic,pidev_priority,pidev_preferreddate,pidev_phone,pidev_notes` affiche les vrais noms et
   options, et `pnpm test:dataverse` vérifie votre `schema.ts`. Si un vrai nom diffère de votre
   supposition (une propriété de navigation d'une colonne de recherche, une colonne), modifiez `config.ts` et
   `flows/callback-alert/settings.py`, pas le code.
4. **L'essayer pour de vrai** sur un contact : une demande normale, une demande Urgent avec un téléphone, une qu'une
   règle doit refuser. Ouvrez les enregistrements sauvegardés dans l'application et comparez-les à votre charge utile.
   `pnpm dv:verify` confirme que les ressources web, le bouton et le flux sont présents et que le flux est
   activé ; l'onglet **Runs** de Flows as Code montre que la demande Urgent a démarré une exécution, et les autres
   aucune (si l'onglet reste vide, l'historique d'exécution du flux dans Power Automate affiche la même chose). Vérifiez
   que le propriétaire a bien reçu le courriel.

Vous avez terminé lorsque la vérification affiche READY, que la revue est terminée et que les trois demandes ci-dessus fonctionnent
en dev, flux compris. Prévenez votre mentor ; votre première vraie tâche suit ensuite.

:::note[Partie 2 seule (sans boîte de dialogue)]
Si vous avez uniquement construit le flux d'alerte :
1. Créez la table avec `pnpm schema:init`, `pnpm schema:build` et **Schema as Code** (ou à la main),
   puis lancez `pnpm test:dataverse` (la commande vérifie `dist/schema.json` même sans dossier de fonctionnalité).
2. Poussez le flux et vérifiez-le avec `pnpm dv:verify --flows`.
3. Testez-le en direct en ajoutant des lignes *Callback request* directement dans Power Apps (liées à un contact) :
   une demande Normal (aucune exécution), une demande Urgent (courriel au propriétaire), et une demande Urgent
   pour un contact dont le propriétaire n'a pas de courriel (exécution Failed avec `NoOwnerEmail`).
:::

## Lorsque cela ne fonctionne pas

| Symptôme | À consulter |
|---|---|
| La vérification dit qu'un fichier n'est « pas le vôtre » alors que vous l'avez modifié | elle compte les nouvelles lignes de code (pas les commentaires) ; une vraie modification des règles, des champs ou de la page dépasse quelques lignes |
| `test/unit/file-length.test.ts` échoue au-delà de 175 lignes | déplacez `toValues`/`toPayload` dans `page/payload.ts` ou déplacez les tests de règles pures dans `test/unit/callback-request-rules.test.ts` |
| Le linter signale qu'un commentaire de documentation manque | chaque fonction, interface et type dans `src/` en exige un |
| Les tests passent mais le test navigateur échoue | l'aperçu affiche un champ que le test ne remplit pas, ou le test utilise un identifiant qui a changé |
| La vérification de couverture échoue | une branche de vos règles ou de votre page n'est pas testée : ouvrez `test/.coverage/index.html` après `pnpm test:coverage` |
| `pnpm flows:build` liste des problèmes | une action attend une action hors de sa portée, ou une expression nomme une action qui n'existe pas : [règles et tests](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/) |
| La compilation avertit au sujet de `buttons.callback-request` | le `label` ou le `table` du bouton manque, ou la fonctionnalité ne figure pas dans `features` |
| L'enregistrement en dev échoue avec une erreur de « propriété de navigation » | le nom de la colonne de recherche ou sa casse : [erreurs fréquentes](/docs/fr/internal/guide/4-build/build-a-feature/#erreurs-courantes) |
| Le bouton ou la boîte de dialogue ne fonctionne pas en dev | [Dépannage : le bouton ou la boîte de dialogue](/docs/fr/internal/guide/9-help/troubleshooting/#le-bouton-ou-la-boîte-de-dialogue) |
| Le flux ne démarre pas, ou son exécution échoue | [Lorsqu'un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/) |
| Tout autre problème d'installation ou d'outils | [Dépannage](/docs/fr/internal/guide/9-help/troubleshooting/) |

---

**Précédent :** [4. Le flux d'alerte](/docs/fr/internal/guide/3-first-feature/first-feature/04-alert-flow/)
