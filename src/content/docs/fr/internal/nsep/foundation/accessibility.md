---
title: "Accessibilité"
sidebar:
  label: "Accessibilité"
---

> **Pour :** l'équipe du PNES et la personne qui maintient l'application. **Résultat :** chaque page de l'application est
> vérifiée selon les règles WCAG 2.1 AA dans les tests de navigateur ; un nouveau problème d'accessibilité fait donc échouer
> la compilation.

## Ce qui est vérifié

Les tests de navigateur (`pnpm test:e2e`) ouvrent chaque page de l'application dans Chromium et y lancent axe, un outil de
vérification de l'accessibilité (`test/e2e/a11y.spec.ts`, avec `@axe-core/playwright`). La vérification applique les règles
marquées `wcag2a`, `wcag2aa`, `wcag21a` et `wcag21aa`, soit les règles WCAG 2.1 des niveaux A et AA. Une page qui présente
une anomalie fait échouer son test. L'échec nomme chaque règle, son impact et les éléments concernés.

Les pages vérifiées sont la synchronisation Formulaires GC, Aide, Vérification du formulaire de réception, Carte du
formulaire, Ordre du formulaire de réception, Mon travail, Étape suivante, Messages des exploitants et Calendrier. Une nouvelle
page est ajoutée à la liste de `a11y.spec.ts` lors de sa création.

## Exceptions

Une anomalie dans un composant de power-kit n'est pas corrigée dans le code du PNES. Elle est exclue dans
`test/e2e/helpers/axe.ts` par sa règle et par l'élément concerné, avec son responsable nommé, afin que le reste de la page
soit toujours vérifié. L'exception est retirée lorsque le kit est corrigé.

Au moment de la rédaction, il n'en reste qu'une : le calendrier du planificateur donne à chaque ligne d'événement
`role="row"` sans cellules enfants (`aria-required-children`, sur `.rbc-row-content`). Le SchedulerCalendar de power-kit
doit la corriger.

## Ce que la vérification ne couvre pas

La vérification trouve les problèmes qu'une machine peut tester. Elle ne remplace pas une vérification manuelle au clavier
et avec un lecteur d'écran pour un nouvel écran.

## Où corriger

- Un problème dans le code du PNES (une page ou une fonctionnalité) : corrigez le balisage ou le composant. Le test réussit
  de nouveau.
- Un problème dans un composant du kit : corrigez-le dans le paquet power-kit, publiez-le, mettez à jour le gabarit, puis
  retirez son exception de `test/e2e/helpers/axe.ts`.
