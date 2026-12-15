---
title: "Flux et déclencheurs"
sidebar:
  label: "Flux et déclencheurs"
---

> **Pour :** configurer la classe `Flow`, les identifiants UUIDv5 déterministes, la conservation des références de connexion existantes, les six aides de déclenchement, `trigger_options()` et `load_flow()`.

## `Flow` (`flowkit.build.flow`)

```python
Flow(
    name: str,
    key: str,
    trigger: Actions,
    actions: Actions,
    name_fr: str | None = None,
    description: str = "",
    workflow_id: str | None = None,
    connection_label: str | None = None,
    environment_variables: list[EnvironmentVariable] = ...,
    connection_references: dict[str, str] = ...,
)
```

| Attribut | Défaut | Rôle |
|---|---|---|
| `name` | *(obligatoire)* | Nom affiché dans Power Automate (`LCID 1033`) et dans `flows.json`. |
| `key` | *(obligatoire)* | Identifiant `PascalCase` unique utilisé pour `out/<key>/flow.json` et le nommage des références (`<prefix>_<key><Connecteur>`). |
| `trigger` | *(obligatoire)* | Dictionnaire renvoyé par un déclencheur (ou `trigger_options(...)`). |
| `actions` | *(obligatoire)* | Généralement `chain({...})`. |
| `name_fr` | `None` | Nom français (`LCID 1036`) écrit dans `<LocalizedName ... />` de `customizations.xml` et `nameFr` de `flows.json`. |
| `description` | `""` | Description enregistrée dans la solution. |
| `workflow_id` | `None` | GUID fixe. Lorsqu'il vaut `None`, `flow.id(solution)` calcule un `uuid5(NAMESPACE_URL, f"pp-starter/{solution.home_name}/{self.key}")` reproductible. **Obligatoire** si le flux figure dans plusieurs solutions via `solutions_for()`. |
| `connection_label` | `None` | Préfixe du nom d'affichage des références (`"<label> - <Connecteur>"`). Par défaut `name`. |
| `environment_variables` | `[]` | Liste des [`EnvironmentVariable`](/docs/fr/tools/libraries/power-flowkit/environment-variables/) lues par le flux. |
| `connection_references` | `{}` | Dictionnaire `{id_connecteur: nom_logique_existant}` (ex. `{"shared_sharepointonline": "..."}`) pour conserver des références déjà créées dans l'environnement. |

### Méthodes de `Flow`

| Méthode | Valeur retournée |
|---|---|
| `flow.id(solution)` | `workflow_id` si défini, sinon UUIDv5 dérivé de `solution.home_name` et `key`. |
| `flow.connectors()` | Liste triée des connecteurs uniques utilisés dans `trigger` et `actions`. |
| `flow.connection_reference(prefix, connection)` | Retourne `connection_references.get(connection)` sinon `<prefix>_<key><NomCourt>` selon [`CONNECTORS`](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/#connector-générique-et-connectors-connectorsbasepy). |
| `flow.definition()` | Définition Azure Logic Apps `2016-06-01` complète inspectée par `check()`. |
| `flow.to_json(prefix)` | Enveloppe `flow.json` complète (`schemaVersion: "1.0.0.0"`, `connectionReferences`, `definition`). |

## Déclencheurs

Chaque fonction retourne un dictionnaire `Actions` contenant la clé du déclencheur :

| Fonction | Signature et comportement |
|---|---|
| `recurrence` | `recurrence(frequency="Hour", interval=1, time_zone="Eastern Standard Time", hours=None, minutes=None, week_days=None)` — Déclencheur planifié (`"Minute"`, `"Hour"`, `"Day"`, `"Week"`, `"Month"`). Clé : `"Recurrence"`. |
| `dataverse_trigger` | `dataverse_trigger(table, message="Added", scope="Organization", filter_columns=None, filter_expression=None)` — Sur création/modification/suppression dans `table` (nom logique). `message` : `"Added"`, `"Deleted"`, `"Modified"`, `"AddedOrModified"`. `scope` : `"User"`, `"BusinessUnit"`, `"ParentChildBusinessUnits"`, `"Organization"`. Clé : `"When_a_row_is_changed"`. |
| `manual_trigger` | `manual_trigger(inputs=None)` — Déclenchement manuel (`inputs` : `{"champ": "string" \| "number" \| "boolean"}`, tous marqués requis). Clé : `"manual"`. |
| `power_apps_trigger` | `power_apps_trigger(inputs=())` — « When Power Apps calls a flow (V2) » (`kind: "PowerAppV2"`, clé `manual`). `inputs` nomme des entrées texte, stockées sous `text`, `text_1`... avec le nom comme titre ; toutes obligatoires. Répondez à l'application avec [`respond_to_powerapp`](/docs/fr/tools/libraries/power-flowkit/actions-and-control/). Depuis 2.7.0. |
| `http_request_trigger` | `http_request_trigger(schema=None, method="POST")` — Requête HTTP entrante (**premium**). Répondez avec [`response(...)`](/docs/fr/tools/libraries/power-flowkit/actions-and-control/#web-et-réponses-webpy) et gardez l'URL secrète. Clé : `"manual"`. |
| `sharepoint_trigger` | `sharepoint_trigger(site, list_id, message="Created")` — Interrogation par minute d'une liste SharePoint (`"Created"` → `GetOnNewItems` ou `"Modified"` → `GetOnUpdatedItems`). Clé : `"When_an_item_changes"`. |
| `outlook_trigger` | `outlook_trigger(folder="Inbox", with_attachment=False)` — Interrogation par minute de nouveaux courriels (`OnNewEmailV3`, `importance: "Any"`). Clé : `"When_a_new_email_arrives"`. |

## Options de déclencheur

`trigger_options(trigger, conditions=None, split_on=None, concurrency=None)` enrichit un déclencheur existant avant de le passer à `Flow` :

| Argument | Effet |
|---|---|
| `conditions` | Liste d'expressions qui doivent **toutes** être vraies pour démarrer une exécution (aucun coût sur les exécutions filtrées). |
| `split_on` | Expression de tableau ; démarre une exécution par élément. |
| `concurrency` | Nombre maximal d'exécutions simultanées (`1` pour sérialiser). |

```python
from flowkit import sharepoint_trigger, trigger_options

trigger = trigger_options(
    sharepoint_trigger("https://contoso.sharepoint.com/sites/team", "<guid-liste>"),
    conditions=["@not(empty(triggerOutputs()?['body/Author/Email']))"],
    concurrency=1,
)
```

## Découper un grand flux en sous-modules (`load_flow`)

`load_flow(file: Path) -> Flow` charge le dossier d'un flux en tant que paquet Python isolé (`flow_<nom_dossier>`), permettant d'organiser la logique en sous-modules avec imports relatifs sans conflit de noms entre deux flux :

```text
flows/stale_visits/
  flow.py              # définit `flow = Flow(...)` avec imports relatifs
  expressions.py
  steps/
    __init__.py
    find.py
    close.py
    report.py
```

`load_flow()` efface les modules déjà chargés du même dossier afin que chaque relecture prenne immédiatement en compte les modifications sur disque, et lève `ValueError` si `flow = Flow(...)` est absent.
