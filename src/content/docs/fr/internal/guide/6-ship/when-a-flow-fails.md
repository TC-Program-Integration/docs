---
title: "Quand un flux échoue"
---

> **Pour :** un flux qui ne s'est pas exécuté, ou qui s'est exécuté et a échoué, dans dev ou test. **Prérequis :** XrmToolBox avec
> Flows as Code, et l'accès en lecture sur la table Flow Run. **Résultat :** vous savez quelle exécution a échoué, à
> quelle étape et pourquoi.

```mermaid
flowchart LR
  r["Onglet Runs<br/>échecs seulement"] --> e["Copier l'erreur<br/>lire le message"]
  e --> pa["Ouvrir dans Power Automate<br/>l'étape rouge, ses entrées"]
  pa --> fix["Corriger flow.py ou settings.py<br/>pnpm flows:build"]
  fix --> push["Push changes"] --> r
```

*D'une exécution en échec vers un correctif.*

## 1. Trouver l'exécution

Dans XrmToolBox, connectez-vous à l'environnement, ouvrez **Flows as Code**, chargez la solution et ouvrez
l'onglet **Runs**. Il affiche les exécutions récentes des flux chargés : flux, état, début, durée, déclencheur
et erreur.

| Pour | Faire |
|---|---|
| Voir uniquement ce qui a échoué | choisir **failed only** (les exécutions en échec sont en rouge) |
| Remonter plus loin | régler la période, de 1 à 60 jours (7 par défaut) |
| Envoyer l'erreur à quelqu'un | sélectionner l'exécution, **Copy error** (Ctrl+C) : cela copie ce dont une personne qui vous aide a besoin |
| Voir chaque étape | double-cliquer sur l'exécution : elle s'ouvre dans Power Automate |

L'onglet lit la table **Flow Run**. Dataverse y conserve les exécutions pendant **28 jours** par défaut, uniquement
pour les flux dans des solutions, et vous devez disposer de l'accès en lecture sur cette table. Lorsque l'onglet est vide ou ne peut pas lire la
table, il l'indique : utilisez alors l'**Historique des exécutions** du flux dans Power Automate. L'onglet ne fait que lire, il
fonctionne donc sur n'importe quel environnement, y compris en prod. Il n'a pas encore été testé dans un environnement réel ; si sa
liste semble incorrecte, fiez-vous à l'historique des exécutions de Power Automate.

## 2. Lire l'exécution

Dans Power Automate, l'étape rouge est celle qui a échoué. Ouvrez-la : ses **entrées** montrent ce que le flux
a envoyé, ses **sorties** ce qui est revenu. Pour une étape Dataverse, la véritable cause se trouve dans les sorties sous
`body.error.message`. Une étape enveloppée avec `catch()` de flowkit ajoute ce message à une liste, et l'exécution
peut se terminer par `terminate_failed()` qui énumère chaque problème : c'est cette erreur qu'affiche l'onglet Runs.

La partie des sorties d'une étape Dataverse en échec qui compte est `body.error`. Réduite, elle ressemble à ceci (les identifiants et le message sont fictifs) :

```json
{
  "statusCode": 400,
  "body": {
    "error": {
      "code": "0x80040217",
      "message": "'pidev_priority' is not a valid attribute of 'pidev_callbackrequest'."
    }
  }
}
```

Lisez d'abord `body.error.message`. Le code sert aux pages d'aide de Microsoft ; le message indique la colonne ou la table que le flux a utilisée.

## 3. Les erreurs courantes

| Symptôme ou message | Cause | Correctif |
|---|---|---|
| Aucune exécution du tout | le flux est désactivé (Off), ou le filtre du déclencheur ne correspondait pas | `pnpm dv:verify` indique s'il est activé. Vérifiez la portée de `dataverse_trigger` et `filter_columns`, et que les valeurs de choix sont bien les entiers attendus (`2`, et non `100000002`) |
| `InvalidTemplate` | une expression a échoué : mauvais type, valeur nulle, date invalide | lisez les entrées de l'étape rouge. Pour les dates SharePoint, utilisez `formatDateTime` plutôt que `convertFromUtc` |
| Seulement « BadRequest » | Dataverse a rejeté l'écriture | consultez les sorties de l'étape > `body.error.message` ; elle nomme généralement la colonne |
| Échec à une étape *Get a row* | mauvais nom d'ensemble de table ou mauvais nom de colonne de recherche | corrigez `settings.py` (le nom d'ensemble est au pluriel : `pidev_callbackrequests` ; une colonne de recherche se lit comme `_pidev_contact_value`), compilez, poussez |
| `principal user ... is missing prv...` | le compte de la connexion manque d'un privilège | demandez d'ajouter le rôle à ce compte ; ne basculez pas sur le compte de quelqu'un d'autre |
| Échec avec votre propre code (par exemple `NoOwnerEmail`) | la règle métier du flux l'a arrêté | le flux fait son travail : corrigez les données, ou testez avec un autre enregistrement |
| Courriel non reçu | le compte de la connexion n'a pas de boîte aux lettres, ou le message est dans les indésirables | ouvrez les sorties de l'étape *Send an email* |
| Avertissement rouge sur une étape dans le concepteur | la connexion est invalide | ouvrez l'étape et choisissez une connexion valide |
| Le flux est désactivé après une poussée | sa réactivation a échoué | le résultat de la poussée en donne la raison ; réactivez-le dans Power Automate |
| Le flux est désactivé après une importation | les flux importés avec de nouvelles connexions arrivent désactivés | configurez les connexions, puis activez le flux |
| Mes modifications dans le concepteur ont disparu | le flux a été poussé de nouveau depuis le code | reportez les modifications du concepteur dans `flow.py` avant de pousser |

Un problème signalé par `pnpm flows:build` (une fonction inconnue, des parenthèses ou crochets déséquilibrés, `items()`
hors de sa boucle, une variable non initialisée) n'atteint jamais Dataverse : la compilation s'arrête et le
nomme ([ce que vérifie la compilation](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/)).

## 4. Corriger et pousser de nouveau

Corrigez `flow.py` ou `settings.py`, puis cliquez sur **Push changes** dans Flows as Code (avec `buildCommand` configuré, l'outil
exécute d'abord `pnpm flows:build`). Déclenchez le flux de nouveau et surveillez l'onglet Runs. Dans test ou prod, le
correctif passe par une nouvelle version de solution ([exporter, importer, revenir en arrière](/docs/fr/internal/guide/6-ship/deploy/05-export-import/)) : ne modifiez jamais
le flux directement là-bas.

Toujours bloqué : envoyez l'erreur copiée, l'environnement et ce que vous avez fait. D'autres symptômes sont répertoriés dans
[dépannage](/docs/fr/internal/guide/9-help/troubleshooting/).
