---
title: "Modèles de flux : 5. Connecteurs"
sidebar:
  label: "Connecteurs"
---

> **Pour :** utiliser Outlook ou tout autre connecteur. **Résultat :** une action `connector(...)` avec les bons
> noms. Partie 5 sur 6 de [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## Tout connecteur avec `connector(...)`

Certains connecteurs disposent de leurs propres assistants ([la liste ci-dessous](#assistants-pour-les-connecteurs-courants)). **Toute autre
action** (Approvals, OneDrive, Excel, Planner, un connecteur personnalisé ou une action Outlook que les assistants ne
couvrent pas) s'écrit avec le même assistant :

```python
connector("shared_office365", "SendEmailV2", {"emailMessage/To": "...", "emailMessage/Subject": "..."})
```

Trois éléments identifient une action : l'**identifiant du connecteur** (`shared_office365`), l'**identifiant de l'opération**
(`SendEmailV2`) et ses **paramètres** (un dictionnaire). Les arguments nommés supplémentaires s'appliquent à l'action elle-même
(`runtimeConfiguration=...`), et `after=` définit `runAfter` comme pour tout assistant.

### Trouver le JSON de n'importe quelle action

Vous n'avez pas besoin de deviner les noms. Construisez l'action une fois dans le concepteur, puis copiez son JSON :

1. Dans Power Automate, créez un flux brouillon, ajoutez l'action et remplissez les champs avec des valeurs d'exemple.
2. Sur l'action, ouvrez **… → Aperçu du code** (*Peek code*).
3. Copiez-en trois éléments dans `connector(...)` : `host.connectionName` (l'identifiant du connecteur),
   `host.operationId`, ainsi que les clés et valeurs sous `parameters`.
4. Remplacez les valeurs d'exemple par des expressions et supprimez le flux brouillon.

Une valeur dynamique dans le concepteur (`Topic`) est une expression dans le JSON (`@{triggerOutputs()?['body/pidev_topic']}`) :
l'aperçu du code montre laquelle. Pour un flux complet qui existe déjà, **exportez la solution** et lisez
`Workflows/<name>.json` à l'intérieur : c'est le même JSON pour chaque action.

Chaque connecteur d'un flux reçoit une **référence de connexion** nommée `<prefix>_<FlowKey><Connector>`.
`flowkit` les ajoute et la compilation affiche leurs noms. Lors de la première importation, vous associez une connexion à
chacune ([Déployer, étape 4](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/#4-le-flux)).

### Assistants pour les connecteurs courants

| Assistant | Effet |
|---|---|
| `send_email(to, subject, body, importance="Normal")` | Outlook : envoyer un courriel. `to` : adresses séparées par `;`. `body` : HTML. |
| `post_teams_message(team_id, channel_id, message)` | Teams : publier `message` (HTML) dans un canal en tant que Flow bot |
| `get_user(user)` / `get_manager(user)` | Office 365 Users : le profil / le gestionnaire de `user` (une adresse courriel ou un identifiant) |
| `sharepoint_trigger(site, list_id, message)` / `outlook_trigger(folder)` | démarrer le flux lorsqu'un élément SharePoint est créé ou modifié / qu'un courriel arrive |
| `list_rows`, `add_row`, `update_row`, `delete_row`, `perform_action` | lignes et actions Dataverse, sans les identifiants d'opération |

Tous figurent dans la [référence flowkit](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/), avec leurs arguments.
L'exemple lit un nouvel élément SharePoint, trouve le gestionnaire de son auteur et lui envoie un courriel. Le déclencheur ne démarre une exécution
que lorsque l'élément a un auteur (`trigger_options`) ; un courriel en échec est réessayé deux fois (`with_options`).

```python
from flowkit import (
    Flow, chain, get_manager, send_email, sharepoint_trigger, trigger_options, with_options,
)

flow = Flow(
    name="Tell the manager",
    key="TellManager",
    trigger=trigger_options(
        sharepoint_trigger("https://contoso.sharepoint.com/sites/team", "00000000-0000-0000-0000-000000000000"),
        conditions=["@not(empty(triggerOutputs()?['body/Author/Email']))"],
    ),
    actions=chain(
        {
            "Get_manager": get_manager("@triggerOutputs()?['body/Author/Email']"),
            "Email_manager": with_options(
                send_email(
                    "@outputs('Get_manager')?['body/mail']",
                    "New item: @{triggerOutputs()?['body/Title']}",
                    "<p>A new item was added.</p>",
                ),
                retries=2,
            ),
        }
    ),
)
```

L'adresse du site et l'identifiant de la liste sont des valeurs fictives. `get_manager` signale « No manager found » lorsque la personne n'a pas de
gestionnaire dans Microsoft Entra ID ; lorsque cela peut arriver, concevez le flux pour qu'un gestionnaire manquant ne l'arrête pas
(`flows/examples/new-submission/` en est un exemple complet).

### Courriel avec `connector(...)`

`send_email` couvre le cas courant d'envoi de courriel. Lorsque vous avez besoin d'un champ qu'il ne possède pas (un CC, un expéditeur), écrivez l'action
avec `connector(...)` :

```python
from flowkit import Flow, chain, connector, manual_trigger

flow = Flow(
    name="Send a note",
    key="SendNote",
    trigger=manual_trigger({"To": "string", "Text": "string"}),
    actions=chain(
        {
            "Send_email": connector(
                "shared_office365",
                "SendEmailV2",
                {
                    "emailMessage/To": "@triggerBody()?['To']",
                    "emailMessage/Subject": "A note for you",
                    "emailMessage/Body": "<p>@{triggerBody()?['Text']}</p>",
                    "emailMessage/Importance": "Normal",
                },
            ),
        }
    ),
)
```

Le corps est en HTML. Le courriel est envoyé **en tant que propriétaire de la connexion** ; utilisez donc une boîte aux lettres partagée ou un compte
de service, et indiquez aux destinataires de qui il provient.

### Un tableau dans un message

`table(source, {header: expression})` crée un tableau HTML (ou CSV) à partir d'un tableau de données, prêt pour le corps d'un courriel :

```python
from flowkit import Flow, chain, connector, dataverse, manual_trigger, table

flow = Flow(
    name="Email the open tasks",
    key="MailOpenTasks",
    trigger=manual_trigger({"To": "string"}),
    actions=chain(
        {
            "List_tasks": dataverse(
                "ListRecords", {"entityName": "tasks", "$select": "subject,scheduledend", "$filter": "statecode eq 0", "$top": 25}
            ),
            "Make_table": table(
                "@outputs('List_tasks')?['body/value']",
                {"Subject": "@item()?['subject']", "Due": "@formatDateTime(item()?['scheduledend'], 'yyyy-MM-dd')"},
            ),
            "Send_email": connector(
                "shared_office365",
                "SendEmailV2",
                {
                    "emailMessage/To": "@triggerBody()?['To']",
                    "emailMessage/Subject": "Open tasks",
                    "emailMessage/Body": "@{body('Make_table')}",
                },
            ),
        }
    ),
)
```

---

**Précédent :** [4. Fiabilité et coût](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/) · **Suivant :** [6. Teams, approbations et services web](/docs/fr/internal/guide/5-flows/flow-patterns/06-teams-and-web/)
