---
title: "Assistant IA pour les courriels (projet pilote)"
---

> **Pour :** l'équipe du PNES et toute personne qui assure la maintenance de l'application. **Résultat :** le courriel
> d'un exploitant au sujet d'une demande est conservé sur cette demande, et une invite d'IA le lit : un résumé, ce que
> le courriel fournit, ce qui manque encore, les questions posées, un statut et une prochaine étape suggérés, et une
> ébauche de réponse. Une personne décide ; l'IA ne modifie jamais la demande et n'envoie rien.

:::caution
Il s'agit d'un projet pilote (décision 42), construit et testé dans l'environnement de développement. Il ne lit que
les courriels d'une courte liste d'expéditeurs de test. Avant de l'utiliser sur le vrai courrier des exploitants, il
faut une licence AI Builder ou des crédits Copilot, l'accord de TC sur l'IA générative pour les données lues, et
l'accès en lecture à la boîte partagée.
:::

## Ce que voit l'utilisateur

Le formulaire Demande a un onglet **Messages des exploitants**. Il liste les courriels de l'exploitant au sujet de la
demande, du plus récent au plus ancien. Chacun est une carte avec :

- l'objet, l'expéditeur et l'heure d'arrivée ;
- **Le courriel de l'exploitant** : le texte même du courriel (affiché en texte, jamais en HTML) et le nom de ses
  pièces jointes ;
- **Lecture par l'IA** : la confiance (une confiance faible affiche **À vérifier avec soin**), une note indiquant que
  le contenu est généré par l'IA, le résumé, **Fourni**, **Toujours manquant**, **Questions posées**,
  **Prochaine étape**, **Statut suggéré** et **Ébauche de réponse**.

Deux boutons agissent sur la lecture :

- **Appliquer le statut** demande une confirmation, puis change le statut de la demande comme si une personne le
  changeait sur le formulaire. Les étapes habituelles du statut s'exécutent, comme le courriel au contact pour
  Renseignements requis. Une suggestion qui n'est pas un statut de la demande n'a pas de bouton.
- **Copier la réponse** copie l'ébauche, à coller dans un courriel, à vérifier et à envoyer.

Pendant que l'IA lit un nouveau courriel, la carte l'indique ; **Actualiser** relit l'onglet. Si la lecture a échoué,
la carte en donne la raison, et le courriel reste affiché.

Un message d'un expéditeur qui n'est pas un contact connu de la demande n'est pas lu par l'IA. Sa carte affiche une note
à la place du résumé, demandant à une personne de vérifier le courriel.

## Ce qui est conservé

