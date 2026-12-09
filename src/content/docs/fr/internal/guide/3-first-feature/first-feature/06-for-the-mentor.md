---
title: "Votre première fonctionnalité : pour le mentor"
sidebar:
  label: "Pour le mentor"
---

> Partie 6 de 6 de [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/). **Pour :** la personne qui révise l'exercice.

La vérification prouve que rien ne manque et que tout passe. Votre revue détermine si l'étudiant
a compris ce qu'il a construit. Environ une heure : lisez le code avec lui, posez quatre questions,
observez le test en dev, flux compris. Si l'étudiant n'a réalisé que la partie 1 (`--web`) ou que la
partie 2 (`--flow`), examinez uniquement les lignes et questions de cette partie (questions 1, 2 et 4
pour la partie 1 ; question 3 pour la partie 2).

## Lire le code

| Examiner | Bon |
|---|---|
| `config.ts` | chaque nom Dataverse s'y trouve ; la valeur Urgent est une constante nommée ; aucun nom ailleurs |
| `logic/rules.ts` | fonctions pures ; la date du jour est un paramètre ; messages bilingues EN/FR (paramètre `language`) ; les limites sont exportées et utilisées par la page |
| `page/fields.ts` | spécifications uniquement, aucune logique ; libellés bilingues `{ en, fr }` ; `notes` n'a pas de `maxLength` (règle 5) ; les identifiants sont ceux que les tests utilisent |
| `CallbackRequestPage.tsx` | un seul `isVisible` utilisé par la mise en page et par `checkRequired` ; `toPayload` (ici ou dans `page/payload.ts` pour rester sous 175 lignes) est le seul endroit où les colonnes sont associées ; aucun `style={...}`, aucune chaîne HTML |
| tests unitaires | limites des deux côtés ; les noms se lisent comme des phrases ; aucun test ne répète l'implémentation |
| le test navigateur | suit un parcours utilisateur ; lit la charge utile, pas seulement l'écran |
| `flows/callback-alert/` | le filtre est dans le déclencheur ; noms uniquement dans `settings.py` ; importation relative `from .settings import ...` et `flow = Flow(...)` au niveau du module ; une condition, et non un espoir, pour le courriel manquant ; chaque étape dans la portée try ; le catch se termine par un Terminate |
| `flows/tests/test_callback_alert.py` | l'ordre, le filtre du déclencheur, les champs du courriel et les deux chemins d'échec sont vérifiés ; il ne fait pas que relire les propres constantes du flux |
| `CharCounter` | ne sait rien des notes ni de Dataverse ; propriétés documentées ; avertissement bilingue via `useLanguage()` ; annoncé aux lecteurs d'écran ; possède son propre test |

Demandez à l'étudiant de casser une règle exprès (remplacer `100` par `101`) et de montrer quel test échoue. Si
aucun n'échoue, les tests ne testent pas cette règle.

## Quatre questions

1. Pourquoi `validate` est-il dans son propre fichier et non dans la page ? *(Il est pur, donc il est testé sans
   page ni Dataverse ; la page ne fait que dessiner.)*
2. Une demande Urgent est enregistrée, puis l'appel de création échoue à mi-chemin. Que voit l'utilisateur, et que
   reste-t-il dans Dataverse ? *(L'erreur et un bouton Enregistrer qui fonctionne ; `createThen` supprime un enregistrement à moitié enregistré.)*
3. Pourquoi le filtre Urgent est-il dans le déclencheur du flux et non dans une condition après lui ? *(Une condition à l'intérieur du flux démarre quand même une exécution pour chaque demande, qui se termine ensuite tôt ; le filtre de déclencheur ne démarre aucune exécution du tout, donc l'historique et le quota ne montrent que le vrai travail.)*
4. Pourquoi le téléphone n'est-il pas obligatoire lorsqu'il est masqué ? *(Le caractère obligatoire est vérifié uniquement pour les champs visibles, donc
   masqué et obligatoire ne peuvent jamais se contredire.)*

## Le test en dev

- le flux se trouve dans la solution du projet avec ses deux références de connexion (Dataverse, Outlook) pointant vers une connexion qui appartient à un compte de service ou d'équipe, pas à l'étudiant ;
- une demande Urgent démarre exactement une exécution, qui envoie un courriel au propriétaire du contact ; une demande Normal n'en démarre aucune ;
- un contact dont le propriétaire n'a pas de courriel produit une exécution Failed avec le message `NoOwnerEmail` ;
- la table existe dans la solution du projet, avec les noms de `config.ts` ; `pnpm test:dataverse` passe ;
- les ressources web ont été poussées avec le fichier de liens et le bouton créé à partir de `dist/deploy.json`,
  non saisi à la main ; `pnpm dv:verify` passe ;
- le bouton de commande se trouve sur le formulaire de contact et ouvre la boîte de dialogue ;
- une demande normale, une demande Urgent avec un téléphone et une demande refusée (sans téléphone ; date passée) se comportent comme
  l'indique le cahier des charges, et les enregistrements sauvegardés sont liés au contact.
- **Partie 2 seule (sans boîte de dialogue) :** `pnpm dv:verify --flows` vérifie le flux sans ressources web,
  `pnpm test:dataverse` vérifie `dist/schema.json` (si la table est créée avec Schema as Code), et les
  lignes d'essai ci-dessus peuvent être ajoutées directement dans la table *Callback request* sur Power Apps.

## Approbation

Sortie READY collée, commentaires de revue corrigés, test en dev effectué. Consignez la date et le réviseur dans
l'outil que votre équipe utilise pour l'intégration. La fonctionnalité de l'étudiant est un exercice, pas une partie du
projet : ne la fusionnez pas. Gardez la branche comme référence, ou supprimez-la ; sur une branche partagée, retirez
`callback-request` de `features` et `buttons` dans `webresources.config.mjs`, ses dossiers dans
`src/features/`, `test/` et `flows/` (ainsi que `schema/` si `pnpm schema:init` n'a été lancé que pour l'exercice).

---

**Précédent :** [5. Vérifier et montrer](/docs/fr/internal/guide/3-first-feature/first-feature/05-check-and-show/)
