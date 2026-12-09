---
title: "FAQ et dépannage"
sidebar:
  label: "FAQ et dépannage"
---

> **Pour :** résoudre les questions fréquentes d'installation, de connecteurs, d'expressions et d'empaquetage lorsque vous utilisez `power-flowkit` de manière autonome.

## Trouver le nom unique d'éditeur, le préfixe et le préfixe d'options

`Solution(...)` exige le **nom unique** de l'éditeur (lettres/chiffres/`_`, sans espaces), le **préfixe** (2 à 8 caractères alphanumériques minuscules) et `option_prefix` (entier). Vous n'avez besoin d'aucun script du socle pour les obtenir :

- **Portail Power Apps** : ouvrez [make.powerapps.com](https://make.powerapps.com) > **Solutions** (ou **Paramètres > Éditeurs**) pour lire **Nom** (`unique_name`), **Préfixe** (`prefix`) et **Préfixe de valeur de choix** (`option_prefix`).
- **API Web Dataverse** (connecté dans le navigateur) : consultez `<votre-url-org>/api/data/v9.2/publishers?$select=uniquename,friendlyname,customizationprefix,customizationoptionvalueprefix&$filter=isreadonly eq false`.
- **Power Platform CLI (`pac`)** : lisez `Other/Solution.xml` d'une solution dépaquetée (`<Publisher><UniqueName>`, `<CustomizationPrefix>`, `<CustomizationOptionValuePrefix>`).

## Trouver `operation_id` et les paramètres de n'importe quel connecteur (Peek code)

`connector(connection, operation, parameters)` permet d'appeler **tout** connecteur Microsoft ou personnalisé :

1. Ajoutez l'action dans un flux temporaire du concepteur Power Automate et renseignez des valeurs de test.
2. Ouvrez le menu de l'action (`...`) > **Afficher le code (Peek code)**.
3. Recopiez `"inputs.host.apiId"` (ex. `shared_approvals`), `"inputs.host.operationId"` et chaque clé de `"inputs.parameters"` dans `connector(...)`.

## Faut-il XrmToolBox ou `Power-Platform-Starter` ?

Non. `power-flowkit` n'utilise que la bibliothèque standard Python (`>=3.10`) et génère une archive `.zip` Dataverse standard importable via `make.powerapps.com` ou `pac solution import`. [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) est uniquement un gain de productivité facultatif en dev/test.

## Solutions gérées pour test et production

`power-flowkit` génère toujours une solution **non gérée** destinée à votre environnement de développement. Exportez ensuite la solution en **Gérée** (`pac solution export --managed` ou Pipelines Power Platform) vers test et production : les GUID déterministes et les variables d'environnement assurent des mises à jour propres sans duplication.

## `empty()` échoue sur les choix, nombres et colonnes Oui/Non

La fonction Power Automate `empty(x)` n'accepte que les **chaînes, tableaux et objets**. Utilisée sur un entier de choix, un nombre ou un booléen, elle provoque une erreur à l'exécution.

- Utilisez `is_null(expr)` / `equals(expr, None)` pour les nombres, choix et colonnes Oui/Non.
- Réservez `is_empty(expr)` aux textes, GUID texte et tableaux.

## Erreurs courantes signalées par `check()`

| Message de `check()` | Correction |
|---|---|
| Action `Terminate` utilisant `variables(...)` | Power Automate interdit `variables()` dans `Terminate`. Formatez le message dans un `compose()` préalable ou utilisez `terminate_with_list()`. |
| `outputs('Étape')` lu avant exécution de `'Étape'` | Déplacez `'Étape'` plus haut dans `chain({...})` ou ajoutez `after=ok("Étape")`. |
| Fonction inconnue `'foo'` | Vérifiez l'orthographe dans [Expressions et vérificateur statique](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) (utilisez `null` et jamais `null()`). |
| `items('Boucle')` hors boucle | Vérifiez que le nom correspond à la clé exacte de l'action `foreach(...)` englobante. |
| Variable d'environnement sans préfixe | Préfixez `EnvironmentVariable(schema_name=...)` avec `<prefix>_` correspondant à `Solution.prefix`. |

## Décalage d'un jour sur les colonnes « Date uniquement »

Les colonnes **Date uniquement (Date Only)** stockent minuit UTC sans composante horaire (`2026-06-15T00:00:00Z`). Appeler `convertTimeZone()` vers un fuseau ouest-atlantique retranche 4–5 heures et fait reculer la date au `2026-06-14` ! Formatez directement via `formatDateTime(val, 'yyyy-MM-dd')`.
