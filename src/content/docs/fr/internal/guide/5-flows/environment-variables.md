---
title: "Variables d'environnement"
---

> **Pour :** une valeur de flux qui diffère entre dev, test et prod : une boîte aux lettres, une adresse web, une limite.
> **Résultat :** un flux qui lit la valeur par un paramètre, une solution qui crée la variable à
> l'importation, et une valeur définie dans chaque environnement. La référence se trouve dans [flowkit](/docs/fr/tools/libraries/power-flowkit/environment-variables/).

Une variable d'environnement Dataverse est un paramètre nommé dans la solution. Un flux la lit par l'intermédiaire d'un
paramètre, de sorte que le code du flux reste identique dans chaque environnement et que seule la valeur change.

## 1. La déclarer

Déclarez chaque variable une seule fois, à côté du flux qui la lit. Le nom de schéma commence par le
préfixe de l'éditeur (`prefix` dans `flows/solution.json`) suivi d'un trait de soulignement.

```python
from flowkit import EnvironmentVariable, Flow, chain, compose, http_request_trigger

MAILBOX = EnvironmentVariable(
    schema_name="pidev_SharedMailbox",  # <prefix>_<name>
    display_name="Shared mailbox",  # affiché dans Power Automate
    default="ops@example.com",  # pour le développement uniquement
    description="Sender of the alert emails.",
)
PORTAL = EnvironmentVariable(schema_name="pidev_PortalUrl", display_name="Portal URL", default="https://contoso.example.com")

flow = Flow(
    name="Show the mailbox",
    key="ShowMailbox",
    trigger=http_request_trigger(),
    actions=chain(
        {
            "Mailbox": compose(MAILBOX.expression),
            "Message": compose(f"Mail from {MAILBOX.interpolated} about {PORTAL.interpolated}"),
        }
    ),
    environment_variables=[MAILBOX, PORTAL],
)
```

`type` vaut `"String"` par défaut. `"Number"`, `"Boolean"` et `"JSON"` sont également acceptés ; une valeur `default`
doit correspondre au type (une valeur booléenne par défaut est `True` ou `False`, une valeur JSON par défaut est le texte JSON).

## 2. L'utiliser

| Vous écrivez | Dans le flux | Utilisez-la pour |
|---|---|---|
| `MAILBOX.expression` | `@parameters('Shared mailbox (pidev_SharedMailbox)')` | une entrée complète, comme le champ `to` d'un courriel |
| `MAILBOX.interpolated` | `@{parameters('Shared mailbox (pidev_SharedMailbox)')}` | à l'intérieur d'un texte plus long, comme le corps d'un courriel |

## 3. Compiler et importer

`pnpm flows:build` écrit un fichier `environmentvariabledefinitions/<schema name>/` par variable dans l'archive
zip de la solution, et la solution l'inscrit comme composant. La première importation du zip crée la
variable. Une variable utilisée par deux flux n'est écrite qu'une fois ; la déclarer deux fois avec des réglages différents
arrête la compilation, tout comme un nom sans le préfixe.

Flows as Code ne pousse que le fichier `flow.json` du flux. Sa fenêtre **Create new flows** crée également une variable manquante dans la solution (avec la valeur par défaut de développement), de sorte qu'une nouvelle variable arrive soit par le zip, soit par cette fenêtre.

## 4. Définir la valeur dans chaque environnement

La valeur par défaut sert uniquement au développement. Après l'importation, définissez la valeur dans chaque environnement :

- **Dans Power Apps :** Solutions, ouvrez la solution, Variables d'environnement (*Environment variables*), et définissez **Valeur actuelle** (*Current value*,
  enregistrée par environnement).
- **À l'importation :** un fichier de paramètres de déploiement, transmis lors de l'importation, définit les valeurs en une seule fois :

```json
{
  "EnvironmentVariables": [
    { "SchemaName": "pidev_SharedMailbox", "Value": "ops@contoso.example.com" },
    { "SchemaName": "pidev_PortalUrl", "Value": "https://portal.contoso.example.com" }
  ],
  "ConnectionReferences": []
}
```

Les vraies valeurs ne figurent pas dans le code du flux. Conservez le fichier de paramètres de chaque environnement avec les
étapes d'importation de cet environnement ([Déployer](/docs/fr/internal/guide/6-ship/deploy/)).

## 5. Vérifier

- `pnpm flows:build` échoue avec `parameters('X (Y)'): not declared in the flow's parameters` lorsqu'un flux
  lit une variable qu'il ne déclare pas.
- Un nom qui ne commence pas par le préfixe, ou une variable déclarée deux fois avec des réglages différents, arrête
  la compilation avec un message qui nomme la variable.
- Les variables Number, Boolean et JSON se déclarent selon le même modèle, mais les types de paramètres de flux
  (`Int`, `Bool`, `Object`) n'ont pas encore été vérifiés dans un flux de l'environnement dev. Vérifiez le premier
  flux qui en utilise une dans le concepteur après l'importation.

---

**Retour à :** [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) · [référence flowkit](/docs/fr/tools/libraries/power-flowkit/environment-variables/)
