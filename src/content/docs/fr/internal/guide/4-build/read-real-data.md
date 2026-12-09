---
title: "Lire des données réelles"
---

> **Pour :** examiner une table réelle avant d'écrire du code et garder votre code en phase avec celle-ci.
> **Nécessite :** pac connecté à l'environnement de développement.

Trois commandes lisent Dataverse. Toutes passent par pac avec votre propre connexion, et toutes ne font que **lire** : rien ici ne peut modifier des données ni des personnalisations ([comment les outils accèdent à Dataverse](/docs/fr/internal/guide/9-help/access-and-security/)).

| Commande | Utilité |
|---|---|
| `pnpm dv:q` | poser n'importe quelle question en FetchXML et afficher les lignes |
| `pnpm dv:pull` | récupérer les vrais noms d'une table, ses choix et quelques lignes dans `config.ts` et les données simulées |
| `pnpm test:dataverse` | vérifier que l'environnement possède toujours tout ce que liste le fichier `schema.ts` de chaque fonctionnalité |

Chacune accepte un autre environnement que l'environnement actif de pac : `--env https://<org>.crm3.dynamics.com` pour `dv:q` et `dv:pull`, `$env:DATAVERSE_URL="https://<org>.crm3.dynamics.com"` pour `test:dataverse`.

## 1. Poser une question avec pnpm dv:q

```powershell
pnpm dv:q tools/queries/my-user.xml
```

| Fichier de requête dans `tools/queries/` | Affiche |
|---|---|
| `my-user.xml` | votre propre enregistrement utilisateur : une vérification rapide que pac est connecté à la bonne organisation |
| `table-names.xml` | le nom logique d'une table, son nom d'ensemble d'entités et son code de type |
| `choice-options.xml` | les valeurs et libellés d'une colonne de choix |
| `recent-records.xml` | les dernières lignes d'une table |
| `publishers.xml` | les éditeurs avec leur nom unique et leurs préfixes |

Chaque fichier commence par un commentaire indiquant ce qu'il faut modifier. Pour votre propre requête, copiez le fichier le plus proche, changez l'entité et les attributs, puis exécutez-la :

```xml
<fetch count="10">
  <entity name="task">                       <!-- nom logique, en minuscules -->
    <attribute name="subject" />
    <attribute name="prioritycode" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order attribute="createdon" descending="true" />
  </entity>
</fetch>
```

Une courte requête peut aussi être passée en ligne :

```powershell
pnpm dv:q "<fetch count='5'><entity name='account'><attribute name='name'/></entity></fetch>"
```

- Utilisez `count`, pas `top` : pac pagine lui-même les résultats (l'outil convertit `top` pour vous).
- Les jointures utilisent `<link-entity>` ; FetchXML peut aussi agréger. Le FetchXML d'une vue est un bon point de départ : dans la recherche avancée classique, **Télécharger FetchXML** (**Download FetchXML**) le fournit.
- La dernière requête et sa sortie sont enregistrées dans `tools/.out/last-query.txt`.
- Les choix reviennent sous forme de nombres et les colonnes de recherche sous forme d'identifiants, tels que l'API les stocke ; l'application affiche les libellés et les noms. En cas de doute, comparez avec la même ligne dans l'application.

Lorsque la sortie révèle un cas que votre code doit traiter, ajoutez-le aux données simulées et à un test.

## 2. Extraire une table dans la configuration et les données simulées

`pnpm dv:pull` lit les noms d'une table afin que vous n'ayez pas à les saisir à la main. Indiquez la table (nom logique, en minuscules) et les colonnes que votre fonctionnalité écrit :

```powershell
pnpm dv:pull pidev_sitevisit --columns pidev_name,pidev_visitdate,pidev_status
```

La commande affiche un bloc `target` à coller dans `config.ts`, avec l'ensemble d'entités en commentaire, ainsi que les colonnes de choix trouvées :

```ts
  target: {
    table: "pidev_sitevisit", // Ensemble d'entités Web API : pidev_sitevisits
    columns: {
      name: "pidev_name",
      visitdate: "pidev_visitdate",
      status: "pidev_status",
    },
  },
```

Renommez les clés comme vous le souhaitez (`visitDate`) ; les valeurs sont les vrais noms de colonnes.

| Option | Effet |
|---|---|
| `--into tools/preview/mock-data.json` | ajoute la table (ensemble d'entités, colonne d'identifiant, lignes) et ses options de choix à ce fichier de données simulées. Relancez-la avec `test/fixtures/mock-data.json` pour les tests |
| `--name-field <column>` | la colonne de nom principal de la table, écrite comme `nameField` dans les données simulées |
| `--id-field <column>` | la colonne d'identifiant ; par défaut `<table>id` (les activités telles que `task` utilisent `activityid`) |
| `--records 3` | récupère aussi 3 lignes réelles |
| `--env <org url>` | un autre environnement |

Le résultat est également enregistré dans `tools/.out/pull-<table>.json`.

:::caution[Les vraies lignes sont de vraies données]

`--records` copie des lignes depuis l'environnement. Avant de valider les données simulées dans Git, remplacez les noms, adresses courriel, numéros de téléphone et tout autre renseignement personnel par des valeurs fictives.

:::

`dv:pull` ne lit pas les relations : la propriété de navigation d'une colonne de recherche (pour `@odata.bind`) et les noms de relations N:N proviennent de Power Apps, table > **Relations** (**Relationships**). Le format des données simulées est décrit dans [Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#format-du-fichier-de-données).

## 3. Continuer à vérifier avec pnpm test:dataverse

Le fichier `schema.ts` de chaque fonctionnalité liste les tables, colonnes, valeurs de choix, enregistrements et relations N:N sur lesquels elle s'appuie ([format](/docs/fr/internal/guide/8-reference/web-resources/feature-files/#schemats)). `pnpm test:dataverse` vérifie chacun d'eux dans l'environnement :

```powershell
pnpm test:dataverse                                                        # environnement actif de pac
$env:DATAVERSE_URL="https://<org>.crm3.dynamics.com"; pnpm test:dataverse  # un autre environnement
```

Un échec nomme la table et chaque colonne, valeur ou libellé manquant. Exécutez cette commande après avoir modifié `config.ts`, et avant chaque déploiement, sur chaque environnement cible. Si pac n'est pas connecté, la commande l'indique et s'arrête : connectez-vous avec `pac auth create --environment <org url>`.

**Suivant :** [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/)
