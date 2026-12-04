---
title: "Web Resources Manager"
---

> **Référence.** La version de l'équipe (2.2026.9.25) de Web Resources Manager pour XrmToolBox : les parties que le projet
> utilise. Étapes dans l'ordre : [Ressources web et bouton](/docs/fr/guide/6-ship/deploy/03-web-resources-and-button/).
> Son onglet **Help** couvre tout le reste.

Il lit [`webresources.links.xml`](/docs/fr/guide/8-reference/project/configuration/#webresourceslinksxml), que `pnpm build`
écrit à la racine du projet. Chaque `<Link>` relie un fichier construit à son nom de ressource web :

```xml
<Link Name="pidev_quick_task_command.js" Path="dist/pidev_quick_task_command.js" />
```

L'élément `BuildCommand` est la commande que l'outil lance avant chaque envoi (`pnpm build`), pour que les fichiers envoyés ne soient jamais périmés.

## Ouvrir les ressources web

| Menu | Ouvre |
|---|---|
| **Open > Solution...** | les ressources web d'une solution : ce que vous utilisez le plus. La dernière s'ouvre automatiquement à la connexion ; **Recent solutions** est accessible en un clic. |
| **Open > All web resources of the organization...** | tout ce que vous pouvez voir (plus lent) |
| **Open > Local folder...** | fichiers d'un dossier, pas encore dans Dataverse : utilisez-le pour **créer** les ressources web lors du premier déploiement d'une fonctionnalité (choisissez `dist`, cochez les fichiers de la fonctionnalité, créez-les dans votre solution) |

## Liens

| Action | Effet |
|---|---|
| **Link files** (flèche) > **Use a links file...** | choisissez `webresources.links.xml` : chaque ressource web qu'il énumère est liée d'un coup (une fois par ordinateur) |
| **Link files...** | la fenêtre des liens : **Auto-match from folder...**, lier à la main, **Unlink**. Rien ne change avant **Save**. |
| **Link files** (flèche) > **Stop using the links file** | revient aux liens conservés sur cet ordinateur uniquement |

Les nouveaux liens que vous créez vers des fichiers à l'intérieur du dépôt sont ajoutés au fichier de liens, et `pnpm build` les
conserve. Les liens dans le fichier ne peuvent pointer qu'à l'intérieur du dépôt (un chemin comme `../../somewhere` est
ignoré) ; les liens vers des fichiers externes restent sur votre ordinateur. Une ressource web dont le fichier est manquant
apparaît en gris italique.

Dans la fenêtre des liens (**Link files**) : **Auto-match from folder...** propose un fichier pour chaque ressource
web d'après son nom (décochez ce que vous ne voulez pas) ; double-cliquez sur une ligne, ou déposez-y un fichier, pour lier à la
main (déposer plusieurs fichiers lie chacun à la ressource web du même nom) ; **Unlink** supprime un
lien ; **Open folder** affiche le fichier dans l'Explorateur. Aussi par clic droit : une ressource web >
**Link to a local file...**, un dossier > **Link to a local folder...**. **Link files** (flèche) >
**Save links to a file in your repo...** crée le fichier de liens pour l'équipe.

## L'explorateur

| Couleur | Signification |
|---|---|
| bleu | modifiée, non poussée vers l'environnement |
| rouge | modifications non enregistrées dans l'éditeur propre de l'outil (enregistrez avec Ctrl+S) |
| gris italique | non liée à un fichier local |

Survolez une ressource web pour voir son état et son fichier local. Cochez des ressources web, puis utilisez le menu **Checked**
pour les pousser, les enregistrer ou les supprimer ensemble. Rouvrir avec des modifications non enregistrées demande d'abord confirmation.

## Surveillance et poussée

- Un fichier lié enregistré marque sa ressource web comme modifiée (bleu). **Refresh from disk** relit chaque
  fichier lié (après un `git pull`, un changement de branche ou sur un lecteur réseau). Une barre nomme les
  ressources web actualisées ; celles ayant des modifications non enregistrées dans l'outil ne sont pas écrasées. Le
  bouton **Watching N linked file(s)** affiche les dossiers surveillés et la dernière modification vue : si un enregistrement
  n'est pas détecté, vérifiez-le d'abord.
- **Push changes (n)** :
  1. exécute la commande de compilation : la balise `<BuildCommand>pnpm build</BuildCommand>` du fichier de liens, dans le
     dossier du fichier de liens. Elle est affichée et doit être autorisée la première fois et chaque fois qu'elle
     change. Une compilation échouée arrête la poussée et affiche sa sortie. Une compilation est interrompue après 10 minutes.
  2. relit chaque fichier lié ;
  3. vérifie si quelqu'un d'autre a modifié les mêmes ressources web dans l'environnement ;
  4. ouvre la fenêtre de poussée.

  Les modifications non enregistrées dans l'éditeur propre de l'outil sont exclues : enregistrez-les d'abord. Si votre commande n'est pas dans
  le fichier de liens, **Settings > Build and Push** propose **Build command** et **Build folder** (le
  dossier du fichier de liens lorsqu'il est vide) ; le fichier de liens a priorité.
- **La fenêtre de poussée** : décochez ce qui doit être exclu ; **Compare...** (ou double-clic) affiche les
  différences ; **Mark as unchanged** oublie une modification sans la pousser (le contenu n'est pas
  rétabli) ; **Publish** est coché par défaut ; **Add to a solution...** les ajoute aussi à une
  solution ; **Push to** choisit l'environnement. Le panneau **Changes to push** (menu View) énumère les
  mêmes changements et reste ouvert.
- **Modifiée par quelqu'un d'autre** : affichée en rouge et décochée ; en cocher une vous demande de confirmer
  l'écrasement. **Compare...** ouvre deux onglets : ce que quelqu'un d'autre a modifié dans l'environnement, et
  l'environnement par rapport à votre version. Un enregistrement simplement republié avec le même contenu n'est pas signalé.
- **Compare** se trouve aussi dans le menu contextuel (**Compare with organization**) et dans un onglet d'éditeur
  (**Compare > With the organization version...**). **Settings > Compare Settings** configure votre propre
  outil (**Tool path**, **Tool arguments**).
- **Push watched files automatically** (Settings) pousse chaque fichier enregistré sans révision préalable. C'est
  désactivé par défaut ; laissez-le désactivé.

## Environnements

L'environnement auquel vous êtes connecté reçoit les poussées directement. **Push to > Add an environment...**
pousse vers un autre : l'outil demande une fois s'il s'agit de développement ou de test, et refuse
la production ainsi que les environnements libellés PROD dans XrmToolBox (affichés comme *not allowed*). Les réponses sont dans
**Settings > Environment types** ; supprimez-en une pour qu'on vous repose la question. Les ressources web sont appariées par nom dans
l'autre environnement : les existantes sont mises à jour, les manquantes créées, puis publiées et ajoutées à
une solution si vous l'avez demandé. Pousser ailleurs ne les efface pas des modifications de votre environnement
actuel.

## Modifier et tester dans l'outil

Votre propre éditeur est la voie habituelle (**Open in your editor** : le réglage **Editor command**, `code` par
défaut, Bloc-notes s'il ne peut pas démarrer). Double-cliquer sur une ressource web l'ouvre dans un onglet ; les images sont
prévisualisées. Raccourcis de l'onglet d'éditeur :

| Touches | Effet |
|---|---|
| Ctrl+S | enregistrer dans l'outil (la passe en bleu) |
| Ctrl+P | enregistrer, pousser et publier cette ressource web |
| Ctrl+U | pousser et publier telle que dernièrement enregistrée |
| Ctrl+F / Ctrl+H / Ctrl+G | rechercher / remplacer / atteindre la ligne |
| Ctrl+K puis Ctrl+C / Ctrl+U | commenter / décommenter les lignes |
| Ctrl+M puis Ctrl+O | tout replier |
| F1 | l'aide |

Clic droit sur un script > **Open a form using this script...** répertorie les formulaires principaux et de création rapide
qui le chargent et en ouvre un dans le navigateur en tant que nouvel enregistrement. Avec **Open the form of a script after
pushing and publishing it** coché (**Settings > Build and Push**), ce formulaire s'ouvre après chaque poussée
(trois formulaires au plus). **Add this script to a form...** s'affiche lorsqu'aucun n'est répertorié.

## Réglages

**View > Settings**, conservés par connexion sur votre ordinateur :

| Groupe | Réglages |
|---|---|
| Build and Push | **Build command**, **Build folder**, **Editor command**, **Open the form after push**, **Links file**, **Environment types** |
| Local Sync Settings | **Watch linked files** (activé), **Push watched files automatically** (désactivé), **Local folder for webresources** |
| Loading Settings | **Reopen last solution**, préfixes à inclure ou exclure, ressources web gérées et masquées |

## Sécurité

L'outil utilise votre connexion XrmToolBox et vos droits, et n'envoie aucune télémétrie. Rien ne change sans
une poussée, une publication ou une suppression explicite, sauf avec **Push watched files automatically**. Les commandes de compilation,
d'éditeur et de comparaison s'exécutent sur votre ordinateur avec vos droits ; une commande de compilation provenant du dépôt
ne s'exécute qu'après votre autorisation. Les noms de ressources web et les liens provenant du dépôt ne peuvent pas le faire lire ou
écrire en dehors de leur dossier, et les SVG qui déclarent un DOCTYPE ne sont pas prévisualisés.

## Lorsque cela ne fonctionne pas

| Problème | Action |
|---|---|
| les fichiers enregistrés ne sont pas détectés | vérifiez que le bouton **Watching** compte vos fichiers liés, et que la ressource web est liée (pas en gris italique) ; **Refresh from disk** fonctionne toujours |
| rien à pousser | les fichiers sont identiques à l'environnement : comparez-en un |
| la compilation a échoué | la fenêtre affiche la sortie ; corrigez et poussez à nouveau (rien n'a été poussé) |
| un environnement est *not allowed* | il est marqué comme production ; si c'est une erreur, supprimez-le dans **Environment types** et sélectionnez-le à nouveau |
| une ressource web reste rouge | elle comporte des modifications non enregistrées dans l'outil : Ctrl+S dans son onglet |

## Installation

`tools\xrmtoolbox\install.cmd` ([Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/#les-installer-ou-les-mettre-à-jour)). Le zip
contient `MscrmTools.WebresourcesManager.dll` et les bibliothèques dont il dépend (`Fizzler.dll`,
`Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll`).
