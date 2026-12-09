---
title: "Leçons tirées de TAN-BDN"
---

> **Pour :** comprendre pourquoi le gabarit de départ fonctionne ainsi. Ceci relève de l'historique : les règles
> qui en découlent se trouvent dans les [conventions](/docs/fr/internal/guide/8-reference/project/conventions/).

Le gabarit de départ a été extrait du projet TAN-BDN (une boîte de dialogue de demande de voyage, sa détection
d'approbateur et un flux de synchronisation SharePoint vers Dataverse). Cette page consigne ce qu'il a appris.

## Ressources web

La boîte de dialogue de TAN-BDN a établi ces pratiques, que le gabarit de départ intègre désormais d'office :

| Pratique | Où elle vit maintenant |
|---|---|
| Les options de choix sont chargées depuis les métadonnées, jamais saisies dans le code (une décision prise pendant TAN-BDN). | `Metadata.columnOptions`, la spécification de champ `choice` ; valeurs comparées listées dans `schema.ts` |
| Les noms de jeu d'entités sont lus, non devinés : les tables personnalisées ont des pluriels comme `nopspi_approverses`. | `Metadata.recordPath` |
| Chaque nom Dataverse dans un seul objet de configuration. | `config.ts` par fonctionnalité |
| La boîte de dialogue était vérifiée contre dev avec des requêtes en lecture seule avant chaque changement. | `pnpm dv:q`, `schema.ts`, `pnpm test:dataverse` |
| La boîte de dialogue était développée et testée sur un Xrm simulé au lieu de publier chaque changement. | l'aperçu, le simulateur, les tests unitaires et de navigateur |
| La détection de l'approbateur a été séparée de l'UI qui l'affiche, afin que chacune puisse être testée. | `rules.ts` et le composant de page ; UI réutilisable dans `src/ui` |

## Le flux de synchronisation des intérimaires

| Ce qui s'est passé | Ce que fait maintenant le gabarit de départ |
|---|---|
| L'exécution a échoué et le résumé de Copilot ne disait ni quelle ligne ni pourquoi. | `catch()` sur chaque écriture et `terminate_with_list()` placent chaque problème, avec la ligne et le message Dataverse, dans l'erreur de l'exécution. |
| Les colonnes SharePoint de date uniquement arrivent sous forme de dates locales sans fuseau horaire (`2026-07-27T00:00:00.0000000`) ; `convertFromUtc` échouait dessus. | Utiliser `formatDateTime(x, 'yyyy-MM-dd')` ; noté dans `sharepoint_items`. |
| Les colonnes Personne et Choix ont des structures imbriquées. | Une colonne Personne est `item?['Name']?['Email']`, une colonne Choix `item?['Column']?['Value']`, l'identifiant d'élément `item?['ID']`. Les noms internes peuvent différer des noms complets : lisez les champs de la liste. |
| La dernière étape a échoué avec `"The following functions could not be evaluated: variables"`. | Une action Terminate ne peut pas évaluer `variables()` dans son message. `terminate_with_list()` joint la liste dans une action Composer d'abord et termine avec cette sortie ; `check()` rejette désormais `variables()` dans un Terminate. |
| L'importation de solution a échoué avec `"Invalid character specified for publisher unique name"`. | L'éditeur dans une solution est le **nom unique** ; `Solution.validate` rejette un nom complet. |
| Des lignes saisies à la main avaient de mauvais identifiants SharePoint, et leur appariement a corrompu 10 des 15 lignes. | Laissez la synchronisation créer les lignes ; ne saisissez pas à la main les clés sur lesquelles elle s'apparie. Le correctif a consisté à supprimer ces lignes (après avoir vérifié que seules des tables système les référençaient) et à laisser le flux les recréer. |
| La suppression d'une ligne dans SharePoint ne doit pas supprimer l'historique dans Dataverse. | Les lignes supprimées à la source sont désactivées. |
| Dev et prod avaient besoin du même flux. | Une seule définition ; seules les connexions diffèrent, choisies à l'importation. |
| La boucle principale ajoute à une variable partagée. | Elle s'exécute un élément à la fois (`concurrency=1`). |

## Accès

L'accès conditionnel de l'organisation bloque la connexion par code d'appareil et les applications non approuvées. Les outils ont été
bâtis uniquement sur `pac`, en lecture seule, et le correctif d'équipe proposé se trouve dans
[accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/#la-bonne-solution-pour-laccès-de-léquipe).
`pac` n'a pas de commande de suppression de ligne ; les suppressions s'effectuent dans l'application.
