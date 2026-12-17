---
title: "Configuration des accès Formulaires GC (pour un administrateur)"
sidebar:
  label: "Configuration des accès"
---

> **Pour :** un administrateur Azure et Power Platform, avec l'équipe d'intégration des programmes. **Résultat :** la Fonction peut lire
> Key Vault, son stockage et les tables Formulaires GC dans Dataverse, et rien d'autre ; le bouton « Sync GC Forms now » est
> servi ; et vous savez comment tout retirer.

La Fonction [Fonction de synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync/) n'utilise **aucun secret et aucun certificat** qui lui soit propre. Une seule **identité managée**
attribuée par l'utilisateur constitue sa connexion à Key Vault, au stockage et à Dataverse. Elle n'a **aucune inscription d'application ni aucune adresse publique** :
la politique de TC garde les applications de fonction privées (voir [Réseau](#5-réseau)). Répétez les étapes pour chaque environnement (dev, test,
prod), chacun dans son propre groupe de ressources. Tout réside dans
**Canada Central**, et chaque environnement est approuvé pour le niveau **Protégé B** (confirmez ce point en premier).

Depuis les outils de développement, Dataverse demeure en lecture seule via `pac` ([accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/)) ; cette page est le
seul endroit où une personne accorde à la Fonction un accès en écriture, dans le centre d'administration de l'environnement, et non depuis le dépôt.

## Avant de commencer

Vous avez besoin de : Owner (ou Contributor et User Access Administrator) sur le groupe de ressources ; Application Administrator (ou Cloud
Application Administrator) dans Microsoft Entra ID pour créer l'inscription et accorder le consentement ; System Administrator dans l'environnement
Dataverse ; ainsi que des noms choisis par l'équipe (remplacez `<env>` par `dev`, `test` ou `prod`) :

| Élément | Nom suggéré |
|---|---|
| Groupe de ressources | `rg-nsep-gcforms-<env>` |
| Identité managée | `id-nsep-gcforms-<env>` |
| Coffre de clés (Key Vault) | `kv-nsep-gcforms-<env>` |
| Compte de stockage | `stnsepgcforms<env>` |
| Application de fonction | `func-nsep-gcforms-<env>` |
| Application Insights | `appi-nsep-gcforms-<env>` |

## 1. Groupe de ressources et identité managée

1. Créez le groupe de ressources dans Canada Central.
2. Créez-y l'identité managée attribuée par l'utilisateur. Notez son **identifiant client** (c'est le paramètre d'application `AZURE_CLIENT_ID`)
   et son **identifiant d'objet**.

## 2. Key Vault

1. Créez le coffre : contrôle d'accès basé sur les rôles Azure (aucune stratégie d'accès), **suppression réversible activée**, **protection contre le vidage activée**,
   accès réseau public selon les exigences des règles réseau de TC.
2. Accordez à l'identité managée le rôle **Key Vault Secrets User** sur le coffre (elle lit les valeurs des secrets, rien d'autre).
3. Accordez au groupe d'intégration des programmes le rôle personnalisé **key importer** sur le coffre. Il peut définir des
   secrets et lire leurs métadonnées, jamais leurs valeurs ; il importe donc les clés et en effectue la rotation avec
   `pnpm gcforms:key:import` sans les lire. Seule la Fonction lit les valeurs des clés.
4. Notez l'adresse du coffre : il s'agit de `KEY_VAULT_URL`.

## 3. Stockage

1. Créez le compte de stockage (standard, redondance locale, Canada Central). Désactivez l'**accès par clé partagée** et l'**accès public
   aux objets blob**.
2. Accordez à l'identité managée le rôle **Storage Blob Data Contributor** sur le compte, et le rôle **Storage Blob Data
   Owner** sur le conteneur `deploy` seulement : Flex Consumption lit et écrit son paquet de déploiement avec l'identité.
   Le compte n'a aucun rôle de file d'attente, car la file n'est pas utilisée.
3. Créez le conteneur `quarantine` (privé). Ajoutez une règle de gestion du cycle de vie qui **supprime les objets blob 30 jours après leur
   création** dans celui-ci. Accordez au groupe d'intégration des programmes le rôle **Storage Blob Data Reader** sur ce conteneur uniquement : ce sont les
   personnes autorisées à examiner un fichier signalé.
4. Notez l'adresse blob : `STORAGE_BLOB_URL`. L'objet blob de verrouillage est créé par la Fonction lors de la première utilisation.

## 4. Application Insights et application de fonction

