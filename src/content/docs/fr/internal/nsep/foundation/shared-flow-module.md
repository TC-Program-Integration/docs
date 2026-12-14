---
title: "Module de flux partagé"
---

Chaque flux NSEP v2 importe ses noms partagés depuis `flows/lib/nsep/` : les jeux d'entités des tables et leurs colonnes, les raisons
du statut et valeurs de choix sous forme de clés, les variables d'environnement, l'envoi de courriels, la date de l'Est, les liens vers les enregistrements et les
appels au flux enfant des jours ouvrables. Un flux n'écrit jamais un nombre brut tel que `897630003` ni un nom de jeu d'entités tel que
`nopspi_requests` ; il importe plutôt le nom. Cette page énumère ce que fournit chaque module. Le module ne possède aucun flux
propre : il est importé par les flux, et ses tests s'exécutent avec `pnpm test:flows`.

Qui détient les connexions des flux et comment en effectuer la passation figure dans [Passation](/docs/fr/internal/nsep/operations/handover/).

## Tables

`flows/lib/nsep/tables/` contient une classe par table v2, avec `entity_set` (le segment de chemin Web API),
`id_column`, `primary_column` et les noms logiques des colonnes utilisées par les flux. Les modules reflètent les dossiers de
`schema/` : `simulators/` (type d'aéronef, simulateur, personne-ressource du simulateur, base de qualification), `requests/` (demande,
soumission QTG, norme de service), `evaluations/` (évaluation, entrée d'horaire, rapport d'évaluation) et `existing.py`
(entreprise, utilisateur système, détenues par d'autres solutions). `lookup.py` (`Lookup`, `bind_path`) est partagé par tous.
`__init__.py` réexporte chaque nom, de sorte que
`from lib.nsep.tables import Request` fonctionne. Un `Lookup` contient le nom de schéma d'une recherche : `bind_key` est la clé qu'utilise
une écriture et `read_name` la colonne que retourne une lecture.

```python
from lib.nsep.tables import Request, bind_path

body = {Request.operator.bind_key: bind_path("nopspi_enterpriseses", operator_id)}
```

Les entreprises (`Enterprise`) et les utilisateurs (`SystemUser`) appartiennent à d'autres solutions : les flux les référencent
et ne les modifient jamais. La colonne SLA de l'entreprise est `Enterprise.sla` (`nopspi_sla`, Oui/Non) : la réception reprend le statut SLA
d'une demande à partir de celui de son exploitant (trouvé dans `notes/v1/data-dev` et `notes/v1/data-acc`).

## Valeurs

`flows/lib/nsep/values/` contient les clés des raisons du statut (`RequestStatus`, `EvaluationStatus`,
`ScheduleEntryStatus`, `SimulatorStatus`, dans `statuses.py`) et des choix (`RequestType`, `EvaluationType`,
`QtgOutcome`, ..., dans `choices.py`). Chaque classe possède une classe imbriquée `Key` avec un `ChoiceKey` par option : la table,
la colonne et le libellé anglais, comme dans `dist/schema.json`. Aucun nombre n'est écrit dans le code. `__init__.py` les réexporte
tous. `StateCode` est l'unique ensemble de nombres conservés comme constantes : 0 (actif) et 1 (inactif), identiques dans chaque
environnement. Définir une raison du statut inactive définit `statecode` à 1 avec elle ; une raison active définit 0.

```python
from flowkit import chain, compose
from lib.nsep.values import RequestStatus, StateCode, lookup_for, value_expr

actions = chain(
    {
        **lookup_for([RequestStatus.Key.CHANGES_REQUIRED, RequestStatus.Key.COMPLETED]),
        "Status": compose(value_expr(RequestStatus.Key.CHANGES_REQUIRED)),
        "State": compose(StateCode.INACTIVE),
    }
)
```

Un flux nomme l'option par sa clé, recherche les nombres à l'exécution et les lit avec `value_expr` (une entrée complète)
ou `value_text` (à l'intérieur d'un texte). `lookup_for` fournit la recherche et la vérification pour un ensemble de clés, une colonne à la fois. Consultez
[Valeurs de choix](/docs/fr/internal/guide/5-flows/choice-values/).

`ChoiceKey`, `lookup_for`, `value`, `value_expr` et `value_text` se trouvent dans `lib.nsep.values` (`keys.py`). `value`
donne le corps de l'expression sans `@`, pour utilisation dans une expression plus longue.

## Paramètres

`flows/lib/nsep/settings.py` contient les deux constantes partagées qui ne sont pas des variables d'environnement :
`CALCULATE_WORKING_DAYS_ID` (l'identifiant de flux de travail du flux enfant ; un test le vérifie par rapport à son flux) et `TIME_ZONE`
(`Eastern Standard Time`, le fuseau horaire de chaque date affichée par les flux).

Les boîtes aux lettres, l'adresse de l'environnement et l'identifiant de l'application sont des variables d'environnement (ci-dessous), et non des constantes.

## Variables d'environnement

`flows/lib/nsep/environment.py` contient une `EnvironmentVariable` par ligne du tableau de la section 12 de
`notes/design/flows-spec.md` : les boîtes aux lettres (`NSEP_SHARED_MAILBOX`, `NSEP_LEAD_TEAM_EMAIL`), l'adresse de l'environnement
(`NSEP_ENVIRONMENT_URL`, avec un `/` final), l'identifiant de l'application (`NSEP_APP_ID`), les valeurs de réception (`NSEP_INTAKE_FOLDER_ID`,
`NSEP_INTAKE_TEMP_FOLDER`) et le modèle de profil (`NSEP_PROFILE_TEMPLATE_SOURCE`,
`NSEP_PROFILE_TEMPLATE_DRIVE`, `NSEP_PROFILE_TEMPLATE_FILE`). Chacune est de type String avec sa valeur par défaut de développement. Un flux
énumère celles qu'il lit dans `environment_variables` et utilise `.expression` ou `.interpolated`. Consultez
[Variables d'environnement](/docs/fr/internal/guide/5-flows/environment-variables/).

```python
from flowkit import Flow, compose, http_request_trigger
from lib.nsep.environment import NSEP_SHARED_MAILBOX

flow = Flow(
    name="Show the mailbox",
    key="ShowMailbox",
    trigger=http_request_trigger(),
    actions={"Mailbox": compose(NSEP_SHARED_MAILBOX.expression)},
    environment_variables=[NSEP_SHARED_MAILBOX],
)
```

## Courriel

`flows/lib/nsep/email.py` fournit `send_from_shared_mailbox(to, subject, body, importance="Normal", audience="staff")` : l'action
Office 365 `SharedMailboxSendEmailV2`, retentée deux fois en cas d'échec. L'expéditeur est la variable `NSEP_SHARED_MAILBOX`,
le flux doit donc la déclarer. `bilingual(en_html, fr_html)` place « Le français suit. », la moitié anglaise, un filet séparateur
et la moitié française, pour les courriels destinés aux personnes externes à TC.

### La mise en page des courriels NSEP

Chaque courriel est envoyé selon une seule mise en page (`flows/lib/nsep/email_layout.py`), afin que les messages donnent l'impression de provenir d'un même
programme, à l'image du gouvernement du Canada (`flows/lib/nsep/email_brand.py`) :

- la signature de Transports Canada en haut (Programme de coordination de l'image de marque, l'anglais d'abord), puis
  une bande bleu marine avec les noms anglais et français du programme ;
- le message dans une carte blanche, chaque titre souligné de la courte barre rouge des pages Canada.ca ;
- un pied de page pour `audience` : personnel (« Envoyé par l'application NSEP ») ou personne-ressource d'une demande (« Pour nous joindre, répondez à ce courriel »),
  dans les deux langues, avec le mot-symbole « Canada ».

Les couleurs et les polices sont celles de la norme de conception Canada.ca : bleu marine `#26374A`, liens `#284162`,
rouge d'accent `#AF3C43`, Lato pour les titres et Noto Sans pour le texte (Segoe UI et Arial si le lecteur ne les a
pas).

La signature et le mot-symbole sont des fichiers PNG de ce site, sous `/docs/internal/nsep/brand/` (`BRAND_URL`). L'action de
courriel d'un flux ne peut pas intégrer d'image, et les logiciels de courriel bloquent les images écrites dans le HTML :
le courriel les lie donc. Chaque image a sa largeur, sa hauteur et un texte de remplacement : quand le logiciel du
lecteur retient les images, le courriel garde sa forme et nomme toujours le ministère. Les fichiers sont les symboles
de TC, redimensionnés ; pour les remplacer, utilisez le dossier `public/internal/nsep/brand/` du dépôt de la documentation, sous les
mêmes noms.

Un message est construit à partir de quelques éléments :

| Élément | Ce qu'il dessine |
| --- | --- |
| `title(text)` | l'en-tête du message : ce qui s'est produit, en quelques mots |
| `facts([(label, value), ...])` | les faits clés, sous forme de tableau libellé/valeur |
| `button(href, label)` | l'action principale, sous forme de bouton bleu marine que chaque logiciel de messagerie affiche |
| `boxed(html)` | un bloc sur fond gris : le message d'une personne, les commentaires du réviseur, un résumé |
| `muted(text)` | une petite ligne grise |
| `styled_list_table(markup)` | les balises d'une action Create HTML table avec l'apparence NSEP, appliquée à l'exécution |

Les balises simples `<p>`, `<ul>` et `<h2>` adoptent l'apparence du bloc de style de la mise en page. Les éléments sont stylés en ligne (Outlook ne lit
guère autre chose) et n'écrivent jamais d'apostrophe simple (un corps peut se trouver à l'intérieur d'une expression entre guillemets simples) ni d'accolade (les textes sont
remplis avec `str.format`).

Les courriels nomment une page telle que les gens la connaissent, et non par son nom logique : `flows/lib/nsep/page_names.py` transforme la clé de page
du volet d'aide (`nopspi_request`) en son nom (Demande / Request) à l'exécution.

```python
from lib.nsep.email import bilingual, send_from_shared_mailbox

send = send_from_shared_mailbox("contact@example.com", "Request received", bilingual("<p>Received.</p>", "<p>Reçue.</p>"))
```

## Dates

`flows/lib/nsep/dates.py` fournit `eastern_date(timestamp)`, la date calendaire de l'Est (`yyyy-MM-dd`) d'une
expression d'horodatage, et `TODAY`, la date du jour dans l'heure de l'Est.

```python
from lib.nsep.dates import TODAY, eastern_date

start = eastern_date("triggerBody()?['nopspi_start']")
```

## Liens vers les enregistrements

`flows/lib/nsep/links.py` fournit `environment_record_link(entity_logical_name, id_expression)`, une expression qui donne
le lien vers un enregistrement, à utiliser dans un corps HTML. Il est construit à partir de `NSEP_ENVIRONMENT_URL`, et `&appid=` n'est ajouté
que lorsque `NSEP_APP_ID` n'est pas vide à l'exécution. Le flux doit déclarer les deux variables.

```python
from lib.nsep.links import environment_record_link

link = environment_record_link("nopspi_request", "triggerBody()?['nopspi_requestid']")
```

## Flux enfants

`flows/lib/nsep/child_flow.py` fournit `run_child_flow(workflow_id, body)`, une action Run a child flow,
`working_days_after(start_expr, days_expr)`, qui appelle calculate-working-days, et `working_days_result(action)`,
la date retournée par cet appel. L'appel utilise les clés d'entrée (`text`, `number`) et la clé de sortie
(`resultdate`) du flux enfant issues de `flows/lib/calculate_working_days/settings.py`.

```python
from flowkit import chain
from lib.nsep.child_flow import WORKING_DAYS_ACTION, working_days_after, working_days_result

actions = chain({WORKING_DAYS_ACTION: working_days_after("@utcNow()", 10)})
due = working_days_result()
```

## Normes de service

`flows/lib/nsep/service_standards.py` fournit `find_service_standard(deadline, request_type_expr, sla_expr)`, qui
répertorie la norme de service pour une étape du processus correspondant à la demande : la ligne pour son type de demande, ou
la ligne générique (sans type), pour le même statut SLA. `deadline` est le `ChoiceKey` de l'étape (son numéro est lu avec
`value_text`), ou une expression sans `@` qui donne le numéro. Le type de demande et le SLA sont également des expressions sans
`@`. Chaque flux qui calcule l'échéance d'une étape (date préliminaire, révision QTG, certificat) appelle cet unique utilitaire.
`working_days_of(action)` donne le nombre de jours ouvrables de la ligne trouvée.

```python
from lib.nsep.service_standards import FIND_SERVICE_STANDARD_ACTION, find_service_standard, working_days_of
from lib.nsep.values import ServiceStandardDeadline

find = find_service_standard(
    ServiceStandardDeadline.Key.PRELIMINARY_EVALUATION,
    "outputs('Get_request')?['body/nopspi_type']",
    "outputs('Get_request')?['body/nopspi_sla']",
)
days = working_days_of(FIND_SERVICE_STANDARD_ACTION)
```

## Tests

`flows/lib/nsep/tests/` contient un fichier de test par module (`test_tables.py`, `test_values.py`, `test_choice_keys.py`,
`test_environment.py`, `test_settings.py`, `test_email.py`, `test_dates.py`, `test_links.py`, `test_child_flow.py`,
`test_service_standards.py`), et les tests de colonnes découpés par table (`test_simulator_columns.py`,
`test_contact_columns.py`, avec les utilitaires partagés dans `schema_columns.py`). Ils vérifient les noms par rapport au schéma,
le `statecode` de chaque statut, l'opération de courriel et les nouvelles tentatives, les expressions des liens et des recherches, et
que `CALCULATE_WORKING_DAYS_ID` correspond à l'identifiant de flux de travail du flux calculate-working-days.

`flows/tests/test_nsep_flows.py` vérifie chaque flux (`flows/<flow>/flow.py`) : aucun numéro d'option dans le JSON produit, chaque
clé de choix exigée par un flux existe dans `dist/schema.json` avec son libellé, deux compilations d'un même flux sont identiques, et
`check()` réussit. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
