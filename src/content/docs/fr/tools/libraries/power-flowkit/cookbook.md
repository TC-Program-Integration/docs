---
title: "Livre de recettes et modèles"
sidebar:
  label: "Livre de recettes"
---

> **Pour :** développeurs externes écrivant des flux Power Automate prêts pour la production avec `flowkit`. Toutes les recettes fonctionnent de manière autonome sans le socle de départ.

## Recette 1 : Balayage planifié Dataverse avec capture d'erreurs par élément

Ne laissez jamais une fiche erronée interrompre tout le traitement ni masquer les échecs : encapsulez l'action dans `catch()` (avec `concurrency=1` afin d'éviter toute concurrence sur la variable tableau) puis terminez en erreur via `terminate_with_list()` :

```python
from flowkit import (
    Flow,
    and_,
    catch,
    chain,
    condition,
    dataverse,
    foreach,
    init_variable,
    recurrence,
    terminate_with_list,
    update_row,
)

PROBLEMS = "Problems"
ROW = "items('Each_visit')"

flow = Flow(
    name="Close stale visits",
    key="CloseStaleVisits",
    trigger=recurrence("Day", 1, hours=[6], minutes=[0]),
    actions=chain(
        {
            "Init_Problems": init_variable(PROBLEMS, "array"),
            "List_stale": dataverse(
                "ListRecords",
                {
                    "entityName": "contoso_visits",
                    "$select": "contoso_visitid,contoso_name",
                    "$filter": "statecode eq 0 and createdon lt @{addDays(utcNow(), -30)}",
                },
            ),
            "Each_visit": foreach(
                "@outputs('List_stale')?['body/value']",
                chain(
                    {
                        "Deactivate": update_row(
                            "contoso_visits",
                            f"@{ROW}?['contoso_visitid']",
                            {"statecode": 1, "statuscode": 2},
                        ),
                        **catch("Deactivate", PROBLEMS, f"Visite @{{{ROW}?['contoso_name']}} : "),
                    }
                ),
                concurrency=1,
            ),
            "Fail_if_problems": condition(
                and_({"greater": [f"@length(variables('{PROBLEMS}'))", 0]}),
                then=terminate_with_list(PROBLEMS, "StaleVisitSweepFailed"),
            ),
        }
    ),
)
```

## Recette 2 : Déclencheur Dataverse avec filtre de colonnes et garde anti-boucle infinie

Lorsque votre flux modifie la même table qui le déclenche, limitez toujours `filter_columns` et ajoutez `filter_expression` pour empêcher toute boucle infinie :

```python
from flowkit import Flow, chain, dataverse_trigger, send_email

flow = Flow(
    name="Notify manager on priority escalation",
    key="EscalateNotice",
    trigger=dataverse_trigger(
        table="contoso_case",
        message="Modified",
        scope="Organization",
        # Ne se déclenche QUE si contoso_priority change et vaut Urgent (2)
        filter_columns=["contoso_priority"],
        filter_expression="contoso_priority eq 2",
    ),
    actions=chain(
        {
            "Send_alert": send_email(
                to="support-leads@contoso.com",
                subject="Dossier urgent : @{triggerOutputs()?['body/contoso_title']}",
                body="<p>Le dossier <b>@{triggerOutputs()?['body/contoso_title']}</b> est passé à Urgent.</p>",
            ),
        }
    ),
)
```

## Recette 3 : Webhook HTTP et réponse synchrone

Exposez un point de terminaison HTTP typé (licence Power Automate **Premium**) avec `http_request_trigger()` et `response()` :

```python
from flowkit import Flow, add_row, chain, http_request_trigger, response, trigger_options

flow = Flow(
    name="Intake webhook",
    key="IntakeWebhook",
    trigger=trigger_options(
        http_request_trigger(
            schema={
                "type": "object",
                "properties": {
                    "topic": {"type": "string"},
                    "email": {"type": "string"},
                },
                "required": ["topic"],
            },
            method="POST",
        ),
        trigger_conditions=["@not(empty(triggerBody()?['topic']))"],
    ),
    actions=chain(
        {
            "Create_intake": add_row(
                "contoso_intakes",
                {
                    "contoso_topic": "@triggerBody()?['topic']",
                    "contoso_requesteremail": "@coalesce(triggerBody()?['email'], '')",
                },
            ),
            "Reply_201": response(
                status_code=201,
                headers={"Content-Type": "application/json"},
                body={"id": "@outputs('Create_intake')?['body/contoso_intakeid']"},
            ),
        }
    ),
)
```

## Recette 4 : Orchestration multi-connecteurs (SharePoint, Teams et `choice_lookup`)

Combinez `sharepoint_items()`, `choice_lookup()`, `require_choice_values()` et `post_teams_message()` sans jamais coder en dur des entiers d'options propres à un environnement :