Une ligne de **Message de la demande** (`nopspi_requestmessage`, `schema/requests/request-message/`) par courriel,
enfant de la demande. Voir le [modèle de données](/docs/fr/internal/nsep/foundation/data-model/#message-de-la-demande-nopspi_requestmessage).

## L'invite

**NSEP request message reader** est une invite du hub IA (Power Apps, hub IA, Invites), dans la solution NSEP. Elle est
construite dans le hub IA, et non à partir du code ; son texte est conservé dans le dépôt du projet
(`notes/design/ai-email-prompt.md`) pour qu'un changement puisse être révisé. Ses cinq entrées texte :

| Entrée | Ce que le flux transmet |
|---|---|
| `Message` | Le nouveau courriel : expéditeur, objet, corps, noms des pièces jointes |
| `EarlierMessages` | Jusqu'à cinq messages antérieurs de la demande, du plus récent au plus ancien |
| `RequestType` | Le libellé du type de demande |
| `RequestStatus` | Le libellé du statut de la demande |
| `Requirements` | La liste « dossier complet » de la demande ([listes de dossier complet](/docs/fr/internal/nsep/lifecycle/request-status/#les-listes-de-dossier-complet)), ou vide |

Sa sortie est en JSON : `language`, `summary`, `provided`, `missing`, `questions` (chacune une liste de
`{ "item": ... }`), `suggestedStatus`, `nextStep`, `draftReply` et `confidence`. Les instructions disent : nommer les
éléments du dossier comme la liste le fait ; une pièce jointe ne compte que par son nom de fichier ; ne suggérer qu'un
libellé de statut de la demande, jamais Terminée, Rejetée ou Planifiée ; écrire la réponse dans la langue de
l'exploitant et ne jamais promettre une date, une décision ou un résultat.

Une lecture prend quelques secondes et utilise environ 0,3 crédit Copilot.

## Le flux

`flows/request-mail/flow.py` (clé `RequestMail`, nom affiché « NSEP Request mail ») :

1. **Déclencheur** : un nouveau courriel dans la boîte de réception de la boîte `nopspi_NsepAiMailbox`, une exécution
   par courriel, seulement si l'objet ou le corps contient un numéro de demande (`NSEP-`) et si l'expéditeur figure
   dans `nopspi_NsepAiMailSenders`.
2. Il lit le numéro de demande dans l'objet. Si l'objet n'en contient pas (un nouveau courriel de l'exploitant plutôt
   qu'une réponse), il lit tous les numéros de demande du corps. Le courriel n'est rattaché que si exactement un de ces
   numéros est une demande; aucun, ou plusieurs, termine l'exécution comme Annulée, et rien n'est écrit. Seul le
   numéro de demande sert à rattacher le courriel : jamais l'expéditeur, un ID de TC ou une date, de sorte qu'un courriel n'est jamais rattaché
   à une demande devinée.
3. Il lit jusqu'à cinq messages antérieurs de la demande.
4. Il vérifie si l'expéditeur est un contact connu de la demande. L'expéditeur est connu quand son adresse est le
   courriel du contact de la demande, ou le courriel d'un contact actif du simulateur de la demande.
5. Il conserve le courriel comme message de la demande (lecture par l'IA **En attente**), avec **L'expéditeur est un
   contact connu** à oui ou non : le corps est le HTML du courriel à partir de sa balise body, coupé à 100 000
   caractères ; les pièces jointes sont listées par nom, jamais lues. Une nouvelle livraison du même courriel (même
   identifiant de message de la boîte aux lettres, déjà conservé sur cette demande) est ignorée : rien n'est conservé et
   l'invite ne s'exécute pas de nouveau.
6. Pour un expéditeur connu, il exécute l'invite (**Exécuter une invite** du connecteur Dataverse) et écrit la lecture
   sur la ligne (**Terminé**). Si l'invite ou la lecture échoue, la ligne est marquée **Échec** avec la raison. Pour tout
   autre expéditeur, l'invite ne s'exécute pas : la ligne est marquée **Terminé**, et son résumé indique que l'IA n'a
   pas lu le message et qu'une personne doit le vérifier.

:::note
L'adresse de l'expéditeur d'un courriel peut être falsifiée. La vérification de l'expéditeur limite seulement ce que
l'IA lit. Elle ne protège pas contre un courriel falsifié : un courriel falsifié à partir d'une adresse connue est tout
de même lu.
:::

Le flux n'envoie jamais de courriel et n'écrit jamais dans la demande. Ses étapes sont dans `flows/lib/request_mail/`.

## Paramètres

| Variable d'environnement | Par défaut | Ce que c'est |
|---|---|---|
| `nopspi_NsepAiMailbox` | la boîte partagée | La boîte dont le flux lit la boîte de réception. La connexion Outlook du flux doit pouvoir la lire (accès complet) ; envoyer au nom de la boîte ne suffit pas. |
| `nopspi_NsepAiMailSenders` | `none` | Les expéditeurs dont les courriels sont lus, séparés par des points-virgules. `none` ne correspond à personne, donc le flux ne lit rien tant qu'un environnement n'a pas défini ses expéditeurs de test. |

En développement, la boîte est la boîte de réception de la personne qui teste, car le compte du développeur peut
envoyer au nom de la boîte partagée, mais pas la lire.

## Qui peut faire quoi

| Rôle | Message de la demande |
|---|---|
| NSEP Lead | R W A AT |
| NSEP Evaluator, NSEP Reader | R |
| NSEP Integration | tout |

## Déploiement

1. Pousser `dist/schema.json` avec Schema as Code (la nouvelle table).
2. Créer l'invite dans le hub IA à partir de `notes/design/ai-email-prompt.md`, ou l'apporter avec la solution NSEP,
   et l'ajouter à la solution. Le flux la nomme par son identifiant (`flows/lib/request_mail/settings.py`).
3. Téléverser les ressources Web `nopspi_operator_messages_page.html`, `.js` et `.css`, et ajouter l'onglet
   **Messages des exploitants** au formulaire Demande : un contrôle de ressource Web qui transmet l'identifiant de
   l'enregistrement, avant l'onglet Notes.
4. Importer le flux avec ses deux références de connexion ; définir les deux variables d'environnement ; l'activer.
5. Donner aux rôles leurs privilèges (ci-dessus).
