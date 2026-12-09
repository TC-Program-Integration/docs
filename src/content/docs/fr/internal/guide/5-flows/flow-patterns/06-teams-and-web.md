---
title: "Modèles de flux : 6. Teams, approbations et services web"
sidebar:
  label: "Teams, approbations et services web"
---

> **Pour :** Teams, approbations, appels HTTP et ce que `flowkit` ne couvre pas. **Résultat :** les derniers
> blocs. Partie 6 sur 6 de [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## Teams et approbations

Les structures ci-dessous correspondent à ce que produit le concepteur. Confirmez les noms avec **Aperçu du code** (*Peek code*) avant la première utilisation :
les connecteurs modifient leurs paramètres de temps à autre. Pour un simple message dans un canal, `post_teams_message(team_id,
channel_id, message)` écrit la première action pour vous ; les approbations n'ont pas d'assistant.

```python
from flowkit import Flow, chain, connector, manual_trigger

flow = Flow(
    name="Ask a manager",
    key="AskManager",
    trigger=manual_trigger({"Manager": "string", "Request": "string"}),
    actions=chain(
        {
            "Tell_the_channel": connector(
                "shared_teams",
                "PostMessageToConversation",
                {
                    "poster": "Flow bot",
                    "location": "Channel",
                    "body/recipient/groupId": "00000000-0000-0000-0000-000000000000",
                    "body/recipient/channelId": "19:example@thread.tacv2",
                    "body/messageBody": "<p>@{triggerBody()?['Request']}</p>",
                },
            ),
            "Wait_for_approval": connector(
                "shared_approvals",
                "StartAndWaitForAnApproval",
                {
                    "approvalType": "Basic",
                    "ApprovalCreationInput/title": "@{triggerBody()?['Request']}",
                    "ApprovalCreationInput/assignedTo": "@triggerBody()?['Manager']",
                    "ApprovalCreationInput/details": "Please approve or reject.",
                },
            ),
        }
    ),
)
```

La réponse d'une approbation se trouve dans `@outputs('Wait_for_approval')?['body/outcome']` (`Approve` ou `Reject`) ; décidez
en conséquence avec un `condition` ou un `switch`. Les identifiants dans l'action Teams sont des valeurs fictives : prenez les vrais dans le
concepteur. Une approbation attend jusqu'à 30 jours ([limites](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/#limites-à-connaître)).

## Services web

Les flux peuvent appeler n'importe quelle adresse web, et n'importe quel système peut appeler un flux. Les deux sont des fonctionnalités **premium** : quiconque
exécute ou possède le flux a besoin d'une licence qui les inclut. Renseignez-vous avant de bâtir dessus.

**Appeler un service externe : `http` puis `parse_json`.** Une réponse arrive sous forme de texte ; `parse_json` donne aux actions suivantes
des valeurs nommées à lire.

```python
from flowkit import Flow, chain, compose, http, manual_trigger, parse_json

flow = Flow(
    name="Look up a postcode",
    key="PostcodeLookup",
    trigger=manual_trigger({"Postcode": "string"}),
    actions=chain(
        {
            "Call_service": http("GET", "https://api.example.org/postcodes/@{triggerBody()?['Postcode']}"),
            "Read_answer": parse_json(
                "@{body('Call_service')}",
                {"type": "object", "properties": {"city": {"type": "string"}, "region": {"type": "string"}}},
            ),
            "Show_city": compose("@{body('Read_answer')?['city']}"),
        }
    ),
)
```

Vérifiez le statut avant d'utiliser le corps lorsque le service peut échouer : une réponse autre que 2xx fait échouer l'action `http`,
enveloppez-la donc dans un [`try_catch`](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#try-catch-finally).

**Être appelé : `http_request_trigger` et `response`.** Le déclencheur attribue au flux une adresse web (créée lorsque
le flux est enregistré ; traitez-la comme un secret, car quiconque la détient peut exécuter le flux). Le flux **doit** répondre,
sinon l'appelant attend jusqu'à l'expiration du délai : placez un `response` à la fin du chemin de réussite et un autre dans le bloc catch.
`flows/examples/intake-webhook/` en est l'exemple complet.

Ne mettez pas de secrets dans `headers`, `uri` ni `body` : ils seraient stockés dans le flux et affichés dans l'historique des
exécutions. Utilisez une connexion ou une variable d'environnement, et sécurisez les entrées et sorties
([Fiabilité](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/#secrets-et-données-dans-lhistorique-des-exécutions)).

## Ce que `flowkit` ne couvre pas

| Vous avez besoin de | Faites |
|---|---|
| un flux enfant (appeler un autre flux et attendre) | aucun assistant : construisez le flux appelé avec un `manual_trigger` ou un `http_request_trigger` ; appelez-le avec `http`, ou construisez d'abord l'appel dans le concepteur et lisez son JSON depuis Aperçu du code |
| une action pour laquelle aucun assistant n'existe | `connector(...)` avec le JSON provenant d'Aperçu du code, comme ci-dessus |
| un déclencheur pour lequel aucun assistant n'existe (Teams, Approvals) | le déclencheur est un dictionnaire `{"Name": {...}}` : écrivez-le à la main depuis Aperçu du code et passez-le à `trigger=` |
| un bouton Power Apps | `manual_trigger` reçoit ses entrées (`string`, `number`, `boolean`) ; l'application appelle le flux depuis ses propres formules, et le flux peut répondre avec `respond_to_powerapp(...)` |

Les assistants existants (déclencheurs pour SharePoint et Outlook, actions Outlook, Teams et Office 365 Users, lignes
Dataverse, constructeurs de conditions, nouvelles tentatives et autres options) figurent dans la [référence flowkit](/docs/fr/tools/libraries/power-flowkit/).

Un assistant que votre équipe utilise souvent a sa place dans flowkit : ajoutez-le dans `src/flowkit/` du [dépôt power-flowkit](https://github.com/TC-Program-Integration/power-flowkit), avec un test dans
le dossier correspondant de son `tests/` (`actions/`, `connectors/` ou `triggers/`) et une ligne dans la
[référence flowkit](/docs/fr/tools/libraries/power-flowkit/), puis publiez-le et mettez votre projet à jour
([Change the power-kit](/docs/internal/guide/7-maintain/change-the-power-kit/), en anglais). La disposition est décrite dans [disposition de flowkit](/docs/fr/tools/libraries/power-flowkit/contributing/).

---

**Précédent :** [5. Connecteurs](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/) · **Retour à :** [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/)
