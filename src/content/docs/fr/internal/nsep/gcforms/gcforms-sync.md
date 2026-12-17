---
title: "Fonction de synchronisation Formulaires GC"
sidebar:
  label: "Fonction de synchronisation"
---

> **Pour :** l'équipe d'intégration des programmes, qui est responsable de la Fonction, des clés et de leur rotation (décision 19). **Résultat :** vous
> savez ce que fait la Fonction, comment la configurer, l'exécuter, la déployer et la vérifier, comment effectuer la rotation de la clé d'un formulaire et combien elle coûte.

La Fonction `functions/gcforms-sync/` lit les soumissions des formulaires NSEP dans Formulaires GC par l'entremise de l'API de récupération des données de Formulaires GC,
les déchiffre et les écrit dans Dataverse. Le flux [Réception Formulaires GC](/docs/fr/internal/nsep/intake/intake-gcforms/) prend ensuite le relais.
La Fonction n'envoie aucun courriel : elle écrit des lignes, et les flux `gcforms-alerts` et `deadlines` y réagissent (le
bouton est décrit dans [Bouton Synchroniser Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync-button/)). Les personnes qui configurent le côté Azure suivent [Configuration des accès Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/).

Il s'agit d'un paquet autonome Node 24 (propre `package.json`, fichier de verrouillage et configurations), et non d'un membre de l'espace de travail pnpm racine,
car les fichiers de l'espace de travail appartiennent au kit. Les scripts racine y accèdent : `pnpm functions:install` l'installe, et
`pnpm check:functions` exécute son analyse syntaxique (lint), la vérification des types, les tests avec couverture et la compilation (`pnpm check` l'inclut).

## Ce que fait une exécution

Deux minuteurs partagent un même chemin d'exécution (`runSync`) :

| Minuteur | Quand | Remarque |
|---|---|---|
| Régulier | toutes les 15 minutes : l'expression CRON dans le paramètre d'application `GCFORMS_SYNC_SCHEDULE` | UTC (voir « Horaire ») |
| Demandes | chaque minute : l'expression CRON dans le paramètre d'application `GCFORMS_REQUESTS_SCHEDULE` | lit les lignes du journal de synchronisation avec déclencheur Manual et statut Requested, ainsi que les lignes demeurées à Running ; lorsqu'il y a du travail, prend le verrou d'exécution une fois, combine les demandes en quelques exécutions et réclame chaque demande (la passe à Running, uniquement si elle n'a pas changé) |

Les demandes sont **combinées** : lorsqu'une demande quelconque porte sur tous les formulaires, une seule exécution pour tous les formulaires répond à toutes les demandes ; sinon, il y a une exécution pour chaque formulaire demandé, et un cycle (tick) lance au plus trois exécutions (les demandes des autres formulaires restent à Requested et sont prises au cycle suivant). L'exécution écrit sa propre ligne ; les autres demandes reçoivent le même statut, les mêmes décomptes et le même résumé, avec la ligne « This request was answered by the run of an earlier request for the same forms. ».

Une demande qui trouve le verrou détenu **attend** : elle reste à Requested et le cycle suivant la prend. Elle ne se termine à **Skipped: already running** qu'après avoir attendu 10 minutes. Une demande dont l'exécution lève une exception se termine à **Failed**. Une ligne demeurée à **Running** sans changement pendant 15 minutes (l'hôte a interrompu son exécution : limite de 10 minutes, plantage ou réduction d'échelle) est terminée à **Failed** avec la note « The run did not finish », par le cycle suivant qui obtient le verrou.

La Fonction n'a **aucun déclencheur HTTP** et rien ne l'appelle. La politique réseau de TC impose la désactivation de l'accès réseau public pour les
applications de fonction (elle réécrit le réglage après chaque enregistrement), si bien que Power Automate ne pourrait pas en joindre une, et l'application est privée
derrière un point de terminaison privé. Le bouton écrit une ligne Requested, et la Fonction la repère d'elle-même en moins d'une minute ; ainsi,
tout appel est sortant (Dataverse, Formulaires GC, Key Vault). La boîte de dialogue du bouton lit la ligne pendant un maximum de 3 minutes.

Une exécution dispose d'un **budget de temps de 8 minutes**, vérifié avant chaque soumission : une fois écoulé, l'exécution ne démarre aucune nouvelle soumission, se termine à **Partial** avec la note « The run stopped before it read every form » et le type d'erreur `time-budget`, et l'exécution suivante lit le reste. Cela maintient l'exécution sous la limite de 10 minutes de l'hôte. Sur le minuteur des demandes, chaque portée (formulaire) dispose de son propre budget de 8 minutes à l'intérieur d'une **limite de cycle de 9 minutes**. Une portée qui commencerait après la limite du cycle reste à Requested pour le cycle suivant.

Une exécution :

1. Prend un **bail d'objet blob** (`locks/gcforms-sync` dans le compte de stockage de la Fonction ; renouvelé pendant que l'exécution se poursuit). Une exécution
   qui ne peut l'obtenir laisse le travail à celle qui le détient (une demande continue d'attendre, voir ci-dessus). Il n'y a donc qu'une seule exécution à la fois.
   Le bail est renouvelé toutes les 20 secondes. Si un renouvellement échoue, l'exécution considère le verrou comme perdu et ne démarre aucune nouvelle soumission : une exécution qui a déjà fait du travail se termine à **Partial**, sinon à **Failed**, avec la note « The run lost its lock (a renewal of its lease failed), so it stopped. The next run reads the rest. ».