1. Créez Application Insights dans un espace de travail Log Analytics dans Canada Central.
2. Créez l'application de fonction : **Flex Consumption**, Canada Central, Node.js 24, mémoire d'instance de 512 Mo, **0 instance
   toujours prête**, nombre maximal d'instances à 1. Attachez l'identité managée attribuée par l'utilisateur. Utilisez l'identité pour le
   stockage de déploiement et pour `AzureWebJobsStorage` (les paramètres `AzureWebJobsStorage__accountName`,
   `AzureWebJobsStorage__credential` = `managedidentity` et `AzureWebJobsStorage__clientId`).
3. Définissez les paramètres d'application indiqués sur [la page de la Fonction](/docs/fr/internal/nsep/gcforms/gcforms-sync/#paramètres). Les secrets ne sont pas des paramètres d'application : il n'y en a aucun.
4. Désactivez le FTP et l'authentification de base pour le déploiement, et réglez la version TLS minimale à 1.2 avec HTTPS uniquement.
5. Accordez au déployeur (l'application de déploiement GitHub, ou l'identité d'un exécuteur auto-hébergé) le rôle
   personnalisé **function publisher** sur l'application de fonction, et **Storage Blob Data Contributor** sur le conteneur
   `deploy`. Ce rôle ne fait que publier le paquet ; il ne peut pas modifier les paramètres de l'application. Si la
   politique de TC refuse les rôles personnalisés, le paramètre du modèle `useBuiltInDeployerRole` donne plutôt
   **Website Contributor**.

:::caution

Un déploiement de modèle ne retire pas les attributions de rôle qui ne figurent plus dans le modèle. Après le prochain
déploiement, retirez-les à la main, dans le centre d'administration : l'ancien rôle **Key Vault Secrets Officer** sur le
coffre (le groupe d'intégration des programmes), le rôle **Storage Blob Data Owner** à l'échelle du compte sur le compte de
stockage (l'identité), et le rôle **Storage Queue Data Contributor** de l'identité.

:::

## 5. Réseau

L'initiative de politique de sécurité réseau du ministère (attribuée au groupe d'administration hors production ; la même
existe pour la production) comporte quatre politiques **Modify**, dont « Configure Function apps to disable public network
access ». Azure réinitialise **Public network access** à **Disabled** à chaque enregistrement de l'application de fonction, et le portail
indique tout de même que l'enregistrement a réussi. Les restrictions d'accès, étiquettes de service et règles IP ne font donc rien. N'essayez pas de
l'activer, et ne créez pas d'exemption à moins que l'équipe infonuagique n'en propose une.

Le modèle comporte aussi des règles réseau pour le coffre et le compte de stockage. Elles sont désactivées par défaut
(`restrictNetwork` est à false) ; l'accès à ces deux ressources est donc contrôlé par les rôles seulement, ce qui constitue
une exception consignée. Quand le réseau de TC fournira des points de terminaison privés pour elles, réglez le paramètre
du modèle `restrictNetwork` à true : le coffre et le compte de stockage refuseront alors le trafic de tous les réseaux,
sauf celui des services Azure de confiance.

1. Demandez à l'équipe infonuagique un **point de terminaison privé** pour l'application de fonction, dans le réseau virtuel (VNet) et le sous-réseau fournis par TC (une politique
   bloque la création d'un VNet). La demande se trouve dans `notes/azure/cloud-team-request.md`.
2. Déployez depuis un réseau qui atteint le point de terminaison privé : le VPN de TC, ou un exécuteur auto-hébergé dans ce réseau.
   Les exécuteurs hébergés par GitHub et un ordinateur portable de développeur à l'extérieur ne peuvent joindre ni l'application ni son site de déploiement. Les options et
   la recommandation se trouvent dans `notes/azure/function-deploy-proposal.md` ; les ressources peuvent être créées avec `infra/gcforms/` (un modèle Bicep
   et `deploy.ps1`, qui prévisualise par défaut).
3. Rien n'appelle la Fonction. Le bouton manuel écrit une ligne Requested dans le journal de synchronisation, et un minuteur dans la Fonction
   la lit (décision 23). Tout le trafic de la Fonction est sortant : Dataverse, Formulaires GC et Key Vault.

:::caution

Le flux de travail GitHub « Deploy GC Forms sync Function » ne peut pas joindre l'application de fonction privée depuis les
exécuteurs hébergés par GitHub. Il est bloqué tant qu'un exécuteur sur le réseau de TC n'existe pas (variable de dépôt
`DEPLOY_RUNNER`). D'ici là, déployez depuis le réseau de TC avec un déploiement zip (`az functionapp deployment source
config-zip`), comme décrit dans [Fonction de synchronisation GC Forms](/docs/fr/internal/nsep/gcforms/gcforms-sync/#déploiement).
Le flux de travail ne déploie que la branche `main`.

:::

:::note

Il n'y a plus d'inscription d'application, plus de rôle d'application et plus aucune variable `nopspi_NsepGcFormsSyncUrl` ni `nopspi_NsepGcFormsApiResource`.

:::

## 6. L'utilisateur d'application Dataverse et son rôle

1. Dans le centre d'administration Power Platform, ouvrez l'environnement, Paramètres (`Settings`), Utilisateurs + autorisations (`Users + permissions`), Utilisateurs d'application (`Application users`), **Nouvel utilisateur d'application** (`New app user`). Sélectionnez l'application par l'**identifiant client de l'identité managée** (une identité managée attribuée par l'utilisateur apparaît comme une application
   inscrite avec cet identifiant client), la division de l'équipe NSEP, et **aucun rôle pour l'instant**.
2. Créez le rôle de sécurité **NSEP GC Forms service** (dans la solution NSEP) avec exactement ces privilèges, tous à
   l'étendue Organisation, et rien sur aucune autre table :

   | Table | Privilèges |
   |---|---|
   | Registre des formulaires Formulaires GC (`nopspi_gcformsform`) | Lecture, Écriture |
   | Soumission Formulaires GC (`nopspi_gcformssubmission`) | Création, Lecture, Écriture, Suppression, Ajout, Ajout à |
   | Document de demande (`nopspi_requestdocument`) | Création, Lecture, Écriture, Suppression, Ajout |
   | Journal de synchronisation Formulaires GC (`nopspi_gcformssynclog`) | Création, Lecture, Écriture, Suppression |
   | Tout le reste | rien |

   La suppression sur la table intermédiaire et le journal de synchronisation sert à l'étape de conservation (90 jours). La suppression sur le document de demande
   sert aux documents qui ne sont jamais devenus une demande. La Fonction ne lit pas les demandes ; le flux les lie.
3. Attribuez le rôle à l'utilisateur d'application.
4. Vérifiez depuis le portail des créateurs que l'utilisateur d'application n'affiche que ce rôle. Ne lui attribuez pas System Administrator ni aucun
   rôle utilisateur NSEP.

## 7. Rôles pour les personnes

| Rôle | Privilège sur la table du journal de synchronisation | Qui |
|---|---|---|
| NSEP Lead | Création, Lecture | l'équipe des responsables NSEP |
| NSEP Integration | Création, Lecture, Écriture | l'équipe d'intégration des programmes |

**Création** sur le journal de synchronisation est ce qui permet à une personne d'appuyer sur le bouton (voir [Bouton Synchroniser Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync-button/)).
Le registre, les lignes intermédiaires et les documents d'un formulaire sont accessibles en lecture à l'équipe d'intégration des programmes et aux responsables.

## 8. Première vérification

1. En tant que membre du groupe d'intégration des programmes, importez la clé d'un formulaire **d'essai** dans le coffre avec `pnpm gcforms:key:import`.
2. Ajoutez une ligne de registre pour le formulaire d'essai (identifiant de formulaire, nom du secret Key Vault `gcforms-key-<formId>`, actif).
3. Dans l'application de fonction, exécutez la fonction minuteur une fois depuis le portail, ou attendez l'horaire prévu. Vérifiez la présence d'une ligne de journal de synchronisation et
   de la date de dernière vérification du registre. Application Insights comporte une ligne pour l'exécution.
4. Appuyez sur **Sync GC Forms now** en tant que responsable : la ligne doit passer à Requested, Running, Succeeded.

## Tout retirer

Procédez dans cet ordre ; chaque étape est sûre prise isolément.

1. **Arrêter le traitement** : désactivez la fonction minuteur (réglez le paramètre d'application `AzureWebJobs.<function name>.Disabled` à `true`)
   et désactivez les flux `intake-gcforms` et `gcforms-alerts`.
2. **Couper Dataverse** : désactivez l'utilisateur d'application, puis supprimez-le, puis supprimez le rôle **NSEP GC Forms service**.
3. **Supprimer les clés dans Formulaires GC** : pour chaque formulaire, retirez sa clé d'API dans Paramètres, Intégration API (c'est le seul
   endroit qui la révoque).
4. **Supprimer les secrets** : dans Key Vault, supprimez chaque secret `gcforms-key-*`, puis purgez-le si la protection contre le vidage le permet
   (sinon il est supprimé à la fin de sa période de conservation).
5. **Supprimer les ressources Azure** : supprimez le groupe de ressources. Cela supprime du même coup l'application de fonction, le compte de stockage (et le
   conteneur de quarantaine), Application Insights, le coffre et l'identité managée.
6. **Supprimer la connexion de déploiement** : supprimez le justificatif d'identité fédéré et l'inscription d'application de déploiement, ainsi que les variables des
   environnements GitHub.

Les lignes intermédiaires, les lignes du journal de synchronisation et les documents de demande déjà dans Dataverse restent jusqu'à l'étape de conservation ou jusqu'à ce qu'une personne
les supprime ; les documents de demande liés à une demande font partie de la demande.
