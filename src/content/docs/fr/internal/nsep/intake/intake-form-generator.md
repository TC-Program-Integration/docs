---
title: "Générateur du formulaire de réception (lettre d'intention dans Formulaires GC)"
sidebar:
  label: "Générateur de formulaire"
---

> **Pour :** les administrateurs NSEP qui modifient la lettre d'intention, et l'équipe d'intégration des programmes qui exécute la Fonction.
> **Résultat :** le formulaire est conservé sous forme de données dans l'application NSEP, la Fonction génère le fichier de formulaire Formulaires GC à partir de celles-ci, et un administrateur
> importe ce fichier dans Formulaires GC. La Fonction vérifie ensuite le formulaire importé par rapport aux données.

Le formulaire n'est plus construit à la main dans Formulaires GC. Ses questions, pages, options et itinéraires sont des lignes dans cinq tables Dataverse.
Une modification dans l'application NSEP devient un nouveau fichier de formulaire, afin que les identifiants d'élément demeurent stables et que le formulaire Formulaires GC concorde avec les données.

## Les tables

| Table | Ce qu'est une ligne |
|---|---|
| `nopspi_intakeform` | Le formulaire : ses titres et textes, son statut, sa version, le fichier généré, le dernier identifiant d'élément attribué, et le plan d'enregistrement et l'empreinte de sa dernière version |
| `nopspi_intakepage` | Une page du formulaire, avec son identifiant de groupe Formulaires GC, sa page suivante et son indicateur Brouillon |
| `nopspi_intakequestion` | Une question : son type, son identifiant d'élément, son numéro de réponse (quelle réponse de la réception elle remplit) et sa page |
| `nopspi_intakechoice` | Une option d'une question à boutons radio ou liste déroulante, à une position fixe |
| `nopspi_intakeroute` | Un itinéraire : l'option qui dirige le répondant d'une page à une autre |

Le schéma se trouve dans `schema/intake/` ; la référence des tables est dans [Modèle de données](/docs/fr/internal/nsep/foundation/data-model/), section « Formulaire de réception ».

### Valeurs des choix

Dataverse stocke chaque choix sous la forme 897630000 plus sa position. La Fonction lit les valeurs stockées, elle utilise donc ces nombres.
N'utilisez pas les positions 0 à 6 dans du code ou dans un flux.

| Statut (`nopspi_status`) | Valeur |
|---|---|
| Draft (Brouillon) | 897630000 |
| Generation requested (Génération demandée) | 897630001 |
| Generated (Généré) | 897630002 |
| Verified in GC Forms (Vérifié dans Formulaires GC) | 897630003 |
| Does not match GC Forms (Ne correspond pas à Formulaires GC) | 897630004 |
| Failed (En échec) | 897630005 |
| Verification requested (Vérification demandée) | 897630006 |
| Changed since last generation (Modifiée depuis la dernière génération) | 897630007 |

| Type de question (`nopspi_kind`) | Valeur |
|---|---|
| Short answer (Réponse courte) | 897630000 |
| Long answer (Réponse longue) | 897630001 |
| Radio buttons (Boutons radio) | 897630002 |
| Drop-down (Liste déroulante) | 897630003 |
| Number (Nombre) | 897630004 |
| Date | 897630005 |
| File upload (Téléversement de fichier) | 897630006 |

## Pages et itinéraires, en mots simples

Un formulaire Formulaires GC est une suite de pages. Après chaque page, Formulaires GC décide quelle page vient ensuite :

- **Page suivante (`Next page`).** Par défaut, le formulaire passe à la page de l'itinéraire sans réponse de la page (sa page suivante par défaut ; la colonne **Next page** de la page est en voie d'abandon). La dernière page a
  **Last page: goes to the review page** réglé à Yes plutôt : le répondant vérifie alors ses réponses et soumet.
- **Itinéraires (`Routes`).** Un itinéraire envoie le répondant vers une autre page selon une réponse. Par exemple, *Si « What is the
  request for? » vaut Change, aller à Change* n'affiche les questions de modification qu'aux personnes ayant choisi Change. Seules les questions à boutons radio
  et les listes déroulantes peuvent avoir des itinéraires, et une seule question par page. Elle peut être n'importe où sur sa page :
  chaque question d'une page s'affiche pour tous, et Formulaires GC choisit la page suivante d'après cette réponse quand le répondant quitte la page.
