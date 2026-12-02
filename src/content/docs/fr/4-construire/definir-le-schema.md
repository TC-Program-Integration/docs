---
title: "Définir le schéma et lire les vraies données"
---

> **Pour :** déclarer vos tables, colonnes et listes de choix bilingues en TypeScript avec `@schema-dsl`, et inspecter un environnement Dataverse réel en lecture seule avec `pac`.
> **Résultat :** un fichier `schema/out/schema.json` prêt pour **Schema as Code** et des données simulées fidèles au réel.

## 1. Définir le schéma en code (`@schema-dsl`)

Le dossier `schema/` décrit vos tables et colonnes Dataverse en TypeScript typé avec prise en charge native de l'anglais et du français (`label(en, fr)`) :

```ts
import { choiceSet, column, label, schema, table } from "@schema-dsl";

const visitType = choiceSet("app_visittype", label("Visit type", "Type de visite"), [
  { value: 100000000, label: label("Planned", "Planifiée") },
  { value: 100000001, label: label("Follow-up", "Suivi") },
]);

const siteVisit = table("app_sitevisit", {
  displayName: label("Site visit", "Visite terrain"),
  pluralName: label("Site visits", "Visites terrain"),
  primaryColumn: column.string("app_name", label("Summary", "Résumé"), { maxLength: 200, required: true }),
  columns: [
    column.choice("app_type", label("Type", "Type"), visitType),
    column.dateOnly("app_visitdate", label("Visit date", "Date de visite")),
  ],
});

export default schema({ publisherPrefix: "app", tables: [siteVisit], choiceSets: [visitType] });
```

Compilez et validez le schéma avec :

```powershell
pnpm schema:build
```

L'outil XrmToolBox **Schema as Code** lit ensuite `schema/out/schema.json`, compare avec l'environnement **dev** et crée les tables, colonnes et étiquettes `1033` / `1036`.

## 2. Lire les vraies métadonnées et données (`dv:*`)

Une fois connecté avec `pac auth create`, utilisez les commandes en lecture seule :

| Commande | Ce qu'elle inspecte |
|---|---|
| `pac org who` | L'utilisateur courant, l'organisation et l'URL de l'environnement actif |
| `pnpm dv:access` | Les droits, rôles de sécurité et l'appartenance de l'utilisateur dans Dataverse |
| `pnpm dv:q tools/queries/my-user.xml` | Lit l'enregistrement `systemuser` de votre compte |
| `pnpm dv:q tools/queries/choice-options.xml` | Exécute une requête FetchXML en lecture seule sur les choix |
| `pnpm dv:pull --table task --select subject,prioritycode --choices task.prioritycode` | Extrait un échantillon réel (avec options `1033` et `1036`) prêt à coller dans `mock-data.json` |
| `pnpm dv:verify` | Vérifie en dev que les ressources web, boutons et flux sont à jour |

:::caution[Anonymiser les données réelles]

Si vous extrayez des lignes avec `pnpm dv:pull` pour enrichir `mock-data.json`, remplacez systématiquement tout nom, courriel ou renseignement personnel par des valeurs fictives avant de valider dans Git.

:::
