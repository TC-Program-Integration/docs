---
title: "Accès et sécurité"
---

> **Pour :** tout le monde. **Résultat :** vous connaissez les seuls moyens dont dispose le projet pour joindre Dataverse, ce qu'il ne
> faut jamais faire et les accès dont un nouveau coéquipier a besoin. Pour vous connecter étape par étape :
> [installer et se connecter](/docs/fr/internal/guide/2-set-up/01-install/).

## Comment les outils joignent Dataverse

```mermaid
flowchart LR
  you["Vous, avec votre compte professionnel"] -->|"pac auth create"| pac["pac<br/>conserve la session dans votre profil Windows"]
  cmd["pnpm dv:q, dv:pull, dv:verify,<br/>dv:access, test:dataverse"] --> pac
  pac -->|"FetchXML en lecture seule"| dv[("Dataverse")]
  xtb["Outils XrmToolBox<br/>votre connexion XrmToolBox"] -->|"poussent vers dev et test uniquement"| dv
  app["Ressources web dans l'application"] -->|"en tant qu'utilisateur connecté, avec ses rôles"| dv
  x["Jetons copiés, ID clients d'autres applis,<br/>scripts injectés dans une session navigateur"] -.->|"jamais"| dv
```

*Les seuls points d'entrée. Le dépôt ne voit jamais ni mot de passe ni jeton.*

| Depuis | Comment | Droits |
|---|---|---|
| `pnpm dv:*`, `pnpm test:dataverse` | écrivent du FetchXML dans un fichier temporaire et exécutent `pac org fetch` sous votre identité | **lecture seule**. `pac` n'a aucune commande de suppression de ligne, et le projet n'en ajoute aucune |
| Web Resources Manager, Command Buttons, Flows as Code | votre connexion XrmToolBox | écrivent dans **dev et test uniquement** : chacun demande une fois si l'environnement est dev ou test, et refuse la production |
| Ressources web dans l'application | la session de l'utilisateur connecté | ce que les rôles de sécurité de cet utilisateur autorisent |

Test et prod ne changent que par [importation de solution](/docs/fr/internal/guide/6-ship/deploy/05-export-import/), jamais à la main
ni par un outil.

## Services d'exécution

Un projet peut aussi exécuter du code hors de Dataverse, par exemple une fonction Azure qui interroge un service
externe selon un horaire. Un tel service dispose de sa propre identité et de ses propres secrets, conservés dans un coffre et jamais
dans le dépôt. Qui est autorisé à les créer et à les renouveler est défini par projet :
[services d'exécution](/docs/fr/internal/guide/9-help/runtime-services/).

## Ce qu'il ne faut pas faire

L'accès conditionnel de l'organisation bloque la connexion par code d'appareil (« entrer un code ») ainsi que les applications
non approuvées. Il s'agit d'un contrôle de sécurité, et non d'un obstacle à contourner. Ne faites jamais ceci :

- copier ou réutiliser le jeton d'accès de `pac` (ou de toute autre application) ;
- vous connecter avec l'identifiant client d'une autre application pour vous faire passer pour une application approuvée ;
- injecter des scripts dans une session de navigateur connectée pour appeler l'API web ;
- stocker des identifiants ou des jetons dans le dépôt, dans des fichiers `.env` qui sont commités, ou dans des flux ;
- commiter de vraies lignes : `pnpm dv:pull --records` copie des données réelles ; remplacez donc les noms, courriels et numéros de téléphone
  avant de commiter.

Si une tâche nécessite un accès que les outils ne donnent pas, demandez-le. `pnpm dv:access [email]` indique ce qui
manque (utilisateur, rôles, éditeur, solution), afin que vous puissiez demander exactement cela.

## La bonne solution pour l'accès de l'équipe

Pour éviter d'avoir besoin d'exceptions individuelles à chaque nouveau coéquipier, un administrateur configure une seule fois :

1. Une **inscription d'application Entra ID** pour les outils de développement.
2. Une règle d'**accès conditionnel** autorisant cette application pour un groupe de sécurité **« PI Developers »**.
3. Une **équipe Dataverse** liée à ce groupe (*group team*) dotée des rôles de sécurité dont les développeurs ont
   besoin dans dev (lecture dans prod).

L'ajout d'une personne au groupe lui accorde alors l'accès partout où c'est nécessaire, et son retrait
le lui enlève.

## Autorisations à demander pour un nouveau coéquipier

| Où | Accès |
|---|---|
| Dev | un rôle permettant de personnaliser la solution (*System Customizer*), et la lecture sur les tables du projet |
| Test | identique à dev s'il y déploie ; sinon lecture |
| Prod | lecture, ou aucun accès ; les changements passent par l'importation de solution |
| Table Flow Run | lecture, pour l'onglet Runs de Flows as Code |
| SharePoint | les sites lus par les flux, s'il doit modifier ces flux |
| Power Automate | une licence couvrant les connecteurs utilisés (premium pour Dataverse) |

Vérifiez le résultat avec `pnpm dv:access new.teammate@example.com` (consulter le compte d'une autre personne exige l'accès en lecture
aux utilisateurs et aux rôles).