- **Page de sortie (`Exit page`).** Une page dont **Exit page** est réglé à Yes termine le formulaire pour un répondant
  qui ne peut pas continuer, par exemple *Si « Will the applicant be the operator? » vaut No, aller à « Votre demande ne
  peut pas continuer »*. Formulaires GC affiche son nom avec un moyen de revenir au début et son **texte de page**, et
  rien n'est envoyé : aucune demande n'est créée. Elle n'a ni questions, ni page suivante, ni itinéraires, et seul un itinéraire selon une réponse
  peut y mener (Formulaires GC refuse une page de sortie sur le seul chemin vers la page d'examen). Elle peut se placer
  après la dernière page dans l'ordre ; la dernière page qui n'est pas une page de sortie mène à l'examen.
- **Texte de la page.** Toute page peut avoir un **Page text (EN)** et un **Page text (FR)** : un paragraphe affiché en
  haut de la page, écrit comme un élément « texte de page » de Formulaires GC. Sur une page de sortie, il explique
  pourquoi le répondant ne peut pas continuer et quoi faire. Son identifiant d'élément (**GC Forms text element ID**)
  est donné une seule fois à la génération, comme celui d'une question.
  La placer en dernier se lit mieux.
- **Toute autre réponse.** Un itinéraire sans réponse (« toute autre réponse va à ») envoie chaque réponse qui n'a pas son propre
  itinéraire. Le modèle du responsable : diriger **Autre** vers une page de détails dont la page suivante est la page Y, et envoyer
  toute autre réponse directement à la page Y. Le générateur l'écrit comme le « catch-all » de Formulaires GC (`<id d'élément>.catch-all`).
- **Les pages sautées par un itinéraire ne sont pas affichées.** Leurs questions demeurent sans réponse, de sorte que le flux de réception les traite comme non posées.
- **La position est la liste, pas le parcours.** Chaque page a sa propre position, y compris les pages sautées : c'est l'ordre des
  pages dans l'application et dans le fichier, et la position 0 est la page de départ. La page suivante et les itinéraires décident
  du parcours. Numérotez les pages pour que la liste se lise comme le formulaire, chaque page de branche juste après la page qui y
  mène. Un itinéraire qui revient à la première page est refusé.

:::caution
Le flux de réception lit une réponse à boutons radio ou liste déroulante par son **libellé**, en anglais ou en français, au moyen des listes de libellés dans
`flows/lib/intake_gcforms/` et `flows/lib/intake/`. Lorsque vous renommez une option ou en ajoutez une, mettez à jour cette liste dans la
même modification. Sinon, le flux ne reconnaît pas la réponse et le champ de la demande reste vide.
:::

Dans l'application NSEP, le formulaire d'une page affiche sa **Next page** et une grille de ses itinéraires (la réponse et la page vers laquelle elle mène).
Le menu **Related** (Associés) comprend **Routes from this page**, **Routes to this page** et **Pages that lead here**. Le champ
**Summary** d'un itinéraire est une phrase à l'intention de l'équipe ; Formulaires GC ne l'affiche pas, et le générateur ne le lit pas.

## Modifier le formulaire sans risque

- **Vérifier le formulaire**, sur le formulaire de réception (et sur la liste des formulaires de réception), applique les règles du
  générateur à la conception et liste ce qui empêche une génération; chaque problème ouvre la question ou la page qu'il nomme. Rien
  n'est écrit. Il dit aussi si la version publiée correspond encore à la conception, et nomme les pages et questions modifiées
  (jusqu'à 10) : « La version 18 est publiée. Depuis : 2 éléments modifiés (Eligibility, Comments), 1 ajouté. Générez une
  nouvelle version pour les publier. » Les options et les itinéraires sont seulement comptés. Il avertit quand cette version a été générée par une autre version de la Fonction que celle de
  l'application (leurs règles peuvent différer) : déployez les deux à partir du même code et générez de nouveau.
- **Messages des problèmes.** Chaque problème a un code (par exemple `PAGE_NO_NEXT`), les enregistrements qu'il concerne
  (sa page, sa question, son option ou son itinéraire, par identifiant de ligne) et les valeurs que son message nomme. Une
  seule table donne à chaque code son texte anglais et son texte français (`shared/intake-model/formfile/messages*.ts`) ;
  un code sans texte dans les deux langues est refusé par le compilateur. La Fonction écrit le texte anglais dans la colonne
  Problème. Vérifier le formulaire, les bannières et la fenêtre Générer le fichier affichent le français à un utilisateur
  francophone ; les noms des pages et des questions restent tels qu'ils sont écrits. Un problème ouvre son enregistrement par
  identifiant : la question qu'il nomme, sinon sa page. Un problème d'itinéraire n'est listé que dans Vérifier le formulaire,
  et non dans la bannière d'une page.
- **Bannières.** Une question ou une page affiche ses propres problèmes dans une bannière jaune à l'ouverture et après chaque
  enregistrement. L'enregistrement n'est jamais bloqué : une page se construit par étapes.
- **Pages en brouillon.** Mettez **Brouillon (non publiée)** à Oui sur une page en construction : elle est vérifiée (ses problèmes sont
  listés à part dans Vérifier le formulaire) mais exclue du fichier généré et de la vérification après l'importation. Une page publiée
  ne peut pas mener à une page en brouillon. Mettez Non quand elle est prête.
- **Désactivez** une page, une question, une option ou un itinéraire pour le retirer entièrement du formulaire : le générateur, la
  vérification après l'importation et Vérifier le formulaire ne lisent que les lignes actives.
- **Réordonner.** **Réordonner les pages** sur le formulaire de réception et **Réordonner les questions** sur une page ouvrent
  la liste des lignes actives dans l'ordre du formulaire, chacune avec **Monter** et **Descendre** ; chaque déplacement est
  enregistré aussitôt. Un déplacement échange les positions de deux voisines ; quand deux lignes ont la même position, ou
  qu'une n'en a pas, il les numérote toutes de nouveau 10, 20, 30... Les boutons sont sur le formulaire, pas sur la grille
  (l'outil Command Buttons n'a pas d'emplacement de sous-grille) ; les grilles s'actualisent à la fermeture de la fenêtre.
- **Le statut dit vrai.** Quand une page, une question, une option ou un itinéraire d'un formulaire Généré ou Vérifié est ajouté ou
  modifié, quatre flux (NSEP Intake page / question / option / route changed) passent le formulaire à **Modifiée depuis la dernière
  génération**. Les écritures du générateur (identifiants d'élément et de groupe) ne sont pas surveillées. Une suppression est repérée
  par l'empreinte enregistrée avec chaque version, que Vérifier le formulaire compare.

## La carte du formulaire

**Carte du formulaire**, dans la navigation de l'application sous Formulaires de réception, dessine un formulaire de
réception (ouverte à quiconque peut lire les formulaires de réception; elle n'écrit rien) :

- **La carte.** Une boîte par page dans l'ordre du formulaire, puis **Examen et envoi**. Les flèches montrent chaque
  itinéraire, avec sa réponse (l'itinéraire sans réponse est la page suivante par défaut de la page ; une réponse longue est
  coupée, en entier au survol), et chaque itinéraire « toute autre réponse » (pointillé). Une page en brouillon est grise à bordure pointillée; une page
  de sortie a une bordure à petits points; une page qui a des problèmes a une bordure rouge et en donne le nombre. Sélectionnez une page pour l'ouvrir.
- **Aperçu du parcours.** Parcourez une à une les pages qu'obtient un répondant avec **Page précédente** et
  **Page suivante** (« Page 2 sur 8 ») : chaque page montre ses questions, les obligatoires marquées. Sur une page
  qui a une question qui oriente le parcours, choisissez une réponse (la première option tant qu'aucune n'est choisie)
  pour changer le parcours. Sous la page, l'aperçu indique si le parcours atteint la page d'examen, se termine sur
  une page de sortie, s'arrête sur une page qui ne mène nulle part ou revient à une page déjà vue. Sélectionnez une question pour l'ouvrir. Le parcours est
  mis en évidence sur la carte, et la page affichée a un contour plus marqué.

Les flèches qui sautent des pages descendent le long de la carte, chacune dans son couloir : les plus courtes plus près
des pages, et chacune part du côté de sa page, de sorte qu'elles ne se croisent pas. Leurs réponses sont écrites le
long de leur propre couloir.

La carte lit les mêmes lignes actives et applique les propres règles d'orientation du générateur, comme Vérifier le
formulaire : ce qu'elle montre est ce que fait le fichier généré.

## Où va chaque réponse

Chaque question, sauf un téléversement de fichier, a un **numéro de réponse** : quelle réponse de la réception elle remplit. Les
réponses que la réception connaît sont listées dans `flows/lib/intake/answer_catalog.json` (numéro de réponse, clé des réponses de la
réception, table et colonne où la réponse est stockée (la demande, ou l'admissibilité de la demande pour les réponses 41 à 72, que le catalogue donne sous `table`), ou logique propre à la réception, et types de question acceptés). Les tests des flux le comparent au
flux, et le générateur et Vérifier le formulaire le lisent : une question sans numéro de réponse, avec un numéro inconnu ou du mauvais
type empêche une génération, de sorte qu'aucune réponse publiée ne serait perdue. Un téléversement n'a pas de numéro de réponse;
son **Genre de document** dit ce qu'il contient, et chaque génération l'inscrit au registre Formulaires GC, pour que la
synchronisation classe les fichiers reçus par genre (sans genre : Autre). Seul un téléversement prend un genre de document.

La carte ne conserve que les identifiants d'élément de la version actuelle et de la version précédente. Si elle dépasse
2 000 caractères, la génération s'arrête avec une erreur. Le fichier est déjà écrit à ce moment-là : le statut devient
**Failed** et la version n'est pas enregistrée, comme dans les étapes ci-dessous.

À la génération, la Fonction écrit un **plan d'enregistrement** sur le formulaire de réception : l'élément Formulaires GC d'où chaque
numéro de réponse est lu. Le flux de réception GC Forms le lit, donc une réponse est toujours lue dans l'élément que lui donne le
formulaire publié (`ELEMENT_IDS` dans `flows/lib/intake_gcforms/settings.py` ne sert que de solution de repli).

Pour ajouter une question dont la réception ne connaît pas encore la réponse : ajoutez une colonne à la demande (schéma), une entrée au
catalogue et sa correspondance dans le flux de réception, dans une même demande de tirage; donnez ensuite ce numéro de réponse à la question.

## Comment un administrateur l'utilise

1. Modifiez les pages, questions, options ou itinéraires dans l'application **NSEP**, sous **Intake forms**. Construisez une nouvelle
   page en brouillon, et utilisez **Vérifier le formulaire** jusqu'à ce qu'il indique que le formulaire est prêt.
2. Passez le statut du formulaire à **Generation requested**.
3. Le minuteur de génération s'exécute chaque minute. Il vérifie le formulaire, attribue tout nouvel identifiant d'élément (aucun identifiant n'est réutilisé) et écrit
   le fichier dans **Form file**, nommé `nsep-intake-v<version>.json`. Le statut, la version (augmentée de un) et **Generated on**
   sont écrits en une seule mise à jour finale, si bien qu'un échec ne revendique jamais une version qui n'a pas été
   enregistrée. Le champ **Last element ID** est enregistré sur le formulaire. Si une étape échoue après l'écriture du
   fichier, le statut devient **Failed** et **Problem** indique que la version n'a pas été enregistrée : générez de nouveau,
   et le même nom de version est réécrit.
4. Si la vérification échoue (par exemple, un identifiant de page est réutilisé ou un itinéraire ne mène nulle part), le statut devient **Failed** et
   **Problem** indique ce qu'il faut corriger. Aucun fichier n'est écrit.
5. Téléchargez le fichier depuis **Form file** et chargez-le dans Formulaires GC. Les importations sont manuelles : l'API de Formulaires GC est en lecture seule pour les
   formulaires. Pour le formulaire publié, ouvrez-le, choisissez **Publié** (*Published*), **Modifier le formulaire** (*Edit form*), **Téléverser un fichier** (*Upload file*) puis le fichier JSON : cela
   crée un brouillon du même formulaire (même identifiant de formulaire, de sorte que la clé d'API et la ligne du registre continuent de s'appliquer). **Ouvrir un fichier de formulaire** (*Open a form file*)
   sur la page de démarrage créerait plutôt un nouveau formulaire. Publiez ensuite (catégorie **Prêt pour l'utilisation publique**, type `AGREE`).

   La déclaration de confidentialité provient des colonnes **Privacy statement (EN)** et **(FR)** du formulaire ; la vérification refuse un formulaire
   sans les deux, car Formulaires GC ne publie pas sans elle. Le titre de la première page est le nom de cette page ; les pages d'examen et de
   confirmation s'intitulent Review / Examen et confirmation et Confirmation.

   :::caution
   Si vous modifiez le brouillon à la main dans Formulaires GC, l'éditeur ne l'enregistre que lorsque vous passez à une autre page de l'éditeur (par
   exemple **Tester**), et non au fil de la frappe : passez à une autre page avant de publier, sinon la version publiée conserve l'ancien
   texte. Une modification manuelle est également perdue lors de la prochaine importation : apportez plutôt la modification dans les données.
   :::

6. Passez le statut à **Verification requested**. Le minuteur de vérification (`gcformsVerifyTimer`, chaque minute) lit le modèle que Formulaires GC
   détient pour le formulaire, le compare avec les données et définit **Verified in GC Forms** ou **Does not match GC Forms**,
   avec la date de vérification. Si la vérification ne peut pas s'exécuter, le statut devient **Failed** et **Problem** l'indique.

La colonne **Form file** et les autres colonnes se trouvent sur la page principale du formulaire dans l'application NSEP. L'entrée de navigation
**Intake forms** se trouve dans l'application NSEP.

## Le concepteur du formulaire

**Concepteur du formulaire**, un bouton du formulaire de réception, ouvre la liste de publication : les cinq étapes de
la section [Comment un administrateur l'utilise](#comment-un-administrateur-lutilise), dans l'ordre. Chaque étape indique
si elle est faite, à faire ou bloquée, donne la raison et son action. Le concepteur ne modifie rien lui-même ; chaque
action ouvre l'outil qui fait le travail.

| Étape | Faite quand, ou à faire quand | Action |
|---|---|---|
| 1. Vérifier le formulaire | Faite quand aucun problème n'empêche la génération ; à faire tant qu'il reste des problèmes, avec leur nombre | Ouvrir Vérifier le formulaire |
| 2. Générer le fichier | Bloquée tant que Vérifier le formulaire signale des problèmes ; à faire s'il n'existe aucune version ou si des éléments ont changé depuis la version publiée ; faite quand la version publiée correspond à la conception | Générer |
| 3. Télécharger le fichier | Bloquée tant qu'aucune version n'existe ; à faire ensuite | Télécharger le fichier |
| 4. Téléverser et publier dans Formulaires GC | Bloquée tant qu'aucune version n'existe ; faite quand le statut est Vérifié dans Formulaires GC ; sinon à faire, avec ses instructions | Ouvrir le concepteur de Formulaires GC |
| 5. Vérifier dans Formulaires GC | Bloquée tant qu'aucune version n'existe ; faite quand le statut est Vérifié dans Formulaires GC ; sinon à faire après la publication | Vérifier dans Formulaires GC |

La page affiche chaque état en texte (Fait, À faire, Bloqué) avec la raison à côté. Un formulaire qui n'est pas encore
enregistré, ou qui n'a pas de page, affiche un message à la place de la liste. Sous **Autres outils**, la page ouvre aussi
la [Carte du formulaire](#la-carte-du-formulaire) et **Réordonner les pages** pour le formulaire (voir
[Modifier le formulaire sans risque](#modifier-le-formulaire-sans-risque)).

## La Fonction

- Le minuteur `gcformsGenerateTimer` exécute la génération chaque minute (`GCFORMS_REQUESTS_SCHEDULE`). Il traite chaque formulaire ayant le statut Generation requested. Un formulaire en échec n'arrête pas les autres.
- Le code se trouve dans `functions/gcforms-sync/src/formfile/`. Les règles se trouvent dans `validate.ts` et `validate-routes.ts`.
- La Fonction se connecte avec l'identité managée `id-nsep-gcforms-dev`. En développement, elle nécessite un utilisateur d'application dans Dataverse
  (par l'identifiant client de l'identité) doté du rôle **NSEP Intake Generator (dev)**. Ce rôle dispose des privilèges Lecture et
  Écriture sur les cinq tables de réception et rien d'autre. Il doit également être membre du profil de sécurité de champ **NSEP GC Forms
  Answers**, qui couvre la colonne sécurisée des réponses de la table des soumissions.

### Règles appliquées par la vérification

- Chaque page possède un identifiant de groupe Formulaires GC, utilisé une seule fois. La première page est la page de démarrage de Formulaires GC, elle utilise donc `start`.
  `review` et `end` sont réservés à Formulaires GC.
- Chaque question possède un identifiant d'élément, attribué une seule fois, et les identifiants d'un formulaire ne sont jamais réutilisés.
- Les questions à boutons radio et listes déroulantes ont au moins deux options, aux positions 0 à n-1.
- Chaque page qui n'est pas une page de sortie a un itinéraire sans réponse (sa page suivante par défaut) qui mène à une page existante, la dernière page mène à `review`, et chaque page est atteignable.
- Une page de sortie n'a ni questions, ni page suivante, ni itinéraires, ni examen, et seul un itinéraire selon une
  réponse y mène.
- Un texte de page est dans les deux langues. La vérification auprès de Formulaires GC vérifie aussi chaque élément
  texte de page et son texte anglais.
- Les itinéraires proviennent uniquement des options de questions à boutons radio et listes déroulantes; chaque option a un
  itinéraire, ou la page a un itinéraire « toute autre réponse » (un seul, sur une page qui a une question à boutons radio ou une liste déroulante).
- Chaque réponse courte ou longue a une limite de caractères (`limits.ts`).
- Chaque question, sauf un fichier, a un numéro de réponse que la réception connaît, d'un type qu'il accepte (`validate-answers.ts`).
- Deux pages, ou deux questions d'une même page, n'ont jamais la même position; deux questions n'ont jamais le même numéro de
  réponse; aucune page ne ramène à la première (`validate-positions.ts`).
- Une page publiée ne mène pas à une page en brouillon (`design-scope.ts`).

### Limites et formats

La **limite de caractères** d'une question (`nopspi_maxlength`) est le maximum qu'un demandeur peut saisir :
Formulaires GC refuse d'envoyer le formulaire tant qu'une réponse est plus longue, et le générateur termine le texte
d'aide par cette limite (« Maximum 200 characters. » / « 200 caractères au maximum. »). Fixez-la à la longueur de la
colonne où va la réponse (par exemple 200 pour le nom de la personne-ressource, 50 pour le téléphone, 4 000 pour les
réponses longues). Pour un nombre, c'est le nombre maximal de chiffres (6 pour l'ID TC).

Le **format de la réponse** d'une réponse courte (`nopspi_format`) fait vérifier la réponse par Formulaires GC avant
l'envoi : Adresse courriel ou Numéro de téléphone. La vérification du téléphone de Formulaires GC n'accepte que les
numéros nord-américains : le PNES laisse donc le téléphone sans format (des exploitants étrangers répondent aussi).

Les clés du fichier sont celles que Formulaires GC valide (`validation.maxLength`, `validation.type`, et `maxDigits`
pour un nombre). La vérification après l'importation signale un élément dont Formulaires GC n'a pas gardé la limite ou
le format.

Ce que le formulaire bloque et ce que la réception signale :

| Bloqué par Formulaires GC, avant l'envoi | Signalé après l'envoi (problèmes de réception, accusé de réception) |
| --- | --- |
| Une réponse obligatoire laissée vide | Exploitant, commanditaire ou type d'aéronef introuvable, ou trouvé plus d'une fois |
| Une réponse plus longue que sa limite | Une date demandée qui n'est pas après aujourd'hui |
| Un courriel de la personne-ressource qui n'est pas une adresse | Un dispositif différent du simulateur au dossier |
| Un nombre avec plus de chiffres que permis | Un document mis en quarantaine ou dont l'intégrité a échoué |

Le flux de réception coupe encore une réponse texte plus longue que sa colonne et la signale (« Commentaires coupé à
10000 caractères »), pour une demande par courriel ou un ancien formulaire sans limites ; sinon, Dataverse refuserait
la demande.

## État en développement

- Le formulaire approuvé (**NSEP Letter of Intent / Lettre d'intention du NSEP**) est chargé en dev. Après la version 18
  (7 pages, 34 questions, 38 options, 7 itinéraires le 2026-12-09) et la version 19 (40 éléments, téléversement du
  formulaire de recouvrement des coûts signé, publiée dans Formulaires GC version 22 et vérifiée le 2026-12-11), la
  version 20 (12 pages, 81 éléments, 104 options — ajout des cinq pages d'admissibilité initiale sur la branche
  **Nouveau simulateur** selon la décision 39, empreinte `443d6820`) a été générée le 2026-12-14, importée et publiée
  dans Formulaires GC (version 23 de Formulaires GC), **Vérifiée dans Formulaires GC** et testée de bout en bout sur
  la branche **Nouveau simulateur**.
- La génération s'est exécutée le 2026-11-18 : la version 1 est générée, avec 34 éléments et les groupes `start`, `review` et `end`.
- L'application NSEP affiche **Intake forms** dans sa navigation, et le formulaire principal affiche le fichier et les colonnes de statut. Les deux
  ont été publiés le 2026-11-18.
- La vérification s'est exécutée le 2026-11-19 : le formulaire est **Verified in GC Forms**, concordant avec le modèle que Formulaires GC détient pour lui.

## Points en suspens

- **Formulaires structurés en dev.** Jusqu'au 2026-11-26, le formulaire principal de la question de réception n'affichait que le texte anglais,
  si bien qu'un administrateur ne pouvait pas modifier une question dans l'application. Il a été structuré en dev ce jour-là :
  - une section Question : le texte et l'aide, en anglais et en français ;
  - une section Placement : formulaire, page, position, type, obligatoire, identifiant d'élément et numéro de réponse (tous deux en lecture seule), ainsi que Genre de document (`nopspi_documentkind`), Limite de caractères (`nopspi_maxlength`) et Format de la réponse (`nopspi_format`).

  Comme la propre mise en page du formulaire de réception, il vit en dev, pas dans le dépôt : il parvient en test et en production avec la solution NSEP exportée de dev.

  Le même jour, le menu **Related** de la page a reçu des libellés distincts, également en dev. Il affichait auparavant « Intake routes » deux fois,
  puisqu'un itinéraire pointe deux fois vers une page (`From page` et `To page`). Les libellés sont désormais :
  - **Routes from this page** ;
  - **Routes to this page** ;
  - **Pages that lead here**, pour le lien `Next page`.

  Le langage de schéma ne peut pas encore définir ces libellés.

  Également en dev, depuis le même jour (le tout emporté par l'exportation de la solution) :
  - les formulaires de page et d'itinéraire, structurés comme décrit dans « Pages et itinéraires, en mots simples » ;
  - les listes d'itinéraires, qui affichent maintenant la page, la réponse et l'endroit où elle mène ;
  - les noms d'itinéraires, réécrits sous forme de phrases.
- **Chaque importation constitue une nouvelle version de Formulaires GC.** Le formulaire de dev a atteint la version 7 de Formulaires GC le 2026-11-26 (version 6 de NSEP) : un
  téléversement de répétition du fichier inchangé, la modification de démonstration et son retour en arrière.

- **Tables de la Fonction.** Le rôle de réception dispose de l'accès complet (étendue Organisation) sur les quatre tables utilisées par la Fonction : le registre
  Formulaires GC (`nopspi_gcformsform`), les soumissions Formulaires GC, le journal de synchronisation et les documents de demande. Sans la lecture du registre,
  la vérification échoue avec une erreur 403. La table `cr161_gcformsubmission` n'est pas accordée.
- **Nouveau statut dans l'application.** Un nouveau choix ne s'affiche dans l'application qu'après la publication des personnalisations. Publiez toutes les
  personnalisations après une modification de schéma touchant un choix.
- **Vérification d'importation.** Le rôle `Key Vault Secrets User` pour l'identité a été accordé par une demande à l'équipe infonuagique. La clé du formulaire
  de dev est stockée sous le nom `gcforms-key-<form id>`, et sa ligne de registre la relie au formulaire de réception. La vérification
  elle-même n'est pas encore vérifiée par rapport à un véritable modèle de Formulaires GC : confirmez-la lors de la première exécution.
- **Minuteurs de synchronisation et de demandes.** Ils obtenaient une erreur 403 sur la table du journal de synchronisation jusqu'au 2026-11-19 ; le rôle dispose désormais de l'accès complet dessus, et le
  minuteur de demandes ne consigne plus d'erreurs.
- **Privilèges par défaut sur le rôle.** Un nouveau rôle dans cet environnement comportait neuf privilèges par défaut (lectures SharePoint et de
  plugiciels, ainsi qu'écriture et création SharePoint). Ils ne sont pas nécessaires et doivent être retirés.
- **Sécurité de la colonne des réponses.** `nopspi_answers` sur la table des soumissions est une colonne sécurisée. L'utilisateur d'application doit être
  membre du profil de sécurité de champ **NSEP GC Forms Answers** (création, lecture et mise à jour sur cette colonne). Sans cela, la
  création dans la table intermédiaire renvoie 403 (`POST nopspi_gcformssubmissions`), même si le rôle dispose de l'accès complet sur la table.
  L'appartenance a été ajoutée en dev le 2026-11-19, et une synchronisation manuelle a ensuite reçu et confirmé la soumission d'essai sans
  aucune erreur. Toute autre entité qui lit les réponses (par exemple un flux ou une personne) a également besoin du profil.
- **Test et production.** Les mêmes étapes (utilisateur d'application, rôle, appartenance au profil de sécurité de champ, navigation, colonnes,
  rôle Key Vault, clé et ligne de registre) doivent y être effectuées. Le rôle ne figure pas encore dans la solution NSEP, il ne sera donc pas déployé
  avec l'application.

## Pièges rencontrés le 2026-11-19

Les premières soumissions réelles ont échoué trois fois dans le flux de réception, chacune à une étape différente. Chaque problème est corrigé dans le code.

- **Déployé avant les identifiants.** Le flux en dev avait été construit avant que les identifiants d'élément ne soient renseignés, si bien qu'il lisait chaque
  réponse par une clé vide (`Parse_answers?['']`). Une fois les identifiants validés, le flux a dû être poussé de nouveau ; le
  symptôme est « property '' cannot be selected ».
- **Questions qui ne sont pas toujours posées.** Les questions de modification (éléments 65 et 95 à 98) ne s'affichent que lorsque le
  type de demande est Change, si bien que toutes les autres soumissions n'ont aucune réponse pour elles. Une recherche Oui/Non avec une réponse manquante a échoué ;
  `yes_no` dans `questions.py` renvoie désormais `null` lorsque la réponse est vide, afin que la demande ne prétende pas « Non » pour une question
  qui n'a pas été posée.
- **Une colonne de recherche dans une clé alternative.** Dans une URL de clé, une colonne de recherche est désignée par sa propriété de valeur : la clé du document de demande
  est `_nopspi_submissionid_value=…,nopspi_attachmentid='…'`. Le nom simple `nopspi_submissionid=…` est refusé avec une erreur
  400. Cela ne s'est manifesté que lors de la première soumission avec fichiers (2026-11-19).
- **Un nombre n'est pas vide.** La vérification de priorité utilisait `empty()` sur le numéro de choix, qui n'accepte que le texte, les tableaux
  et les objets. Elle utilise maintenant `is_blank` (partagé avec le flux de réception par courriel).
- **Une variable ne peut pas se lire elle-même.** Dataverse a refusé d'enregistrer le flux de réception par courriel parce que `Set_word_field` définissait
  `Word_fields` à partir d'une expression qui lisait `Word_fields`. Le nouvel objet est d'abord composé (`New_word_fields`) et la
  variable est définie à partir de cette sortie.

- **Une insertion/mise à jour (upsert) sans identifiant de ligne.** L'écriture avec création seule d'une ligne de document est un PATCH d'upsert, et Dataverse peut répondre
  sans l'en-tête `OData-EntityId` même si la ligne a été créée. Cela faisait auparavant échouer l'exécution (« the new row has no id »),
  et seule l'exécution suivante rattrapait l'état. Une réponse sans en-tête signifie désormais « existe déjà », et l'étape du fichier relit la ligne par
  sa clé (`createOnly` dans `client.ts`, `storeOne` dans `attachments-sync.ts`).
- **Les fichiers très petits sont mis en quarantaine par Formulaires GC.** Lors des essais en dev (2026-11-20), les fichiers de 25, 46 et 70 octets sont
  revenus avec `isPotentiallyMalicious` à vrai, si bien qu'ils ont été mis en quarantaine et que les anomalies de réception de la demande l'ont indiqué. Un
  PDF de 193 octets, un fichier Word de 887 octets et un fichier texte de 2,8 Ko ont été enregistrés. La cause se situe du côté de Formulaires GC et le seuil est
  inconnu ; les documents réels sont nettement plus volumineux.

Les soumissions d'essai sont devenues les demandes NSEP-01002 à NSEP-01007 en dev avec leurs lignes intermédiaires passées à Processed. Les fichiers qui
ont été enregistrés ont été relus depuis Dataverse avec le même MD5 que les originaux (PDF, Word et texte).

## Pièges rencontrés le 2026-11-18

- Une clé d'objet numérique de `897630000` était écrite par le regroupement (bundler) sous la forme `89763e4`, soit une chaîne différente, de sorte qu'une recherche ne
  correspondait jamais. Utilisez un `Map` pour les clés numériques (`read-design.ts`).
- Le bloc catch du minuteur définissait **Failed** avec un message générique. Il consigne désormais le texte de l'erreur dans le journal de la Fonction
  (`runGenerationRequests`).
- Un nouveau rôle de sécurité Dataverse est copié dans chaque division sous forme de rôle enfant. Les copies ne peuvent pas être supprimées une à une ;
  elles disparaissent lorsque le rôle parent est supprimé.
- Le centre d'administration Power Platform et la page des rôles de sécurité de l'application NSEP ne permettaient pas la modification des privilèges pour ce
  compte. La modification a été effectuée dans l'éditeur de rôles du centre d'administration.
- Après un déploiement, l'instance de travail précédente peut encore s'exécuter une fois. Vérifiez l'heure du déploiement avant d'interpréter un échec.
