---
title: "UI : planificateur et grille d'équipe"
sidebar:
  label: "Planificateur et grille"
---

> **Pour :** bâtir des vues de planification par journées complètes avec `<SchedulerCalendar />`, `<TeamGrid />`, `<BacklogList />`, `<Legend />`, `<Toolbar />` et des calculs de dates `"AAAA-MM-JJ"` insensibles aux fuseaux horaires.

`ui/scheduler` fournit une suite contrôlée et indépendante de Dataverse : votre page détient les données, la date active et la vue, puis réagit aux rappels. Toutes les bornes sont exprimées en chaînes `"AAAA-MM-JJ"` (`DayString`) converties via `logic/dates.ts` afin qu'aucun décalage horaire ni changement d'heure n'affecte un événement.

:::tip[Essayer `SchedulerCalendar` et `TeamGrid` en direct]
Testez les vues mois/semaine/jour et le glisser-déposer depuis le carnet sur l'onglet **Planificateur** de la [Vitrine interactive et galerie UI](/docs/fr/tools/libraries/power-kit/showcase/).
:::

![Calendrier mensuel SchedulerCalendar avec déplacements, brouillon en attente et légende](../../../../../../assets/power-kit/scheduler-calendar.png)

## Types principaux (`ui/scheduler/types.ts`)

| Type | Définition |
|---|---|
| `DayString` | Chaîne calendaire `"AAAA-MM-JJ"` (bornes inclusives). |
| `SchedulerView` | `"month" \| "week" \| "day"`. |
| `ColourKey` | `"c1" \| "c2" \| "c3" \| "c4" \| "c5" \| "c6" \| OutlookColour \| "neutral"`. `c1`–`c6` suivent les jetons `--pp-chart-*` ; `neutral` sert aux entrées non assignées ou collectives. |
| `OutlookColour` | `"red" \| "orange" \| "peach" \| "yellow" \| "green" \| "teal" \| "olive" \| "blue" \| "purple" \| "maroon" \| "steel" \| "dark-steel" \| "gray" \| "dark-gray" \| "black" \| "dark-red" \| "dark-orange" \| "dark-peach" \| "dark-yellow" \| "dark-green" \| "dark-teal" \| "dark-olive" \| "dark-blue" \| "dark-purple" \| "dark-maroon"`. |
| `SchedulerResource` | `{ id: string; title: string }`. |
| `DayChange` | `{ id: string; start: DayString; end: DayString; resourceId?: string \| null }`. `resourceId` vaut `null` lorsqu'une barre est déposée sur la ligne « Non assigné » de `TeamGrid`. |
| `DayRange` | `{ start: DayString; end: DayString; resourceId?: string }`. |
| `OutsideItem` | `{ title: string; days: number }` (élément glissé depuis `BacklogList`). |
| `OutsideDrop` | `{ start: DayString; end: DayString; resourceId?: string }`. |
| `LegendItem` | `{ colour: ColourKey; label: string }`. |

### Propriétés de `SchedulerEvent`

| Propriété | Type | Rôle |
|---|---|---|
| `id` | `string` | Identifiant unique. |
| `title` | `string` | Libellé principal de la barre et description accessible. |
| `start`, `end` | `DayString` | Premier et dernier jour inclus (identiques pour une entrée d'une journée). |
| `resourceIds` | `readonly string[]` | Personnes associées (vide si non assigné). |
| `kind`, `status` | `string` | Catégorie et statut annoncés dans l'infobulle et l'ARIA label. |
| `colour` | `ColourKey` | Couleur de base. |
| `colourTo?` | `OutlookColour` | Produit un dégradé de `colour` vers `colourTo`. |
| `travelBefore`, `travelAfter` | `number` | Jours de déplacement affichés en extensions pointillées plus claires avant/après la barre. |
| `team?` | `boolean` | Si `true`, place l'entrée sur la rangée collective de `TeamGrid` (jours fériés, activités d'équipe). |
| `editable` | `boolean` | Autorise le glisser-déposer, le redimensionnement et le déplacement au clavier. |
| `pending` | `boolean` | Ajoute un contour pointillé, un motif et la mention « En attente » / « Pending ». |
| `flags` | `readonly string[]` | Étiquettes d'alerte (`"Chevauchement"`, `"Fin de semaine"`, etc.). |
| `alert?` | `boolean` | Contrôle explicitement l'affichage de l'icône d'alerte rouge (lorsqu'omis, toute liste `flags` non vide l'affiche). |
| `initials?` | `string` | Initiales dessinées sur la barre pour identifier la personne sans dépendre uniquement de la couleur. |

## `<SchedulerCalendar />` (`ui/scheduler/SchedulerCalendar.tsx`)

Construit sur `react-big-calendar` avec prise en charge complète du clavier :

