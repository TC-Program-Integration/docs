---
title: "Votre première fonctionnalité : 2. Construire"
sidebar:
  label: "Construire"
---

> Partie 2 de 6 de [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/). Étapes 1 à 4.

## Étape 1. L'installation est verte

```powershell
setup.cmd -Doctor
```

Elle vérifie les outils sans rien modifier et écrit `doctor-report.txt`. L'absence de ligne **FAIL**
signifie que vous pouvez commencer ; sinon, relancez `setup.cmd`, ou envoyez le rapport à votre mentor.

## Étape 2. Créer la fonctionnalité

```powershell
pnpm new:feature callback-request "Callback request" "Demande de rappel"
pnpm test
pnpm dev
```

Le squelette est une boîte de dialogue fonctionnelle « créer une tâche », déjà ajoutée à `features` dans
`webresources.config.mjs`. Ouvrez `http://localhost:5600/?feature=callback-request` et choisissez un
**contact** comme enregistrement source. Ouvrez `src/features/callback-request/` et lisez chaque fichier une fois
avant de modifier quoi que ce soit : [fichiers d'une fonctionnalité](/docs/fr/internal/guide/8-reference/web-resources/feature-files/) explique à quoi sert chaque fichier.

**Vérifiez par vous-même :** quel fichier ouvririez-vous pour changer un nom de colonne ? Lequel pour changer un
message ? Lequel pour changer la mise en page ? (`config.ts`, `rules.ts`, `CallbackRequestPage.tsx`.)

## Étape 3. Noms, données simulées et le bouton

Les noms Dataverse vivent dans `config.ts` et nulle part ailleurs.

1. **`config.ts`** : définissez la table et les cinq colonnes tirées du [cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/#où-vont-les-données).
   `sourceBinding` retourne la propriété de navigation qui lie le nouvel enregistrement au contact. Conservez également la
   valeur de l'option *Urgent* ici (une constante nommée), et non comme un `2` nu dans les règles.
   La table n'existe pas encore en dev, vous écrivez donc ces noms d'après le cahier des charges ; `pnpm dv:pull`
   les confirmera à l'étape 9.

   La forme de `config.ts` (les noms viennent du cahier des charges ; le squelette du projet contient les autres clés) :

   ```ts
   export const CallbackRequestConfig = {
     pageWebResource: `${WEB_RESOURCE_PREFIX}_callback_request_page.html`, // préfixe injecté par le build
     dialogTitle: { en: "Callback request", fr: "Demande de rappel" },
     target: {
       table: "pidev_callbackrequest",
       columns: {
         topic: "pidev_topic",
         priority: "pidev_priority",
         preferredDate: "pidev_preferreddate",
         phone: "pidev_phone",
         notes: "pidev_notes",
       },
     },
     // La recherche qui lie la demande au contact, sous la forme "<NavigationProperty>@odata.bind"
     sourceBinding: (_sourceTable: string) => "pidev_Contact@odata.bind",
     priority: { urgent: 2 }, // la valeur Urgente, nommée ici, jamais un 2 nu dans les règles
   } as const;
   ```
2. **`schema.ts`** : il est construit à partir de `config.ts`. Il liste la table et les colonnes, ainsi que la colonne de choix
   à partir de laquelle la page lit les options. Vérifiez qu'il correspond à ce que vous avez écrit.
3. **Données simulées** : l'aperçu et les tests utilisent de fausses données, pas Dataverse. Ajoutez votre table aux **deux** fichiers
   `tools/preview/mock-data.json` et `test/fixtures/mock-data.json` : sa colonne de nom, sa colonne d'identifiant,
   son jeu d'entités sans aucun enregistrement, et les options de la colonne de priorité. Le format est dans
   [Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#format-du-fichier-de-données).

   Ce que vous ajoutez à `mock-data.json` pour la nouvelle table (la même entrée va dans les deux fichiers) :

   ```json
   {
     "tables": {
       "pidev_callbackrequest": {
         "nameField": "pidev_topic",
         "idField": "pidev_callbackrequestid",
         "entitySet": "pidev_callbackrequests",
         "records": []
       }
     },
     "choices": {
       "pidev_callbackrequest.pidev_priority": [[0, "Low", "Basse"], [1, "Normal", "Normale"], [2, "Urgent", "Urgente"]]
     }
   }
   ```

4. **Le bouton** : dans `webresources.config.mjs`, ajoutez
   `"callback-request": { label: "Callback request", labelFr: "Demande de rappel", table: "contact" }`
   à `buttons` ([comment faire](/docs/fr/internal/guide/4-build/build-a-feature/#6-décrire-le-bouton-de-commande)). La compilation le transforme en
   bouton que vous créerez en dev à l'étape 9.
5. Rechargez l'aperçu. Si la liste de priorités affiche « Loading... » indéfiniment, la clé de choix simulée
   (`"<table>.<column>"`) ne correspond pas à `config.ts`.

**Vérifiez par vous-même :** `pnpm test` s'exécute toujours. Les propres tests du squelette échouent-ils maintenant ? C'est normal :
ils testent encore une *tâche*. Vous les réécrirez à l'[étape 5](/docs/fr/internal/guide/3-first-feature/first-feature/03-tests-and-component/).

## Étape 4. Le formulaire, les règles et la page

Travaillez dans cet ordre ; l'aperçu montre chaque étape fonctionner avant la suivante.

1. **`page/fields.ts`** : décrivez les cinq champs avec les constructeurs (`text`, `choice`, `date`), en conservant des libellés et des textes indicatifs bilingues `{ en, fr }`. Identifiants :
   `topic`, `priority`, `preferredDate`, `phone`, `notes`. Le champ des notes possède `rows`, mais pas
   `maxLength` (voir la règle 5). Le téléphone est `required` ; la page décide quand cela compte.
2. **`logic/rules.ts`** : l'interface des valeurs, les constantes de longueur exportées (`MAX_TOPIC = 100`, `MAX_NOTES = 500`), puis `validate(values, today, language)` qui retourne le premier
   problème sous la forme `{ field, message }`, ou `null`. Passez la date du jour en paramètre, afin qu'un test puisse la
   fixer, et conservez le paramètre `language: RuleLanguage = "en"` du squelette pour que les messages suivent le sélecteur de langue. Placez la vérification du téléphone dans sa propre petite fonction exportée ; elle est facile à tester isolément.
3. **`page/CallbackRequestPage.tsx`** :
   - `toValues` et `toPayload` font correspondre le formulaire aux valeurs des règles et aux colonnes ;
   - chaque fichier de code et de test doit rester à ou sous la [limite de 175 lignes](/docs/fr/internal/guide/8-reference/project/conventions/) (`test/unit/file-length.test.ts` le vérifie). Comme la page du squelette commence autour de 153 lignes, déplacez `toValues` et `toPayload` dans un fichier voisin `page/payload.ts` (ou extrayez un petit composant de formulaire dans `page/`) avant d'ajouter les nouveaux champs et `isVisible` ;
   - une seule fonction `isVisible(name)` indique si un champ est affiché. Passez-la **à la fois** à
     `FormContext` (ainsi `<Field name="phone" />` ne dessine rien tant qu'il est masqué) et à
     `checkRequired`, afin qu'un champ masqué ne soit jamais obligatoire
     ([Construire une fonctionnalité, étape 4](/docs/fr/internal/guide/4-build/build-a-feature/#4-construire-le-formulaire)) ;
   - disposez les champs avec `Page`, `Row` et `Field` ;
   - mettez à jour l'utilitaire de données de test et le titre de la page.
4. Essayez chaque règle dans l'aperçu. Surveillez le panneau de journalisation : la charge utile doit contenir vos noms de colonnes et
   le lien `@odata.bind`.

**Vérifiez par vous-même :**

- Choisissez *Urgent*, laissez le téléphone vide, enregistrez : quel message s'affiche, sur quel champ, et où se trouve le curseur ?
- Choisissez *Urgent*, puis *Low* : le champ téléphone a-t-il disparu ? Enregistrez avec le téléphone vide : est-ce que ça s'enregistre ?
- Saisissez une date passée et un sujet de 101 caractères : les deux messages apparaissent-ils l'un après l'autre ?

Bloqué ? [Erreurs fréquentes](/docs/fr/internal/guide/4-build/build-a-feature/#erreurs-courantes) répertorie les
causes habituelles.

**Suivant :** [Tester et construire le composant](/docs/fr/internal/guide/3-first-feature/first-feature/03-tests-and-component/).

---

**Précédent :** [1. Le cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/)
