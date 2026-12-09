---
title: "Votre première fonctionnalité : 1. Le cahier des charges"
sidebar:
  label: "Le cahier des charges"
---

> Partie 1 de 6 de [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/).

## Ce que voit l'utilisateur

Un bouton de commande **Callback request** (*Demande de rappel*) sur le formulaire d'un contact ouvre une boîte de dialogue bilingue (anglais et français) intitulée **Callback request** (*Demande de rappel*), en conservant le sélecteur de langue du squelette.
L'utilisateur la remplit et enregistre ; la boîte de dialogue indique que c'est enregistré et propose d'ouvrir le nouvel enregistrement.

| Champ | Libellé français | Type | Obligatoire | Notes |
|---|---|---|---|---|
| Topic | Sujet | texte | oui | jusqu'à 100 caractères |
| Priority | Priorité | choix | non | Low / Basse, Normal / Normale, Urgent / Urgente |
| Preferred date | Date souhaitée | date | non | |
| Phone | Téléphone | texte | **uniquement** pour une demande Urgent | affiché uniquement lorsque la priorité est Urgent |
| Notes | Notes | zone de texte, 4 lignes | non | jusqu'à 500 caractères ; un compteur de caractères s'affiche en dessous |

## Les règles

1. Le sujet (*topic*) est obligatoire et compte au plus 100 caractères.
2. La date préférée (*preferred date*) peut être aujourd'hui ou plus tard, jamais dans le passé.
3. Lorsque la priorité est **Urgent**, le numéro de téléphone (*phone*) est obligatoire et doit ressembler à un numéro de téléphone : uniquement des
   chiffres, des espaces et `+ - ( )`, avec au moins 7 chiffres.
4. Pour toute autre priorité (ou aucune), le champ téléphone n'est **pas affiché** et n'est pas obligatoire.
5. Les notes comptent au plus 500 caractères. La zone de texte doit tout de même laisser l'utilisateur saisir au-delà de 500, afin que le
   compteur puisse signaler le problème ; la règle le signale à l'enregistrement.
6. Le message d'une règle apparaît sous le champ concerné, et le curseur se place dans ce champ.
7. Si l'enregistrement échoue, la boîte de dialogue affiche l'erreur et l'utilisateur peut réessayer.

## Le flux

Lorsqu'une demande de rappel **Urgent** est créée, un flux envoie un courriel au **propriétaire du contact** auquel elle est
liée : le nom du contact, le sujet, le téléphone, la date préférée et les notes. Si le propriétaire n'a
aucune adresse courriel, ou si autre chose échoue, l'exécution se termine en état Failed avec un message clair. La liste complète
des exigences (F1 à F6) se trouve dans [4. Le flux d'alerte](/docs/fr/internal/guide/3-first-feature/first-feature/04-alert-flow/).

## Où vont les données

La page crée un enregistrement dans une **nouvelle table**. Les noms ci-dessous utilisent le préfixe `pidev` ; si le
préfixe d'éditeur de votre projet est différent, votre mentor vous indiquera lequel utiliser à la place.

| Partie | Nom |
|---|---|
| Table (nom logique) | `pidev_callbackrequest`, nom complet *Callback request* |
| Jeu d'entités (*Entity set*) | `pidev_callbackrequests` |
| Colonne de nom principale | `pidev_topic` |
| Autres colonnes | `pidev_preferreddate` (date uniquement), `pidev_priority` (choix), `pidev_phone`, `pidev_notes` |
| Options de priorité | Low = 0, Normal = 1, Urgent = 2 |
| Lien vers le contact | une colonne de recherche vers *contact*, définie avec la propriété de navigation `pidev_Contact` |

Le lien est défini lors de la création de l'enregistrement, avec `"pidev_Contact@odata.bind": "/contacts(<id>)"`. La
casse d'une propriété de navigation est importante. Dans l'environnement dev, le vrai nom peut différer ; examinez
les relations de la table dans Power Apps, et modifiez uniquement `config.ts`.

Une demande complète, telle que la page l'envoie à l'API Web (les identifiants sont fictifs) :

```json
{
  "pidev_topic": "Renouvellement de la formation",
  "pidev_preferreddate": "2026-12-15",
  "pidev_priority": 2,
  "pidev_phone": "613-555-0142",
  "pidev_notes": "A demandé des précisions sur le cours de niveau 4.",
  "pidev_Contact@odata.bind": "/contacts(3b1e0c9d-4f2a-4e6b-8a7c-5d9e1f0a2b3c)"
}
```

La priorité est le nombre `2`, et non le texte `Urgent` : le flux compare aussi des nombres.

:::note[Schema as Code]
`pnpm schema:init` crée `schema/callback-request.ts` avec cette table exacte (y compris les valeurs de priorité `0, 1, 2` et les libellés français). À l'étape 9, vous pouvez la pousser avec **Schema as Code** dans XrmToolBox ou créer la table à la main dans le portail.
:::

## Le petit composant UI

`CharCounter` affiche `123 / 500` sous un champ texte et passe en rouge, en ajoutant ` (too long)` en anglais ou ` (trop long)` en français (via `useLanguage()` depuis `@ui`), lorsque le texte dépasse la limite. Il accepte deux propriétés (*props*), le texte et le maximum, et ne sait rien des
notes ni de Dataverse. Il vit dans votre fonctionnalité, dans `page/char-counter/` : construit comme un composant du kit UI, il
pourrait rejoindre le kit partagé plus tard si d'autres pages en ont besoin.

## Ce que signifie « terminé »

- chaque règle ci-dessus fonctionne dans l'aperçu, et le passage entre l'anglais et le français met à jour le titre, les libellés, les choix, les messages de validation et l'avertissement de `CharCounter` ;
- les tests unitaires couvrent chaque règle à sa limite (100 et 101 caractères, aujourd'hui et hier, 6 et 7
  chiffres, 500 et 501 caractères) ainsi que le comportement de la page ;
- un test navigateur suit une demande Urgent de l'ouverture jusqu'à l'enregistrement ;
- `CharCounter` dispose de son propre test ;
- le flux d'alerte se compile, passe ses tests et réalise ce que F1 à F6 demandent ;
- `pnpm first-feature:check` affiche **READY** ;
- votre mentor l'a révisé, et tout fonctionne dans l'environnement dev, flux compris.

**Suivant :** [Construire](/docs/fr/internal/guide/3-first-feature/first-feature/02-build/).

---

**Précédent :** [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/)
