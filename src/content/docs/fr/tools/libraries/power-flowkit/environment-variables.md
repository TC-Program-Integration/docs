---
title: "Variables d'environnement"
sidebar:
  label: "Variables d'environnement"
---

> **Pour :** déclarer des paramètres propres à chaque environnement Dataverse (boîte aux lettres, URL SharePoint, seuils) avec `EnvironmentVariable` et les empaqueter dans la solution générée.

`EnvironmentVariable` est une classe de données figée (`frozen=True`) exportée par `flowkit`. Les déclarer dans `Flow(environment_variables=[...])` permet automatiquement :

1. D'ajouter les paramètres correspondants dans `"parameters"` de la définition JSON du flux.
2. De valider avec `check()` qu'aucun `@parameters(...)` utilisé n'a été oublié.
3. De générer `environmentvariabledefinitions/<schema_name>/environmentvariabledefinition.xml` et un `RootComponent` de type `380` dans le fichier `.zip` de la solution.

## Attributs et propriétés de `EnvironmentVariable` (`build/environment.py`)

```python
EnvironmentVariable(
    schema_name: str,
    display_name: str,
    type: Literal["String", "Number", "Boolean", "JSON"] = "String",
    default: str | int | bool | None = None,
    description: str = "",
    display_name_fr: str | None = None,
    description_fr: str | None = None,
)
```

| Attribut / propriété | Règles et comportement |
|---|---|
| `schema_name` | Doit respecter `[A-Za-z][A-Za-z0-9_]*` et **commencer par `<flow_prefix>_`** dans une `Solution`. |
| `display_name` | Nom anglais (`1033`) non vide et sans apostrophe (`'`). |
| `display_name_fr` | Libellé français (`1036`) optionnel dans `environmentvariabledefinition.xml`. |
| `type` | `"String"`, `"Number"`, `"Boolean"` ou `"JSON"`. |
| `default` | Valeur de développement par défaut (`str`, `int` hors `bool`, `bool`, ou texte JSON valide pour `"JSON"`). `None` omet `<defaultvalue>` dans le XML tout en plaçant une valeur vide (`""`, `0`, `False`, `{}`) dans le schéma JSON du flux. |
| `description` / `description_fr` | Description (`1033` et `1036` optionnel). |
| `.parameter_name` | `"<display_name> (<schema_name>)"`. |
| `.expression` | `"@parameters('<parameter_name>')"` (valeur complète). |
| `.interpolated` | `"@{parameters('<parameter_name>')}"` (dans une chaîne). |
| `.parameter()` | Entrée JSON écrite dans la définition du flux. |

:::caution[Règle de cohérence entre flux]
Plusieurs flux peuvent partager la même variable. Déclarer le même `schema_name` avec des réglages différents dans une solution lève `ValueError`.
:::

## Correspondance des types

| `type` | Code Dataverse | Type dans le flux | Type Python de `default` | Défaut vide (`default=None`) |
|---|---|---|---|---|
| `"String"` | `100000000` | `"String"` | `str` | `""` |
| `"Number"` | `100000001` | `"Int"` | `int` (pas `bool`) | `0` |
| `"Boolean"` | `100000002` | `"Bool"` | `bool` | `False` |
| `"JSON"` | `100000003` | `"Object"` | Chaîne JSON valide | `{}` |

Note : `"String"` est le type principalement vérifié en environnement de développement. Les booléens sont sérialisés en `"yes"` / `"no"` dans `environmentvariabledefinition.xml`.

## Exemple

```python
from flowkit import EnvironmentVariable, Flow, chain, manual_trigger, send_email

ALERT_MAILBOX = EnvironmentVariable(
    schema_name="contoso_AlertMailbox",
    display_name="Alert Mailbox",
    display_name_fr="Boîte aux lettres d'alerte",
    type="String",
    default="alerts-dev@contoso.com",
    description="Destinataire des alertes quotidiennes.",
    description_fr="Destinataire des alertes quotidiennes.",
)

flow = Flow(
    name="Notify mailbox",
    key="NotifyMailbox",
    trigger=manual_trigger(),
    environment_variables=[ALERT_MAILBOX],
    actions=chain(
        {
            "Send_alert": send_email(
                to=ALERT_MAILBOX.expression,
                subject="Rapport quotidien",
                body=f"<p>Envoyé à {ALERT_MAILBOX.interpolated}</p>",
            ),
        }
    ),
)
```
