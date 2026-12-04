---
title: "Configurer les outils XrmToolBox"
sidebar:
  label: "Outils XrmToolBox"
---

> **Pour :** installer, mettre à jour ou réparer les quatre outils XrmToolBox de l'équipe. **Résultat :** ils
> s'affichent dans la liste **Tools** de XrmToolBox, connectés à dev et pointés vers le projet.

Les outils de l'équipe ne se trouvent pas dans la Tool Library de XrmToolBox. Ce sont des fichiers DLL que vous placez dans le
**dossier Plugins** de XrmToolBox ; XrmToolBox charge chaque outil qu'il y trouve au démarrage.

| Outil | Page des versions | Fichiers qui vont dans le dossier Plugins |
|---|---|---|
| Web Resources Manager | [TC-Program-Integration/WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager/releases/latest) | `MscrmTools.WebresourcesManager.dll`, `Fizzler.dll`, `Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll` |
| Command Buttons | [TC-Program-Integration/CommandButtons](https://github.com/TC-Program-Integration/CommandButtons/releases/latest) | `CommandButtons.dll` |
| Flows as Code | [TC-Program-Integration/FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode/releases/latest) | `FlowsAsCode.dll` |
| Schema as Code | [TC-Program-Integration/SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode/releases/latest) | `SchemaAsCode.dll` |

La liste correspond à `tools/xrmtoolbox/tools.json` ([configuration](/docs/fr/guide/8-reference/project/configuration/#toolsxrmtoolboxtoolsjson)).

## 1. Trouver le dossier Plugins

Démarrez `XrmToolBox.exe` une fois puis fermez-le : le premier démarrage crée le dossier.

| XrmToolBox | Dossier Plugins |
|---|---|
| installé de la façon habituelle | `%AppData%\MscrmTools\XrmToolBox\Plugins` |
| portable (paramètres conservés à côté du programme) | le dossier `Plugins` à côté de `XrmToolBox.exe` |

Collez `%AppData%\MscrmTools\XrmToolBox` dans la barre d'adresse de l'Explorateur de fichiers pour vérifier : s'il contient un
dossier `Plugins`, c'est le bon.

## 2. Placer les outils dans ce dossier

Fermez complètement XrmToolBox d'abord : il verrouille les DLL qu'il a chargées.

**Avec le script** (ce que fait [Installer et se connecter](/docs/fr/guide/2-set-up/01-install/#2-installer-xrmtoolbox-et-les-outils-de-léquipe)),
depuis le dossier du projet :

```powershell
tools\xrmtoolbox\install.cmd                                       # dernières versions
tools\xrmtoolbox\install.cmd -PluginsFolder D:\XrmToolBox\Plugins  # un XrmToolBox portable
tools\xrmtoolbox\install.cmd -Zip C:\Downloads\CommandButtons.zip  # une archive zip qu'on vous a envoyée
```

**Manuellement**, lorsque le script ne peut pas s'exécuter :

1. Téléchargez l'archive zip de chaque outil depuis sa page des versions (tableau ci-dessus).
2. Débloquez chaque archive zip : clic droit > **Propriétés** > cochez **Débloquer** > **OK**, ou
   `Unblock-File C:\Downloads\*.zip`. Windows bloque les fichiers téléchargés, et XrmToolBox ignore alors
   les DLL sans afficher de message.
3. Copiez les DLL directement dans le dossier Plugins, pas dans un sous-dossier.
4. Supprimez les copies plus anciennes renommées par le navigateur, telles que `FlowsAsCode (1).dll` : deux copies d'un même outil
   l'empêchent de se charger.

Pour mettre à jour un outil, faites la même chose avec la nouvelle version ; les fichiers sont remplacés.

## 3. Vérifier et se connecter

1. Démarrez XrmToolBox. Les trois outils se trouvent dans la liste **Tools** (cherchez leur nom).
2. Connectez-vous à **dev** avec votre propre compte professionnel (**Connect** en haut).
3. Ouvrez chaque outil une fois. La première fois qu'il rencontre un environnement, il demande s'il s'agit de développement
   ou de test ; la production est refusée.

## 4. Pointer chaque outil vers le projet

Chaque outil mémorise ses paramètres par ordinateur, vous ne faites donc cela qu'une seule fois.

| Outil | Première fois | Page |
|---|---|---|
| Web Resources Manager | **Open > Solution...** (votre solution), puis **Link files** (flèche) > **Use a links file...** > le fichier `webresources.links.xml` du projet | [Web Resources Manager](/docs/fr/guide/8-reference/tools/web-resources-manager/) |
| Command Buttons | le dossier du projet (ou son dossier `dist`), l'application et la solution | [Command Buttons](/docs/fr/guide/8-reference/tools/command-buttons/) |
| Flows as Code | **Load flows > Flows of a solution...**, puis **Folder...** > le dossier `flows` du projet | [Flows as Code](/docs/fr/guide/8-reference/tools/flows-as-code/) |

Exécutez `pnpm build` auparavant : il génère `webresources.links.xml` et `dist/deploy.json`, que les deux premiers
outils lisent.

## Un outil n'apparaît pas

| Vérification | Correctif |
|---|---|
| les DLL se trouvent dans un sous-dossier de Plugins | déplacez-les directement dans le dossier Plugins |
| les DLL sont encore bloquées (clic droit > **Propriétés** affiche **Débloquer**) | débloquez-les, ou exécutez `install.cmd`, qui le fait |
| une copie renommée est présente (`(1).dll`) | supprimez-la |
| XrmToolBox était ouvert pendant que vous copiiez | fermez-le, copiez à nouveau, relancez-le |
| il s'agit du mauvais dossier Plugins | vérifiez l'étape 1 ; un XrmToolBox portable ignore `%AppData%` |