```python
from flowkit import (
    EnvironmentVariable,
    Flow,
    add_row,
    chain,
    choice_lookup,
    choice_value_expr,
    foreach,
    post_teams_message,
    recurrence,
    require_choice_values,
    sharepoint_items,
)

SITE_URL = EnvironmentVariable(
    schema_name="contoso_SharePointSite",
    display_name="URL du site SharePoint",
    kind="String",
    default_value="https://contoso.sharepoint.com/sites/operations",
)
STATUS_NEW = ("contoso_notice", "statuscode", "New")

flow = Flow(
    name="Sync SharePoint announcements",
    key="SyncAnnouncements",
    environment_variables=[SITE_URL],
    trigger=recurrence("Hour", 1),
    actions=chain(
        {
            **choice_lookup([("contoso_notice", "statuscode")]),
            **require_choice_values([STATUS_NEW]),
            "Get_items": sharepoint_items(SITE_URL.expression, list_id="Announcements"),
            "Create_each": foreach(
                "@outputs('Get_items')?['body/value']",
                chain(
                    {
                        "Add_notice": add_row(
                            "contoso_notices",
                            {
                                "contoso_title": "@items('Create_each')?['Title']",
                                "statuscode": choice_value_expr(*STATUS_NEW),
                            },
                        ),
                    }
                ),
            ),
            "Notify_team": post_teams_message(
                team_id="<team-guid>",
                channel_id="<channel-id>",
                message="<p>Synchronisation SharePoint terminée (@{length(outputs('Get_items')?['body/value'])} éléments).</p>",
            ),
        }
    ),
)
```

## Recette 5 : Reprendre un flux déjà déployé sans créer de doublon

Pour reprendre en Python un flux déjà existant dans Dataverse tout en préservant ses liaisons de connexion et son historique d'exécutions, fixez `workflow_id` et `connection_references` :

```python
flow = Flow(
    name="Existing Weekly Digest",
    key="WeeklyDigest",
    workflow_id="a1b2c3d4-e5f6-4789-abcd-0123456789ef",
    connection_references={
        "shared_commondataserviceforapps": "contoso_existingdataverse_a1b2c",
        "shared_office365": "contoso_existingoutlook_d4e5f",
    },
    trigger=recurrence("Week", 1, hours=[8]),
    actions=chain({ ... }),
)
```

## Recette 6 : Pipeline CI/CD GitHub Actions

Vérifiez statiquement chaque *pull request* avec `check()` (aucun secret Dataverse requis), générez l'archive `.zip` et importez-la sur `main` avec `pac` :

```yaml
name: Build and deploy flows

on:
  pull_request:
  push:
    branches: [main]

jobs:
  build-and-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v5
      - run: uv sync
      - run: uv run python -m unittest discover -s tests
      - run: uv run python build.py
      - uses: actions/upload-artifact@v4
        with:
          name: flow-solutions
          path: out/*.zip

  deploy-dev:
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    needs: build-and-check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: flow-solutions
          path: artifacts
      - uses: microsoft/powerplatform-actions/import-solution@v1
        with:
          environment-url: ${{ vars.DEV_ENV_URL }}
          app-id: ${{ vars.PP_APP_ID }}
          client-secret: ${{ secrets.PP_CLIENT_SECRET }}
          tenant-id: ${{ vars.PP_TENANT_ID }}
          solution-file: artifacts/ContosoTasks_1_0_0_0.zip
```

## Recette 7 : Importer un flux conçu dans le concepteur, puis le garder synchronisé

Partez d'un flux exporté plutôt que de le réécrire à la main (nécessite `v2.6.0`).

```powershell
# 1. Exportez le flux (zip de solution ou flow.json), puis convertissez-le en Python
flowkit import export.zip --workflow WeeklyDigest --name "Weekly digest"

# 2. Lisez les commentaires « # unmapped: », modifiez flows/weekly-digest/flow.py, puis vérifiez
flowkit check
flowkit build

# 3. Le flux reconstruit doit correspondre à l'export : aucune différence attendue
flowkit diff export.zip --flow weekly-digest
```

Les actions qu'aucun assistant ne peut reconstruire exactement restent des dicts bruts marqués `# unmapped: <type>` : rien n'est perdu ; en intégration continue, `flowkit import --strict` échoue s'il en reste. Les noms de références de connexion existants sont repris : fixez aussi `workflow_id` comme dans la recette 5 avant d'importer la solution reconstruite.

Plus tard, après une modification du flux dans le concepteur, lancez `flowkit diff deployed.json --flow weekly-digest` sur un export récent : le code de sortie `1` et la liste avec chemins (`actions.Send_email.inputs.parameters.emailMessage/Subject: 'a' -> 'b'`) montrent exactement ce qui a dérivé. Voir [Ligne de commande, import et diff](/docs/fr/tools/libraries/power-flowkit/cli-and-import/).