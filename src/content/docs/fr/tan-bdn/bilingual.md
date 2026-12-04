---
title: "Anglais et français canadien"
---

La page de demande et le carrefour des soumissions Support possèdent un bouton **Français / English** en haut.
Il change l'interface immédiatement sans remonter le formulaire ni effacer les réponses. La langue initiale
est celle que l'utilisateur a choisie auparavant (conservée dans ce navigateur, uniquement lorsqu'il appuie sur le bouton),
sinon sa langue Dynamics (français lorsqu'elle vaut 1036), sinon celle du navigateur. Si le stockage du navigateur
est bloqué, le basculement fonctionne tout de même pour la page courante. La langue du document passe à
`fr-CA` ou `en-CA` pour les technologies d'assistance.

Tout ce que l'application écrit est en français : titres, libellés de champs, indices, textes indicatifs,
choix, réponses Oui/Non, messages de validation, aide à l'approbateur, messages de progression et d'avertissement,
boutons, listes de soumissions et boîtes de dialogue de la commande de ruban. La commande s'exécute dans l'application,
à l'extérieur de la page, elle suit donc la langue Dynamics. Les noms de poste, d'approbateur, de plan et d'employé,
les destinations, les identifiants, les réponses saisies, les courriels et les détails d'erreur Dataverse demeurent exactement
tels qu'ils sont stockés ou retournés.

L'enveloppe Power Apps et le sélecteur de plan natif utilisent les paramètres de langue Power Apps de l'utilisateur ; ce
bouton contrôle uniquement les pages TAN/BDN personnalisées.

## Comment le texte est traduit

- **Les mots du kit** (Suivant, Chargement, Obligatoire, le bouton de bascule lui-même) proviennent du système linguistique
  du kit UI dans `packages/power-kit/ui/i18n/`, si bien que les mêmes mots sont utilisés dans chaque fonctionnalité.
- **Les messages de cette fonctionnalité** sont deux catalogues typés dans `src/features/tan-bdn-request/i18n/` :
  `en/` contient l'anglais, `fr/` le français, et le français possède le type de l'anglais. Une clé
  manquante ou un mauvais paramètre provoque une erreur de compilation, et un test vérifie qu'aucun message français n'est vide.
  Les messages paramétrés sont des fonctions, par exemple `positionNoManager(position)`.
- **Lire un message :** les composants appellent `useMessages()` et lisent `m.key`. Le code hors React
  utilise `text(language, key, ...args)`, et le code qui produit un message pour plus tard (règles,
  progression, erreurs) utilise `msg(key, ...args)`, qui est réaffiché chaque fois que la langue change.
  Les erreurs destinées à l'utilisateur sont des `MessageError` et s'affichent avec `errorText`.
- **Les textes de champs** (libellé, indice, texte indicatif, message obligatoire, options supplémentaires) se trouvent dans `fr/fields.ts`
  par nom de champ. **Les libellés de choix** (listes de choix Dataverse, Oui/Non, modes de transport,
  statuts d'approbation) se trouvent dans `fr/choices.ts` : Dataverse n'a aucun libellé français pour ces options
  (vérifié le 2026-10-30), ils sont donc conservés ici. Un choix qui n'y figure pas est affiché en anglais.
- `page/language.tsx` construit une copie de présentation traduite du formulaire ; le réducteur, les règles
  conditionnelles et la charge utile d'enregistrement continuent d'utiliser les valeurs et libellés d'origine. Les lancements directs depuis un plan et
  le carrefour Support affichent le même `LanguageBar` (le sélecteur du kit) ; `mountPage` fournit la langue aux
  deux. Les demandes enregistrées existantes restent en lecture seule.

Une clé de message et ses deux textes, tels que les fichiers `en/` et `fr/` les contiennent (une esquisse de la forme) :

```ts
// en/messages.ts
export const messages = { "request.saved": "Your request was saved." };

// fr/messages.ts
export const messages = { "request.saved": "Votre demande a été enregistrée." };
```

Pour ajouter un texte, ajoutez la clé à `en/` et sa traduction française à `fr/`, puis utilisez-la. Pour ajouter un champ ou
un choix, ajoutez son français à `fr/fields.ts` ou `fr/choices.ts`.

## Prévisualiser et vérifier

```powershell
pnpm dv:preview tan-bdn-request --data tools/preview/manager-data.json
pnpm exec playwright test
pnpm exec playwright test --config playwright.manager.config.ts
```

Ouvrez `http://localhost:5600/?feature=tan-bdn-request&hub=1`. Essayez les deux langues avant et après
la saisie de réponses, les trois types de plan et une demande enregistrée. Les tests de navigateur vérifient la conservation des réponses,
les restrictions de motif, la validation en français, les identifiants enregistrés inchangés, la persistance de la préférence linguistique,
le stockage bloqué et la vue gestionnaire en lecture seule.

## Mettre à jour les ressources web existantes

Compilez avec `node tools/build.mjs`. Cette modification nécessite le téléversement **à la fois du JavaScript et du CSS**.
Pour la page Support actuellement affichée dans l'application, conservez ces noms de ressources existants :

| Nom de ressource existant | Fichier compilé local |
|---|---|
| `nopspi_nopspi_tan_bdn_view_page` | `dist/nopspi_tan_bdn_request_page.js` |
| `nopspi_nopspi_support_tan_bdn_request_page` | `dist/nopspi_tan_bdn_request_page.css` |

Pour la boîte de dialogue de plan standard, mettez à jour `nopspi_tan_bdn_request_page.js` et
`nopspi_tan_bdn_request_page.css` avec les fichiers correspondants ci-dessus. Les ressources HTML et de commande
n'ont pas besoin d'être modifiées pour le sélecteur de langue. Enregistrez et publiez les ressources mises à jour
en développement/Sandbox, puis fermez et rouvrez la page après avoir actualisé. Passez en production
via le processus de déploiement de solution du projet.