2. Lit le registre `nopspi_gcformsform` une fois, et pour chaque formulaire **actif** :
   1. lit la **dernière version** du secret Key Vault du formulaire (ainsi, la rotation d'une clé ne nécessite aucun redéploiement) ;
   2. obtient un jeton (mis en cache en mémoire par formulaire et identifiant de clé, renouvelé à la 25e de ses 30 minutes) ;
   3. interroge `GET /submission/new` (les 100 plus anciennes non confirmées), et répète tant que l'appel en retourne 100 (au plus 20 fois par exécution) ;
   4. pour chaque soumission : la télécharge, la déchiffre (RSA-OAEP SHA-256, puis AES-256-GCM) et vérifie le MD5 des
      réponses. Si la somme de contrôle échoue, elle signale un problème à Formulaires GC (`POST …/problem`), la ligne se termine à **Problem**, et
      rien n'est confirmé.
   5. Sinon, elle crée la ligne intermédiaire (**Receiving**), télécharge les fichiers (vérifie chaque MD5), écrit les documents,
      passe la ligne à **Received** (ce qui démarre le flux), et seulement ensuite confirme la soumission à Formulaires GC.
3. Met à jour la ligne du registre : dernière vérification (`last checked`), dernière réussite (`last success`), dernière erreur (`last error`).
4. Écrit une **ligne du journal de synchronisation** (`nopspi_gcformssynclog`), sauf pour une exécution vide sans erreur : cette exécution met seulement à jour
   la « dernière vérification » du registre (la « dernière exécution vide »).
5. Effectue le nettoyage (voir « Conservation »).

Les écritures sont idempotentes : la ligne intermédiaire n'est créée que si elle n'existe pas encore (clé alternative identifiant de formulaire + nom de
soumission), un document seulement s'il n'existe pas (soumission + identifiant de pièce jointe), et une confirmation qui trouve la soumission déjà
confirmée compte comme terminée. Un plantage entre deux étapes est achevé par l'exécution suivante. Rien n'est confirmé avant que la ligne soit
à Received, si bien qu'aucune soumission n'est perdue.

Chaque liste lue dans Dataverse suit les liens de page `@odata.nextLink`, jusqu'à 50 pages. Une liste plus longue se termine par une erreur plutôt que d'être tronquée en silence.

### Fichiers

Formulaires GC autorise 10 Mo par fichier, 50 fichiers dans un ensemble répétitif, et les formats pdf, txt, doc, docx, jpg, jpeg, png, xls, xlsx et csv
(aucun zip). Chaque fichier est analysé par Formulaires GC. Un fichier portant `isPotentiallyMalicious` n'est **pas** déposé dans Dataverse : la
Fonction l'écrit dans le conteneur d'objets blob privé `quarantine` (supprimé après 30 jours par une règle de cycle de vie), et la ligne de
document passe à **Quarantined**, avec le nom, le MD5 et le chemin, et une colonne de fichier vide. Un fichier dont le MD5 ne correspond pas,
après une nouvelle tentative avec de nouveaux liens de téléchargement (les liens durent 10 secondes), passe à **Integrity failed** et la soumission devient
Problem.

Un lien de téléchargement n'est suivi que s'il est en https et sur un hôte `canada.ca`. Un fichier n'est téléchargé que si son extension fait partie de : `pdf`, `doc`, `docx`, `xls`, `xlsx`, `csv`, `txt`, `jpg`, `jpeg`, ou `png`. Tout autre lien ou toute autre extension est refusé avant l'envoi de toute requête.

### Erreurs

| Ce qui arrive | Résultat |
|---|---|
| Le fournisseur d'identité (IdP) rejette la clé (400/401), ou l'API répond 401 après un rafraîchissement | dernière erreur du registre « Key rejected », ligne de journal **Failed**, courriel d'alerte |
| 403 | « token not valid for this form; check the form id and the secret » : ligne de journal Failed, courriel d'alerte |
| 429 | attend `Retry-After` (sinon `X-RateLimit-Reset`, sinon recul exponentiel avec gigue), jusqu'à 5 essais ; la limite est de 500 requêtes par minute et par formulaire. Un serveur qui demande d'attendre plus de 60 secondes n'est pas attendu : l'erreur est de type `rate-limited` et l'appel échoue immédiatement |
| 5xx, délai expiré | le même mécanisme de recul (GET, PUT et DELETE seulement ; voir le paragraphe suivant) |
| Un signalement de problème n'atteint pas Formulaires GC | la ligne est déjà à **Problem**, et la soumission reste New dans Formulaires GC ; l'exécution suivante la liste de nouveau, voit la ligne Problem et renvoie le signalement (elle n'est jamais confirmée). L'exécution compte une erreur pour celle-ci |
| Formulaires GC rejette une confirmation (400) | une erreur (type `confirm-rejected`, ligne de journal **Failed** ou **Partial**) et la ligne conserve le texte « GC Forms rejected the confirmation code ». La soumission reste New dans Formulaires GC, mais les exécutions suivantes la laissent de côté afin que le formulaire n'échoue pas à chaque exécution ; une ligne de journal Warning quotidienne alerte l'équipe jusqu'à résolution (le résumé d'exécution comporte une note lorsqu'une ligne de journal est écrite) |
| Un formulaire échoue | les autres formulaires s'exécutent tout de même ; la ligne de journal est **Partial** |
| Le nom du secret dans le registre n'est pas `gcforms-key-<identifiant du formulaire>` | l'exécution du formulaire se termine avec le type d'erreur `secret-name-not-allowed` ; aucun secret n'est lu pour ce formulaire |

Une requête qui crée quelque chose (un POST, comme un signalement de problème ou une création Dataverse) n'est reprise que sur un 429, ou lorsque la connexion a été refusée avant l'envoi de quoi que ce soit ; ainsi, rien n'est envoyé deux fois.

Le texte d'erreur nomme l'étape en échec et le statut HTTP. Il ne contient jamais de réponse, de nom, de courriel, de jeton ni de clé.

## Paramètres

Les paramètres d'application (`local.settings.example.json` contient les noms ; les valeurs sont définies par l'administrateur, jamais validées dans Git) :

| Paramètre | Signification |
|---|---|
| `GCFORMS_SYNC_SCHEDULE` | expression NCRONTAB du minuteur, par défaut `0 */15 * * * *` |
| `GCFORMS_REQUESTS_SCHEDULE` | expression NCRONTAB du minuteur de demandes, par défaut `0 */1 * * * *` (chaque minute) |
| `GCFORMS_SYNC_REQUESTERS` | facultatif : identifiants d'utilisateur Dataverse, séparés par des virgules, autorisés à demander une exécution **Sync now**. Une demande d'une autre personne se termine à Skipped avec « Not allowed to request a sync ». Vide : toute personne ayant le privilège de création sur le journal de synchronisation peut en demander une, comme auparavant |
| `DATAVERSE_URL` | l'adresse de l'environnement, `https://<org>.crm3.dynamics.com` |
| `KEY_VAULT_URL` | l'adresse du coffre de clés |
| `AZURE_CLIENT_ID` | l'identifiant client de l'identité managée attribuée par l'utilisateur |
| `STORAGE_BLOB_URL` | l'adresse blob du compte de stockage (le verrou et la quarantaine) |
| `GCFORMS_API_URL` | `https://api.forms-formulaires.alpha.canada.ca` |
| `GCFORMS_IDP_URL` | `https://auth.forms-formulaires.alpha.canada.ca` |
| `GCFORMS_PROJECT_ID` | `284778202772022819` (le projet d'identité Formulaires GC ; la portée du jeton le nomme) |
| `GCFORMS_PROBLEM_CONTACT_EMAIL` | la boîte aux lettres que Formulaires GC affiche au répondant lorsqu'une soumission est signalée comme problématique |
| `RETENTION_DAYS` | 90 (1 à 3650) |
| `ROTATION_WARNING_DAYS` | 30 (1 à 365) |

Un paramètre manquant ou mal formé arrête la Fonction au démarrage avec un message qui ne nomme que le paramètre. Le côté Azure
(`AzureWebJobsStorage` avec l'identité, sans clé partagée) se trouve dans [Configuration des accès Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/).

### Horaire

L'expression CRON est en UTC : le plan Flex Consumption ne dispose d'aucun réglage de fuseau horaire. L'heure de l'Est est UTC−5 en hiver (EST) et
UTC−4 en été (EDT), si bien qu'un horaire d'heures ouvrables doit être modifié deux fois par an, ou conservé plus large que nécessaire :

| Plage (heure de l'Est) | Expression en EDT (UTC−4) | Expression en EST (UTC−5) |
|---|---|---|
| toutes les 15 minutes, toute la journée, tous les jours | `0 */15 * * * *` | `0 */15 * * * *` |
| de 07 h 00 à 19 h 59 (EDT) ou de 07 h 00 à 18 h 59 (EST), du lundi au vendredi | `0 */15 11-23 * * 1-5` | `0 */15 12-23 * * 1-5` |

Le flux `deadlines` avertit lorsqu'aucune exécution n'a réussi depuis plus d'une heure. Si la plage est plus courte qu'une journée, cet
avertissement se déclenchera en dehors de celle-ci : conservez l'horaire continu à moins que cela ne soit acceptable.

## Conservation

À chaque exécution, après les formulaires, supprime au plus 100 de chacune de ces lignes plus anciennes que `RETENTION_DAYS` (90) :

- lignes du journal de synchronisation ;
- lignes intermédiaires qui sont terminées (Processed, Problem, Failed). Une ligne Problem voit ses réponses effacées sur-le-champ ;
- documents de demande qui ne sont jamais devenus une demande (leur ligne intermédiaire est terminée et ils n'ont aucune demande).

Une ligne intermédiaire bloquée à Receiving ou Received plus longtemps n'est **jamais supprimée** : une ligne de journal Warning avertit l'équipe (au plus
une fois par jour). Les fichiers mis en quarantaine sont supprimés par la règle de cycle de vie du stockage après 30 jours. Les documents liés à une demande sont
conservés avec la demande.

## Journaux

`host.json` fixe le niveau à Warning, et à Information pour la propre journalisation de la Fonction. Une exécution écrit une ligne de résumé. Le
journaliseur accepte un ensemble fermé de champs sûrs (identifiant de formulaire, nom de soumission, décomptes, codes de statut, noms d'étapes, l'empreinte de version) ; rien d'autre ne peut
être consigné, si bien qu'aucune réponse, ni nom, courriel, jeton ou clé n'atteint Application Insights. L'environnement est Protégé B. Un échec de libération du verrou est consigné sous `lock.release.failed`, et un échec d'écriture du statut sous `sync.status.failed` (les deux en Warning).

## Courriels d'alerte et de santé

Le flux `gcforms-alerts` envoie un courriel à l'équipe Intégration du programme lorsqu'une exécution de synchronisation est **Failed** (en échec). Pendant une panne, la Fonction écrit une ligne Failed toutes les 15 minutes ; le flux n'envoie donc un courriel que pour la première exécution en échec : une exécution Failed n'est courriellée que si aucune autre exécution Failed n'a eu lieu dans les 6 heures qui précèdent. Une ligne Warning est toujours envoyée par courriel. Chaque exécution en échec suivante reste dans le journal de synchronisation.

Le flux `NSEP GC Forms health` (`flows/gcforms-health/`) s'exécute chaque heure, à l'heure de l'Est. Il lit la colonne **Dernière réussite le** du registre, que la Fonction définit à chaque lecture réussie, y compris les exécutions vides. Chaque heure, il envoie à l'adresse de l'équipe Formulaires GC (`nopspi_NsepGcFormsTeamEmail`, l'équipe Intégration du programme) les formulaires actifs dont la dernière réussite remonte à 2 ou 3 heures, de sorte que chaque écart n'est signalé qu'une fois. À 9 h (heure de l'Est), il répertorie aussi les formulaires actifs qui n'ont jamais eu de synchronisation réussie. Le courriel n'est envoyé que lorsqu'un formulaire est répertorié.

## Rotation des clés

Formulaires GC délivre une clé d'API par formulaire, dans son interface web uniquement (Paramètres, Intégration API) : le fichier JSON
`<name>_private_api_key.json` contient `keyId`, `key` (une clé privée RSA), `userId` et `formId`. Les clés font l'objet d'une rotation **tous les
12 mois**, et l'équipe est avertie à compter de **30 jours** auparavant. La ligne de registre de chaque formulaire indique l'identifiant de la clé, la date de délivrance et
la période de rotation (365 jours lorsqu'elle est vide).

### Les avertissements

La Fonction lit les balises du secret (`keyId`, `issuedOn`) et les copie dans le registre. Lorsque la date de délivrance plus la
période moins 30 jours est dépassée, elle écrit une ligne de journal de synchronisation **Warning**, une fois par jour au maximum, à 30, 14 et 7 jours avant
l'échéance et chaque jour une fois celle-ci dépassée. Le flux `gcforms-alerts` envoie un courriel à l'équipe d'intégration des programmes. Un secret
sans balise `issuedOn` ne peut pas être daté ; importez donc la clé de nouveau avec `--issued-on`. Il en va de même pour une nouvelle clé (un autre
identifiant de clé que celui enregistré) ajoutée sans la balise : l'ancienne date du registre appartient à l'ancienne clé, la date est donc
traitée comme inconnue, et l'avertissement « API key issue date unknown for form … » est écrit une fois par jour jusqu'à ce que la clé soit
importée avec sa date.

### Les étapes

1. Dans Formulaires GC, ouvrez les Paramètres, Intégration API du formulaire et créez une nouvelle clé. Téléchargez le fichier dans un dossier qui n'est
   **pas** dans un dépôt Git et **pas** synchronisé par OneDrive (pas dans Téléchargements, si ce dossier est synchronisé).
2. Connectez-vous à Azure (`az login`) avec un compte possédant le rôle **key importer** sur le coffre, et définissez
   `KEY_VAULT_URL` à l'adresse du coffre.
3. Exécutez `pnpm gcforms:key:import <path to the file> --issued-on yyyy-mm-dd`, par exemple `pnpm gcforms:key:import C:\Users\you\GCForms\key.json --issued-on 2026-11-25` (la date à laquelle Formulaires GC a délivré la clé ; aujourd'hui si
   omis). La commande :
   1. **refuse** un fichier situé à l'intérieur de toute arborescence Git (le dépôt, un lien vers celui-ci ou un autre dépôt), avant même de
      lire le fichier ;
   2. vérifie le JSON et le format PEM ;
   3. demande un jeton au fournisseur d'identité de Formulaires GC à l'aide de la clé (le seul appel actif, et uniquement dans cette commande) ; si
      cela échoue, rien n'est enregistré et le fichier est conservé ;
   4. crée une nouvelle version du secret `gcforms-key-<formId>` (ou `--secret-name`), avec les balises `formId`, `keyId`,
      `issuedOn` et une expiration 12 mois plus tard ;
   5. supprime le fichier local. Videz la Corbeille ensuite. Si la suppression échoue, la commande le signale et quitte avec le code 2 :
      supprimez le fichier vous-même.
4. Attendez la prochaine exécution (ou appuyez sur **Sync GC Forms now**). Le registre affiche le nouvel identifiant de clé et la date de délivrance, et les
   lignes Warning cessent.

**À vérifier auprès du soutien de Formulaires GC :** la génération d'une nouvelle clé révoque-t-elle immédiatement l'ancienne, et un formulaire peut-il avoir deux clés ?
Les pages publiques ne le précisent pas. Les étapes dépendent de la réponse :

- Si l'ancienne clé **reste valide** : importez la nouvelle clé, attendez qu'une exécution réussisse avec celle-ci, puis supprimez l'ancienne clé dans Formulaires GC.
- Si la génération d'une clé **révoque l'ancienne** : générez et importez coup sur coup. Une exécution qui tombe entre les deux obtient une erreur 401,
  abandonne son jeton, relit le secret et, si la nouvelle version n'y est pas encore, échoue une fois. Cette exécution écrit une ligne de journal Failed
  et envoie une alerte ; l'exécution suivante réussit.

Une erreur 401 ou 403 ne nécessite jamais de redéploiement : la Fonction lit la dernière version du secret à chaque exécution.

## Déploiement

Le code est déployé par le flux de travail GitHub Actions `.github/workflows/deploy-gcforms.yml` (un flux de travail du projet, et non le
`release.yml` du kit) : il effectue les vérifications (`pnpm check:functions`), compile le paquet `dist/main.js`, le compresse en zip avec `host.json` et
`package.json` (le `.funcignore` exclut tout le reste, y compris `dist/tools/`) et le déploie avec la connexion Azure
de l'environnement. La connexion utilise **OIDC** : un justificatif d'identité fédéré sur une inscription d'application de déploiement dotée du
rôle personnalisé **function publisher** sur l'application de fonction uniquement (le rôle de publication seule du modèle ;
Website Contributor si la politique de TC refuse les rôles personnalisés), il n'y a donc aucun secret stocké. Les environnements GitHub `dev`, `test`
et `prod` contiennent les identifiants Azure (identifiant client, identifiant de locataire, identifiant d'abonnement, nom de l'application de fonction) sous forme de variables, et
`test` et `prod` exigent des réviseurs. Le dépôt doit se trouver dans l'organisation TC-Program-Integration. Le flux de travail ne déploie que la branche `main`. Il ne peut pas joindre l'application de fonction privée depuis les exécuteurs hébergés par GitHub : il est bloqué tant qu'un exécuteur sur le réseau de TC n'existe pas (voir [Configuration des accès Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/)) ; d'ici là, déployez comme décrit ci-dessous.

Sans le flux de travail (par exemple lorsque les minutes Actions sont épuisées), déployez depuis le réseau de TC avec l'interface en ligne de commande Azure (Azure CLI),
connecté avec un rôle Contributor sur le groupe de ressources : `pnpm run build` dans `functions/gcforms-sync/`, compressez en zip
`dist/main.js`, `dist/main.js.map`, `host.json` et `package.json` (en conservant le dossier `dist/`), puis exécutez
`az functionapp deployment source config-zip -g <resource group> -n <Function app> --src <zip>`. Cela a fonctionné pour dev le
2026-11-25 ; vérifiez ensuite que `az functionapp function list` affiche bien les quatre minuteurs.

### Empreinte de version

Chaque version construite porte une **empreinte** : 8 chiffres hexadécimaux, un hachage du code source de la Fonction et
du catalogue de réponses qu'elle inclut, si bien que deux déploiements du même code ont la même empreinte. `pnpm build`
l'écrit dans `src/formfile/build-stamp.ts` (`pnpm stamp` ne fait que cela). `pnpm check` ne fait que la vérifier :
`pnpm stamp:check` échoue avec « build stamp is stale: run pnpm stamp » quand le fichier n'est pas à jour, si bien que
l'empreinte du dépôt est toujours celle du code. Le catalogue de réponses qu'elle hache est lu depuis `--catalog <chemin>`,
sinon depuis le paramètre `GCFORMS_ANSWER_CATALOG`, sinon depuis le chemin par défaut du dépôt des flux ; un catalogue
absent produit une erreur qui nomme les deux. La Fonction l'écrit dans la ligne de journal de chaque
exécution (`build`), dans chaque ligne du journal de synchronisation (**Version de la fonction**, `nopspi_build`) et
sur le formulaire de réception à chaque génération (**Généré par la version**, `nopspi_generatorbuild`). L'application
inclut le même fichier : Vérifier le formulaire avertit quand la version publiée a été générée par une autre version,
car les règles du générateur peuvent alors différer de celles de la vérification. Déployez la Fonction et
l'application à partir du même code, puis générez de nouveau.

Pour l'exécuter à la main lors d'un premier essai : `pnpm functions:install`, `pnpm check:functions`, puis `func start` dans
`functions/gcforms-sync/` avec un `local.settings.json` copié depuis l'exemple. Utilisez un coffre d'essai et un formulaire brouillon ; n'utilisez jamais
une véritable soumission dans un fichier.

## Hébergement et coût

Plan : **Flex Consumption**, Canada Central, Node.js 24, instances de 512 Mo, aucune instance toujours prête (`always-ready`), au plus une
instance. Linux Consumption s'arrête à Node 22, Flex est donc le plan qui exécute Node 24. Une seule identité managée attribuée par l'utilisateur
gère Key Vault, Storage et Dataverse.

| Élément | Chiffre |
|---|---|
| Allocation gratuite (Flex Consumption, à la demande) | 100 000 Go-s et 250 000 exécutions par mois, **par abonnement** |
| Exécutions du minuteur toutes les 15 minutes | 96 par jour, environ 2 880 par mois |
| Une exécution d'environ 10 secondes sur une instance de 512 Mo | 0,5 Go × 10 s = 5 Go-s |
| Total pour le minuteur | environ 2 880 exécutions et 14 400 Go-s : à l'intérieur de l'allocation (environ 14 % des Go-s) |
| Exécutions manuelles | peu nombreuses ; comptées de la même façon |

Ainsi, la Fonction coûte environ **0 $** tant que l'allocation de l'abonnement n'est pas utilisée par d'autres applications Flex. L'allocation est partagée par
toutes les applications de l'abonnement : si une autre équipe l'utilise, la marge diminue. Les postes qui ne sont pas gratuits : le compte de stockage
(quelques cents), les opérations Key Vault (quelques milliers par mois, quelques cents) et Application Insights (le volume de
données est faible, puisque la journalisation est à Warning avec une ligne par exécution). Une exécution de plus de 10 secondes fait croître les Go-s linéairement :
à 60 secondes, cela représenterait environ 86 400 Go-s, toujours sous l'allocation.

Sources (vérifiez les tarifs actuels avant de vous y fier) :

- Tarification Azure Functions : `https://azure.microsoft.com/pricing/details/functions/`
- Hébergement sous le plan Flex Consumption : `https://learn.microsoft.com/azure/azure-functions/flex-consumption-plan`
- Estimation des coûts basés sur la consommation : `https://learn.microsoft.com/azure/azure-functions/functions-consumption-costs`
- Langages pris en charge (Node 24) : `https://learn.microsoft.com/azure/azure-functions/supported-languages`

## Vérifications

`pnpm check:functions` exécute ESLint (avec un commentaire de documentation sur chaque fonction), `tsc`, les tests avec un seuil de couverture de 90 %
(instructions, lignes, fonctions) et de 85 % (branches), et la compilation ; aucun test n'appelle Azure, Formulaires GC ni Dataverse. Un test racine
(`test/unit/gcforms-names.test.ts`) échoue lorsqu'un nom de table, de colonne ou de choix dans la Fonction diverge du schéma. Un
test du paquet fait échouer tout fichier dépassant 175 lignes.
