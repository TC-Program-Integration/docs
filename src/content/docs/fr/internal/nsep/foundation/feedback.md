---
title: "Signaler un problème"
---

> **Pour :** l'équipe NSEP, l'équipe Program Integration et toute personne qui assure la maintenance de l'application. **Résultat :** chacun peut signaler
> un problème, une question ou une idée depuis le volet d'aide, en remplissant automatiquement l'endroit où il se trouvait ; l'équipe Program Integration
> reçoit un courriel et répond sur la ligne.

## Ce que voit l'utilisateur

Au bas du volet d'aide, sous **Plus d'aide**, **Signaler un problème** ouvre un court formulaire dans le volet :

1. **De quoi s'agit-il ?** : Un problème, Une question ou Une idée.
2. **Que s'est-il passé, ou de quoi avez-vous besoin ?** : ses propres mots (jusqu'à 4 000 caractères). L'indication demande de ne pas inscrire
   de mots de passe ni de renseignements personnels.
3. Une ligne indique ce qui est envoyé avec le message : la page, l'enregistrement et son statut lorsque le volet a été ouvert sur un formulaire, ainsi que
   son nom.
4. **Envoyer**. Le volet remercie la personne ; **Envoyer un autre** recommence. Si la ligne ne peut pas être créée, le volet le signale et
   conserve le texte saisi.

## Ce qui est conservé

Une ligne de **Rétroaction** (`nopspi_feedback`, `schema/support/feedback.ts`), appartenant à l'utilisateur, avec notes :

| Colonne | Ce qu'elle contient |
|---|---|
| `nopspi_name` | Numéro, attribué par Dataverse : `FB-00001` |
| `nopspi_kind` | Problème, Question ou Idée |
| `nopspi_message` | Ce que la personne a écrit |
| `nopspi_page` | La table ou la clé de page pour laquelle le volet a été ouvert (`nopspi_request`, `schedule`) |
| `nopspi_recordid` | L'identifiant de l'enregistrement sur un formulaire ; vide sur une vue ou une page |
| `nopspi_statusat` | Le statut de l'enregistrement lors de l'envoi, sous la forme « Reçue (897630000) » (le nom issu de la rubrique d'aide de la page) |
| `nopspi_language` | `en` ou `fr`, la langue du volet |
| `nopspi_answer` | La réponse de l'équipe Program Integration |

Raisons du statut : **Nouveau** et **En cours** (actif), **Répondu** (inactif). La personne qui l'a envoyé figure dans
**Créé par** (*Created by*).

## Le flux

`flows/feedback-received/flow.py` (clé `FeedbackReceived`, nom complet « NSEP Feedback received ») démarre lorsqu'une ligne est
ajoutée. Il relit la ligne avec son créateur et le libellé du type, puis envoie un courriel depuis la boîte aux lettres partagée à
l'adresse de l'équipe (`nopspi_NsepGcFormsTeamEmail`, l'adresse des alertes de Formulaires GC : l'équipe Program Integration) :

- objet `NSEP feedback FB-00001: Problem` ;
- qui l'a envoyé et son adresse, la page et la langue ;
- un lien vers l'enregistrement où se trouvait la personne, avec son statut, le cas échéant (le lien est construit à partir de la page et de l'identifiant) ;
- le message, avec `&`, `<` et `>` écrits sous forme d'entités et les sauts de ligne conservés ;
- un lien vers la ligne de rétroaction, pour rédiger la réponse et la passer à Répondu.

Un exemple du courriel (noms, adresses et identifiants fictifs) :

```text
Objet : Rétroaction NSEP FB-00001 : Problème

De : Jane Doe <jane.doe@example.org>
Page : Calendrier
Langue : français
Dossier : Évaluation 1234, statut Planifié (lien vers le dossier)

Message :
Le calendrier affiche la 2e évaluation deux fois & le bouton d'enregistrement ne fait rien.

Ouvrez la ligne de rétroaction pour rédiger la réponse et la passer à Répondu.
```

Un échec d'envoi est consigné et l'exécution se termine en échec (*Failed*). Sa définition est `flow.json` (dans le dépôt du projet), générée à partir du
code ; les étapes se trouvent dans `flows/lib/feedback_received/`.

## Qui peut faire quoi

| Rôle | Rétroaction |
|---|---|
| NSEP Lead, NSEP Evaluator, NSEP Reader | Création ; Lecture et Écriture sur les siennes (profondeur Utilisateur), afin de voir la réponse |
| NSEP Integration | Tous les droits à profondeur Organisation, comme sur chaque table NSEP ([Rôles et accès](/docs/fr/internal/nsep/foundation/roles/)) : cette équipe répond à chaque ligne |

La vue **Rétroactions ouvertes** (*Open feedback* — Nouveau et En cours, du plus récent au plus ancien) se trouve dans la zone Administration de l'application (groupe Soutien). La page Mon travail
affiche à l'équipe Program Integration une carte des rétroactions ouvertes.

## Déployer

1. Poussez `dist/schema.json` avec Schema as Code (la nouvelle table).
2. Téléversez les ressources web de l'aide (`nopspi_help_page.js`, `nopspi_help_page.css`).
3. Importez le paquet des flux et activez **NSEP Feedback received**, avec ses deux références de connexion.
4. Accordez aux rôles leurs privilèges (ci-dessus), ajoutez la table à l'application avec la vue et publiez.