| Prop | Type | Notes |
|---|---|---|
| `events` | `readonly SchedulerEvent[]` | Entrées à afficher. |
| `resources` | `readonly SchedulerResource[]` | Ressources affichées lorsque `splitByPerson` est actif. |
| `splitByPerson?` | `boolean` | Affiche une bande par personne dans les vues `week` et `day` (ignoré en vue `month` ; les entrées sans personne ne s'y affichent pas). |
| `view` | `SchedulerView` | Vue active (`"month"`, `"week"`, `"day"`). |
| `date` | `DayString` | Date incluse dans la plage affichée. |
| `workHours?` | `{ start: number; end: number }` | Plage horaire ouvrée (défaut `{ start: 7, end: 17 }`), distinguée par `.pp-sc-work` et `.pp-sc-off` dans la grille horaire. |
| `today?` | `DayString` | Date de référence pour la surbrillance et le bouton Aujourd'hui. |
| `hideToolbar?` | `boolean` | Masque `<Toolbar />` si votre page fournit sa propre barre d'en-tête. |
| `allDayOnly?` | `boolean` | Réduit la grille horaire en vues `week`/`day` lorsque toutes les entrées portent sur des journées complètes. |
| `selectedId?` | `string` | Entoure l'entrée sélectionnée d'un anneau visible. |
| `onNavigate` | `(day: DayString) => void` | Navigation Précédent / Suivant / Aujourd'hui. |
| `onViewChange` | `(view: SchedulerView) => void` | Changement de vue. |
| `onMove?`, `onResize?` | `(change: DayChange) => void` | Déclenchés par glissement souris ou clavier (`Gauche`/`Droite` déplace d'un jour, `Maj+Gauche`/`Maj+Droite` redimensionne la fin, `Haut`/`Bas` change de personne lorsque divisé) avec restauration automatique du focus. |
| `onSelect?` | `(id: string) => void` | Clic, `Entrée` ou `Espace` sur une barre. |
| `onCreateRange?` | `(range: DayRange) => void` | Clic ou sélection par glissement sur des jours vides. |
| `outsideItem?`, `onDropFromOutside?` | `OutsideItem \| null`, `(drop: OutsideDrop) => void` | Réception d'éléments glissés depuis `<BacklogList />`. |

- **Cellules mensuelles chargées** : les boutons `"Détails (N)"` et `"Agrandir"` / `"Réduire"` permettent soit de consulter la liste des entrées masquées, soit de déployer la hauteur de la grille mensuelle (toujours déployée à l'impression).
- **Attention aux onglets cachés** : ne montez pas `<SchedulerCalendar />` dans un panneau `<Tabs />` initialement masqué (`hidden` empêche la mesure de hauteur initiale).
- **Poids** : `react-big-calendar` ajoute ~256 Ko minifiés (~79 Ko gzip) uniquement sur la page qui importe le calendrier.

## `<TeamGrid />` (`ui/scheduler/team/TeamGrid.tsx`)

![Grille chronologique TeamGrid par personne avec jauges de charge et BacklogList](../../../../../../assets/power-kit/scheduler-teamgrid.png)

Grille horizontale personne × jour sur 1, 2 ou 4 semaines (`days` = `7`, `14` ou `28` à compter du dimanche `from`) :

| Prop | Type | Notes |
|---|---|---|
| `events`, `resources`, `today`, `hideToolbar`, `selectedId`, `onNavigate`, `onSelect`, `onMove`, `onResize`, `onCreateRange`, `outsideItem`, `onDropFromOutside` | Identiques à `SchedulerCalendar` | Un dépôt sur la rangée « Non assigné » transmet `resourceId: null`. |
| `from` | `DayString` | Premier jour affiché (dimanche). |
| `days` | `number` | `7`, `14` ou `28`. |
| `onWeeks` | `(weeks: number) => void` | Sélecteur 1 / 2 / 4 semaines de `<TeamToolbar />`. |

Affiche une rangée collective lorsque des entrées `team: true` existent, une rangée par personne, et une rangée pour les entrées non assignées, en positionnant chaque barre uniquement par classes CSS.

## Composants et aides complémentaires

| Export | Rôle |
|---|---|
| `<Toolbar label view onPrevious onNext onToday onViewChange />` | Barre autonome (Aujourd'hui, Précédent, Suivant, titre de plage et onglets Mois/Semaine/Jour). |
| `<BacklogList label items onDragStart onDragEnd />` | Liste glissable par glisser-déposer HTML5. Offrez toujours une alternative clavier via formulaire. |
| `<Legend items />` | Légende combinant les pastilles de couleurs (`LegendItem[]`) avec les repères En attente, Déplacement et Alerte. |
| `useSchedulerStrings()` | Retourne `{ text: SchedulerStrings; locale }`. |
| `addDays`, `daysBetween`, `weekday`, `weekStart`, `monthStart`, `monthEnd`, `step` | Arithmétique pure sur chaînes `"AAAA-MM-JJ"` via `Date.UTC`. |
| `rangeOf`, `rangeLabel`, `daysLabel` | Calcul des bornes de vue et libellés localisés via `Intl.DateTimeFormat(..., { timeZone: "UTC" })`. |

## Exemple

```tsx
import { useState } from "react";
import {
  Legend,
  SchedulerCalendar,
  type SchedulerEvent,
  type SchedulerResource,
  type SchedulerView,
} from "@tc-program-integration/power-kit/ui";

const resources: SchedulerResource[] = [
  { id: "u1", title: "Alex Rivera" },
  { id: "u2", title: "Samira Patel" },
];

export function TeamSchedule({ initialEvents }: { initialEvents: SchedulerEvent[] }) {
  const [events, setEvents] = useState(initialEvents);
  const [view, setView] = useState<SchedulerView>("month");
  const [date, setDate] = useState("2026-11-04");

  return (
    <>
      <SchedulerCalendar
        events={events}
        resources={resources}
        splitByPerson
        view={view}
        date={date}
        onNavigate={setDate}
        onViewChange={setView}
        onMove={(change) => {
          setEvents((prev) =>
            prev.map((e) =>
              e.id === change.id
                ? {
                    ...e,
                    start: change.start,
                    end: change.end,
                    resourceIds: change.resourceId ? [change.resourceId] : e.resourceIds,
                  }
                : e,
            ),
          );
        }}
      />
      <Legend
        items={[
          { colour: "blue", label: "Visite sur place" },
          { colour: "teal", label: "Suivi" },
        ]}
      />
    </>
  );
}
```
