---
title: "La page Horaire (calendrier)"
sidebar:
  label: "Page Horaire"
---

> **Pour :** le responsable NSEP, les évaluateurs et l'équipe Program Integration. **Résultat :** un écran unique où l'équipe voit
> qui évalue quel simulateur et quand, à côté des vacances, des jours fériés et des réunions, et où les planificateurs modifient le
> plan. **Rien n'est enregistré tant que personne n'appuie sur Enregistrer les modifications du plan** : chaque modification est un brouillon visible par tous les planificateurs.

## Ce qu'elle affiche

La page lit les **entrées d'horaire** (`nopspi_scheduleentry`) qui touchent les jours à l'écran, avec l'**évaluation**
à laquelle chacune appartient (`nopspi_evaluation` : étape, jours de déplacement, simulateur). Les entrées annulées ne sont pas affichées.
L'interface utilise une disposition claire à deux niveaux :
- **En-tête de commandes (`ScheduleHeader`)** : navigation par date (`<`, `Aujourd'hui`, `>`), libellé de la plage de dates (un bouton : il ouvre le **sélecteur de date**), sélecteur de disposition (**Calendrier**, **Équipe**, **Liste**), sélecteur de résolution (**Mois**, **Semaine**, **Jour**), bouton bascule **Filtres** avec pastille, bouton bascule du tiroir **Personne requise**, et bouton principal **Nouvelle entrée**.
- **Menu contextuel des filtres (`FilterBar` dans `FilterDrawer`)** : s'ouvre au-dessus de la page sous l'en-tête (sans prendre d'espace au calendrier ; Échap ou un clic à l'extérieur le ferme) avec les sélecteurs personne, type, étape, exploitant, pays, ville et niveau en colonnes égales, le sélecteur de palette de couleurs, un bouton icône pour la légende (la légende s'affiche sous le calendrier uniquement lorsqu'elle est activée) et **Effacer les filtres**. Les boutons bascules rapides (« Seulement les entrées avec une alerte », « Seulement les entrées avec une modification en attente », « Seulement les miennes », « Séparer par personne ») sont des boutons icônes carrés dans l'en-tête (`FilterToggles`) ; leur libellé sert d'infobulle et de nom accessible.

| Élément | Rôle |
|---|---|
| Une barre | Une entrée, de son premier à son dernier jour. Le déplacement est dessiné sur la **même barre** : une extrémité plus pâle avant et après la visite, avec une icône d'avion et le mot Déplacement, sur la même rangée, ses bords alignés sur les lignes des jours (la grille d'équipe dessine encore les déplacements comme des barres distinctes). Une icône de triangle d'avertissement indique une alerte ; une barre est un bouton que vous pouvez atteindre avec Tab et ouvrir avec Entrée ou Espace. |
| Couleur | Par **évaluation** (par défaut) : chaque évaluation reçoit sa propre [couleur de catégorie Outlook](#couleurs) atténuée, afin que les évaluations se distinguent au premier coup d'œil. Ou par personne, par étape ou par type, où chaque personne, étape ou type possède une couleur Outlook. Une légende activable nomme chaque couleur (non affichée pour la coloration par évaluation). Les jours fériés et les entrées sans personne sont gris. La couleur ne porte jamais le sens à elle seule : la personne, le type et l'étape figurent aussi dans le nom de la barre pour les lecteurs d'écran. |
| Filtres | Personne, type, étape, exploitant, pays, ville et niveau (plusieurs choix chacun ; les quatre derniers concernent le simulateur d'une évaluation, et une entrée sans simulateur, telle que des vacances, n'est pas conservée par ces filtres), « Seulement les entrées avec une alerte », « Seulement les entrées avec une modification en attente », « Seulement les miennes ». La pastille de Filtres compte une fois chaque filtre actif. |
| Tiroir de la réserve | Le tiroir **Personne requise** glisse depuis la gauche ou se replie dans le bouton bascule de l'en-tête, maximisant l'espace de la grille du calendrier. À partir de 800 px de largeur, il a exactement la même hauteur que le calendrier (il suit aussi le panneau du plan), et sa liste défile à l'intérieur. |
| Volet latéral de détail | Sélectionner une barre ouvre un panneau coulissant ergonomique depuis la droite avec son type, sa personne, ses jours, son déplacement, son évaluation, son simulateur, son exploitant, son étape et chaque alerte avec son motif. La personne, l'évaluation, le simulateur et l'exploitant sont des liens qui ouvrent leurs enregistrements ; une valeur inconnue s'affiche en texte brut. |
| Afficher les personnes séparément | Vues semaine et jour : une bande par personne. Une entrée sans personne (un jour férié, une évaluation non attribuée) ne peut pas y être dessinée, et la page indique combien sont omises. |
| Heures | Les vues semaine et jour mettent l'accent sur la planification à la journée sous les rangées toute la journée qui contiennent les entrées. La journée de travail gouvernementale, de **7 h à 17 h** (`workHours` dans `config.ts` de la fonctionnalité), est mise en évidence. |
| Icônes | Tous les repères visuels utilisent des icônes SVG accessibles de style Microsoft Fluent (avion, triangle d'avertissement, personnes, plateau, calendrier, flèches) ; les émojis sont strictement interdits dans l'interface et le code. |

La vue, le jour, la coloration et les filtres sont conservés dans l'adresse de la page, de sorte qu'un lien envoyé à un collègue ouvre
le même écran. Le décompte en haut (« 6 entrées, du 1er nov. au 5 déc. 2026 ») est lu à haute voix par les lecteurs d'écran à la fin d'un
chargement. Un échec de chargement affiche le motif et **Réessayer** ; les anciennes entrées restent à l'écran.

### Couleurs

Les couleurs sont les couleurs de catégorie Outlook (le gestionnaire a demandé les mêmes que dans Outlook), dans des tons atténués. La coloration par évaluation est la valeur par défaut de la page et du paramètre **Coloration par défaut** (option Évaluation, ajoutée le 2026-11-25) ; une ligne de paramètres qui laisse la coloration vide colore également par évaluation. La teinte d'une évaluation est calculée à partir de son identifiant, afin d'être la même à chaque chargement et pour chaque utilisateur.

**Changer une couleur.** Sélectionnez une entrée : son volet de détail comporte une section **Couleur** avec les 25 couleurs Outlook sous forme de pastilles, selon le critère de coloration du calendrier (la personne, l'étape, le type ou l'évaluation de cette entrée). Choisissez-en une et chaque barre de cette personne, étape, type ou évaluation change aussitôt dans le calendrier, la grille d'équipe, la légende de la liste et la légende. **Utiliser la couleur par défaut** remet celle-ci à son état initial et **Réinitialiser toutes les couleurs** annule tous les choix. Un choix appartient à la personne qui l'a fait et est **conservé dans son navigateur** (pas dans Dataverse), afin que les collègues conservent les leurs ; partager un choix entre planificateurs nécessiterait une colonne dans le paramètre du calendrier.

### Jours chargés dans le mois

Le mois entier est toujours à l'écran : au chargement, toutes les semaines du mois et les en-têtes des jours de la semaine tiennent dans la fenêtre sans défilement, y compris sur un téléphone, et le calendrier ne dépasse jamais la fenêtre (il n'y a pas de bouton Agrandir). L'en-tête forme une seule rangée (dates, disposition et vue, actions) qui passe à la ligne lorsque la fenêtre est étroite ; sous 1360 px les choix de disposition n'affichent que leurs icônes, sous 1240 px Nouvelle entrée n'affiche que son signe plus, sous 1200 px le bouton de la réserve n'affiche que son décompte, et dans une fenêtre de moins de 760 px de hauteur les espacements internes diminuent. Le calendrier remplit la fenêtre depuis son point de départ jusqu'au bord inférieur, moins l'espace occupé par le panneau du plan lorsqu'il est affiché, afin que ce panneau ne recouvre jamais la dernière semaine. Il suit la fenêtre lorsqu'elle est redimensionnée, lorsque le panneau du plan apparaît et disparaît, et lorsque le mois compte cinq semaines au lieu de six.

Lorsqu'un jour comporte plus d'entrées qu'il n'en tient dans sa cellule, celle-ci affiche un bouton **+N** (N correspond au nombre d'entrées omises ; son infobulle et son nom pour un lecteur d'écran indiquent « Afficher les N autres entrées du jeudi 5 nov. »). Il ouvre une courte liste contenant uniquement les entrées non dessinées : un clic en sélectionne une ; Échap ou Fermer la referme ; elle s'ouvre vers la gauche dans les dernières colonnes et vers le haut dans les dernières rangées. Rien n'est masqué sans ce bouton. Le nombre d'entrées qui tiennent dépend de la hauteur de la fenêtre (environ trois ou quatre sur un téléphone). Un mois **imprimé** est le seul cas qui s'étend : il affiche chaque entrée, car le papier ne permet ni de défiler ni de cliquer. Les vues semaine, jour et équipe s'adaptent à leurs entrées et n'ont pas ce bouton.

### Aller à une date

L'en-tête du mois (« Novembre 2026 ») est un bouton qui ouvre une boîte de dialogue calendrier : un mois et une année à choisir, les jours de ce mois et **Aujourd'hui**. Choisir un jour y amène directement (la vue reste la même). La grille fonctionne avec les touches fléchées (un jour ou une semaine), Page précédente et Page suivante (un mois) ainsi que Début et Fin (la semaine).

## Planification : brouillons et enregistrement

Un planificateur modifie une entrée d'évaluation de l'une des manières suivantes, et toutes produisent le même **brouillon** :

- **Glisser** la barre vers d'autres jours (un déplacement), glisser son bord (un redimensionnement) ou, dans une vue semaine ou jour avec les personnes affichées
  séparément, la déposer sur la bande d'une autre personne (une réattribution).
- **Clavier** : accédez à une barre avec Tab ; **Gauche** et **Droite** la déplacent d'un jour, **Maj avec Gauche ou Droite** modifie son dernier jour, et **Haut** et **Bas** la confient à la personne précédente ou suivante lorsque les personnes sont affichées séparément. Chaque pression crée un brouillon, et une annonce discrète indique ce qu'elle fait et comment l'annuler. Le focus reste sur la barre.
- **Formulaire** (également pour un lecteur d'écran) : sélectionnez la barre, puis utilisez **Modifier le plan** dans le volet de détail : choisissez la personne
  ainsi que le premier et le dernier jour et, pour une évaluation, les **jours de déplacement** de chaque côté (0 à 5), puis appuyez sur **Ajouter au plan** ;
  la fiche détaillée se ferme et le brouillon apparaît dans les modifications du plan.
  Une modification des jours de déplacement est un redimensionnement qui transporte aussi le nouveau déplacement ; l'enregistrement l'écrit sur l'évaluation, et
  le refuse si le déplacement a changé entre-temps. **Annuler cette entrée** propose une annulation.

Un brouillon est une ligne de `nopspi_planchange`, il survit donc à un rafraîchissement et chaque planificateur le voit. Sur le calendrier, il est dessiné
tel qu'il sera enregistré, avec un contour tireté, un motif et le mot **En attente** ; les alertes sont calculées sur le plan tel que
proposé. Les modifications du plan constituent une carte qui **flotte au bas de la fenêtre** dès qu'il y a des brouillons, afin qu'elles ne soient
jamais hors de vue : **Modifications du plan (n)** avec **Enregistrer les modifications du plan**, **Annuler la dernière modification** et **Tout rejeter** à côté du
titre et un bouton **Voir les modifications**. Voir les modifications ouvre une boîte de dialogue présentant chaque brouillon en une phrase (« TC-123 passe du 3-4 nov.
au 10-11 nov. »), qui l'a fait et quand, et un bouton **Rejeter**. Pendant un glissement, la carte s'efface (elle devient semi-transparente et laisse passer le pointeur), afin qu'un dépôt près du
bas atterrisse sur le calendrier. **Annuler la dernière modification** rejette ce que le dernier glissement ou formulaire a produit ; **Tout rejeter** supprime tous les brouillons.
**Remettre une entrée là où elle est enregistrée** (par un glissement, les touches fléchées ou le formulaire) ne constitue pas une nouvelle modification : la modification en attente
(des jours ou de la personne) est supprimée et la page indique « Rétabli à sa place ». Parmi plusieurs brouillons qui modifient la même chose (les jours d'une évaluation, la personne d'une
entrée), le plus récent compte ; **Rejeter** les supprime tous.

**Enregistrer les modifications du plan** relit chaque évaluation touchée et ses entrées depuis Dataverse, puis écrit, en **un seul lot
atomique** : le début et la fin prévus de l'évaluation, chaque entrée Évaluation de celle-ci (de 08 h 00 à 17 h 00 heure de l'Est aux nouveaux jours), la
personne des entrées réattribuées, les entrées annulées (statut Inactif, raison du statut Annulé) et les brouillons (statut Appliqué, avec un
identifiant de lot, l'heure et la personne qui a enregistré). Si quoi que ce soit échoue, rien n'est enregistré et la page le signale ; les brouillons restent. Un brouillon dont les
valeurs **précédentes** ne correspondent plus à ce qui est enregistré (quelqu'un d'autre a modifié les jours ou la personne après la création du brouillon) n'est
**pas appliqué** : il est marqué Périmé et la page nomme les évaluations concernées. Les flux (`evaluation-schedule`,
`schedule-entry-moved`) constatent que les valeurs sont déjà égales et n'écrivent rien.

## Messages et mouvement

- **Avis fugaces.** Un message flotte en haut à droite et glisse pour entrer. Après une proposition, il indique ce que fait le brouillon et que rien n'est
  encore enregistré, avec un bouton **Annuler la dernière modification** ; il se ferme de lui-même après 9 secondes. Un succès
  (enregistré, rétabli à sa place) se ferme après 6 secondes. Un avertissement ou une erreur reste affiché jusqu'à ce que son bouton de fermeture soit pressé. Les
  messages sont également annoncés à un lecteur d'écran.
- **Comportement visuel.** Les barres s'élèvent au passage du pointeur ; une barre qui passe en attente s'installe avec une lueur ; une barre sélectionnée pulse
  une fois ; le jour ou la cellule où un dépôt atterrirait s'illumine ; une vue s'affiche en fondu lors d'un changement ; les panneaux glissent doucement ; le calendrier s'assombrit
  pendant son rechargement ; les boutons répondent au clic. Rien ne porte de sens par le seul mouvement (le contour tireté, le mot En attente et
  les phrases s'en chargent), et avec le réglage système « réduire les animations », tout apparaît directement.

## Ce que la page montre et ce qu'elle omet

Ces choix gardent la page lisible lorsqu'elle contient beaucoup d'éléments.

- **Les couleurs des personnes** n'utilisent jamais le rouge, l'orange, le jaune, le pêche ou le bordeaux, car sur cette page ces couleurs signifient une alerte, une erreur ou une
  modification en attente. Elles demeurent disponibles dans le sélecteur de couleur de l'entrée. Chaque barre affiche aussi les **initiales** de la personne lorsque la
  coloration est par personne, afin que les personnes se distinguent sans la couleur.
- **Le marqueur d'alerte rouge** sur une barre ne sert que pour ce qui demande une action (**Chevauchement**, **Conflit**). Une **Fin de semaine** ou un **Jour férié** parmi les
  jours d'une entrée est une note : elle est lue avec l'entrée, affichée dans son détail et dans la colonne **Alertes** de la liste.
- **Le déplacement** est une bande hachurée discrète à côté de l'entrée, dans sa propre rangée et sa propre piste, avec l'avion ; le mot n'apparaît que
  là où il y a au moins trois jours d'espace.
- **L'en-tête** présente les dates à gauche, puis comment afficher l'horaire (Calendrier, Équipe ou Liste ; Mois, Semaine ou Jour ; Regrouper par dans
  la liste), **Filtres**, **Personne requise**, l'unique bouton plein **Nouvelle entrée**, et un menu **Autres actions** avec **Copier le lien**
  et **Imprimer**.
- **La ligne au-dessus de l'horaire** indique combien d'entrées sont affichées et pour quels jours. Dans la vue mois, elle précise « dans les semaines affichées »,
  car la grille montre des semaines complètes et donc plus de jours que le mois dans l'en-tête.
- **La liste** n'a pas de colonne Personne lorsqu'elle est regroupée par personne ni de colonne En attente (l'étiquette l'indique) ; la flèche de tri de chaque
  colonne est toujours visible.
- **La vue équipe** indique sous chaque nom combien de jours ouvrables affichés ont une entrée (« 3 jours réservés sur 10 », avec une petite
  jauge), et n'a pas de rangée **Tout le monde** lorsqu'aucun jour férié ne se trouve dans les jours affichés.
- **Mots :** une action conserve son nom. **Ajouter au plan** place une modification dans le plan, **Annuler** revient sur la dernière, **Rejeter** supprime
  une modification en attente, et **Rétablir** remet une modification qui a été enregistrée.
- **Mouvement :** les nouveaux utilisateurs obtiennent les animations **Réduites** : les éléments ne bougent que pour répondre à ce que vous faites (ouverture d'un dialogue, glissement d'une barre vers son
  nouvel emplacement, repli d'un groupe), rapidement et une seule fois.

## Écrans et appareils

La page est conçue pour être utilisée avec une souris sur un ordinateur portable, avec un doigt ou un stylet sur une Surface ou une tablette, et avec le pouce sur un
téléphone. Une ressource web s'exécute dans un iframe, donc tout ce qui suit dépend de la largeur du volet où la page se trouve, et non de l'appareil.

- **Tailles fluides.** Le texte, les espacements et le remplissage de la page croissent doucement avec la largeur (texte à 14 px sur un téléphone de 360 px, 16 px sur un ordinateur de bureau de 1920 px), entre des limites fixes. Les formules se trouvent dans `tokens.css`.
- **800 px et plus** (ordinateur portable, Surface, tablette en orientation paysage) : la réserve forme une colonne à côté du calendrier et le détail est un
  volet latéral à droite.
- **Sous 800 px** : la réserve et le détail sont des **feuilles qui glissent depuis le bas** au-dessus de la page, la réserve démarre
  fermée, l'en-tête est empilé, le panneau du plan et les avis fugaces occupent toute la largeur, et la liste devient des **cartes** (une pour chaque
  entrée, avec les noms des colonnes devant les valeurs ; les en-têtes restent des boutons qui trient).
- **Sous 600 px** : les boîtes de dialogue s'ouvrent en feuilles depuis le bas.
- **Sous 480 px** : les choix dotés d'une icône et d'un mot (Afficher comme, Regrouper par) n'affichent que l'icône ; le mot sert d'infobulle et de nom accessible.
- **Quand l'en-tête manque de place** : si la rangée Regrouper par de la liste ferait passer une partie de l'en-tête sur une autre ligne, Regrouper par devient un seul bouton qui a l'apparence de son bouton choisi (icône, nom et chevron) et ouvre les mêmes choix dans un menu vertical. La rangée revient dès que la fenêtre est plus large qu'à ce moment.
- **Vue équipe** : les noms restent visibles pendant que les jours défilent horizontalement ; les colonnes des noms et des jours sont fluides.
- **Tactile** (doigt ou stylet) : chaque bouton, choix et champ mesure 44 px de hauteur au lieu de 32 px, les poignées sur les barres sont
  toujours affichées et plus grandes, les champs utilisent du texte de 16 px afin qu'un téléphone ne zoome pas, et rien n'attend un survol.
- **Écrans avec encoche ou barre d'accueil** : la page, les feuilles, le panneau du plan et les avis fugaces restent à l'écart de ces zones. Le mois a
  la hauteur de ce qui reste de la fenêtre sous l'en-tête, à 12 px du bord inférieur, moins l'espace pris par le panneau du plan
  lorsqu'il est affiché, afin que tout soit visible au chargement. Il ne descend jamais sous 240 px ; une fenêtre très courte défile
  à la place. Sur un téléphone, l'en-tête tient sur deux courtes lignes et la ligne d'état (le décompte des entrées) est lue à haute voix mais pas
  dessinée.
- **Le glissement** à la souris (et au stylet, lorsque le navigateur le permet) est un raccourci. Sur un écran tactile, utilisez **Planifier** sur une
  évaluation ou le formulaire dans le volet de détail : cela produit les mêmes modifications.

## Paramètres d'affichage

L'**engrenage** à l'extrémité droite de la rangée du titre ouvre **Paramètres**. Chaque choix s'applique aussitôt et est conservé dans ce navigateur.

- **Langue** : English ou Français.
- **Thème** : Selon le système, Clair ou Sombre. L'impression est toujours claire.
- **Accessibilité** :
  - **Animations** : Selon le système, Réduites (les mêmes changements, mais rapides, une fois et un à la fois) ou Désactivées (chaque changement aussitôt ; l'indicateur
    de chargement continue de tourner, et la barre de compte à rebours d'un message qui se ferme de lui-même avance par paliers au lieu de rétrécir). Si le système demande des mouvements réduits, la page le respecte quel que soit le choix ici.
  - **Contraste** : Selon le système, Standard ou Élevé (noir sur blanc, bordures et couleurs plus foncées ; dans le thème sombre, blanc sur noir).
  - **Focus clavier : contour accentué** dessine un anneau épais avec un halo autour du contrôle qui a le focus clavier.
- **Rétablir les valeurs par défaut** revient à suivre le système pour tout.

« Selon le système » suit les changements du système d'exploitation sans rechargement.

## Repérer les modifications du plan

Une modification en attente est dessinée là où elle se trouve : une barre tiretée dans le calendrier et la grille d'équipe, et une rangée teintée avec une étiquette **Modification en
attente** dans la liste. La liste affiche toutes les modifications en attente, quels que soient les jours affichés. Dans le calendrier et la grille d'équipe,
une modification peut se trouver à d'autres jours que ceux affichés, c'est pourquoi le panneau du plan indique combien (**2 modifications à d'autres dates**) avec un bouton
**Afficher la modification la plus proche**, qui se déplace vers la première modification après la période affichée, sinon la dernière avant celle-ci. Dans la boîte de dialogue qui
énumère les modifications, chacune possède un bouton **Afficher** : il ferme la boîte de dialogue, va aux jours de la modification et sélectionne son entrée.

## Modifications récentes et Rétablir

Sous les modifications du plan, **Modifications récentes (n)** (une liste repliée) affiche les 20 dernières modifications enregistrées : ce qui a changé, qui l'a enregistré et
quand. **Rétablir** propose un nouveau brouillon qui remet les valeurs précédentes (un déplacement ou un redimensionnement revient aux jours précédents ; une
réattribution revient à la personne précédente ; une attribution retire de nouveau la personne ; un retrait d'attribution redonne la personne). Rien ne
change tant que ce brouillon n'est pas enregistré, et Enregistrer le refuse comme périmé si l'entrée a encore changé après l'enregistrement que l'on souhaite rétablir.
Les modifications qui ne peuvent pas être rétablies ici, une entrée annulée et une entrée créée, n'ont pas de bouton. L'historique des modifications reste dans
`nopspi_planchange` (statut Appliqué, avec l'identifiant du lot, l'heure et qui a enregistré).

Le bouton de fermeture à côté de la liste la masque jusqu'au prochain enregistrement d'une modification ; elle revient alors avec toutes les modifications récentes. Ce
choix est conservé dans le navigateur, par personne et par appareil.

## La réserve : évaluations qui ont besoin d'une personne

Le panneau **Personne requise (n)** à gauche énumère les évaluations actives à partir d'aujourd'hui, dans l'ordre prévu, qui n'ont aucune
entrée d'horaire ou seulement une entrée sans personne (50 à la fois ; **Afficher plus** lit les 50 suivantes). **Rechercher** conserve celles dont le
nom, le simulateur ou l'étape contient chaque mot saisi. Une évaluation quitte la liste dès qu'une attribution est rédigée en brouillon pour elle,
et reste en dehors une fois qu'elle a une personne.

Le bouton **Filtres de la réserve** du panneau (le bouton **Filtres** de l'en-tête vise le calendrier) ouvre d'autres moyens de restreindre la liste, en plus de la recherche et combinés les uns avec les autres : **Étape** (puces ; n'importe laquelle des options choisies), **Simulateur**, **Exploitant**, **Type d'évaluation** (Initiale, Périodique, Spéciale), **Ville**, **Niveau**, **Mois** (le mois où débute l'évaluation ; les mois de la liste), **Débute dans** (n'importe quand, 30 ou 90 jours) et **Durée** (1 jour, 2-3 jours, 4 jours ou plus). Chaque choix est une liste déroulante contenant les valeurs de la liste, comme celle du simulateur. Le panneau indique combien d'évaluations sont affichées, et **Effacer les filtres** les supprime tous. Le décompte dans le titre correspond au nombre affiché.
- **Glisser** une évaluation sur la bande d'une personne dans la vue semaine ou jour (choisissez **Afficher les personnes séparément**). La personne sous
  le dépôt est la personne attribuée ; l'évaluation conserve ses jours prévus. Déposée là où aucune personne ne peut être lue (la vue
  mois, ou les personnes non affichées séparément), la page explique comment en attribuer une et ne propose rien.
- **Glisser** une évaluation sur le groupe d'une personne dans la liste regroupée par personne (ou sur la bande d'une personne sans entrées affichées) : même brouillon d'attribution.
- **Planifier** (le parcours au clavier) la sélectionne dans le volet de détail ; choisissez la personne, et les jours s'ils doivent changer, puis appuyez sur
  **Ajouter au plan**.

Dans les deux cas, il s'agit d'un brouillon d'**attribution**, dessiné comme une barre en attente sur la bande de la personne. À l'enregistrement, une évaluation qui possède déjà une
entrée sans personne reçoit la personne sur cette entrée ; une évaluation sans entrée reçoit une **nouvelle entrée Évaluation** (nommée d'après l'évaluation,
de 08 h 00 à 17 h 00 heure de l'Est sur ses jours). Un brouillon est refusé comme périmé si la personne possède déjà une entrée sur cette
évaluation à ce moment-là.

## Vacances, réunions, jours fériés et autres entrées

Ceux-ci se planifient comme des entrées d'évaluation et forment eux aussi des brouillons :

- **Nouvelle entrée** (le bouton au-dessus des filtres, ou la sélection de jours vides sur le calendrier) ouvre une boîte de dialogue : type (vacances, réunion,
  jour férié ou autre, nommé d'après les choix de type), personne (un jour férié n'en a aucune ; l'utilisateur connecté est proposé en premier), premier et
  dernier jour, et un nom facultatif (sinon « Vacances - Ana Lopez »). Cela ajoute un brouillon de **création** ; Enregistrer crée l'entrée sur ces
  jours, de 08 h 00 à 17 h 00 heure de l'Est.
- **Déplacer, redimensionner, réattribuer, annuler** fonctionnent depuis la barre ou depuis **Modifier le plan**, comme pour une évaluation. Un déplacement **conserve les
  heures** de l'entrée (une réunion à 10 h 00 reste à 10 h 00 le nouveau jour). Un jour férié ne peut pas être attribué à une personne.
- Un brouillon d'une telle entrée n'a pas d'évaluation (`nopspi_planchange.evaluation` est vide). Enregistrer le refuse comme périmé si les jours ou la
  personne de l'entrée ont changé, ou si elle a été annulée, après la création du brouillon.

## Paramètres

La page lit l'unique ligne de `nopspi_calendarsetting` à son ouverture (voir le modèle de données) ; sans ligne, ou si elle ne peut pas être
lue, elle utilise les valeurs par défaut du schéma. Une modification prend effet au chargement suivant de la page.

| Paramètre | Comportement de la page |
|---|---|
| Mode de planification | **Brouillon** (par défaut) : les modifications attendent Enregistrer les modifications du plan. **Immédiat** : chaque modification est enregistrée aussitôt, de la même manière atomique, et la page l'indique. |
| Politiques de chevauchement, de fin de semaine et de jour férié | Chacune vaut **Autoriser**, **Avertir** ou **Bloquer**. Avant qu'une modification ne soit enregistrée, la page calcule les alertes qu'elle **ajouterait** (celles déjà présentes ne comptent pas). Autoriser : rien n'est dit. Avertir : une boîte de dialogue les énumère et demande de continuer. Bloquer : la modification est refusée avec le motif et rien n'est enregistré. La politique de chevauchement couvre aussi un conflit avec des vacances ou un jour férié. Bloquer s'applique uniquement dans la page ; les flux ne font que poser les drapeaux d'alerte. |
| Rôles de planificateur | Rôles autorisés à planifier. Vide signifie toute personne pouvant ouvrir la page. Toute autre personne voit l'horaire et le plan, une ligne indiquant qu'elle ne peut pas le modifier, et aucun bouton. |
| Modification de ses propres entrées seulement et rôles pouvant modifier celles des autres | Lorsque les évaluateurs ne peuvent modifier que leurs propres entrées, seuls ces rôles peuvent déplacer, redimensionner, réattribuer ou annuler les entrées d'autres personnes. Une entrée sans personne peut être modifiée par n'importe quel planificateur. |
| Afficher les espaces réservés | Lorsque l'option est désactivée, les entrées sans personne ne sont pas dessinées (elles restent dans la réserve). |
| Vue et coloration par défaut | Ce sur quoi la page démarre lorsque l'adresse ne le précise pas. **Équipe** démarre sur la semaine avec les personnes affichées séparément, jusqu'à ce que la grille d'équipe existe. |

La page peut masquer une action, mais seuls les rôles de sécurité de Dataverse peuvent refuser une écriture. Le paramètre de nombre maximal de jours de déplacement n'est pas utilisé par la page : le formulaire de planification autorise de 0 à 5 jours, le maximum permis par le schéma.

## Vue équipe

**Afficher comme : Équipe** dessine une rangée par personne et une colonne par jour, sur **1, 2 ou 4 semaines** (**Semaines affichées**, conservé dans
l'adresse), à partir du dimanche du jour affiché. Au-dessus des personnes se trouve une rangée **Tout le monde** pour les entrées qui appartiennent à
tout le monde (les jours fériés) ; au-dessous se trouve une rangée **Non attribué** pour les entrées que personne n'a. Les entrées sont des barres réparties en pistes (un jour chargé
rend sa rangée plus haute), avec les déplacements en bandes plus pâles. On y planifie de la même façon que dans le calendrier :

- **Glisser** une barre vers un autre jour, vers une autre personne (un déplacement et une réattribution), ou sur **Non attribué** (retire la personne). Le
  jour par lequel vous saisissez la barre est celui qui atterrit sur la cible. Déposez une évaluation depuis **Personne requise** sur la rangée d'une personne
  et un jour pour l'attribuer. Une barre peut être déposée sur un jour couvert par une autre barre : pendant que vous glissez, les barres laissent passer le dépôt vers
  le jour situé dessous.
- **Glisser un bord** : le premier ou le dernier jour d'une barre que vous pouvez modifier comporte un bord que vous pouvez glisser vers un autre jour (un redimensionnement). Le
  dernier jour ne passe jamais avant le premier. Une barre coupée au bord des jours affichés n'a pas de bord du côté coupé ; le clavier
  et le formulaire de planification fonctionnent de même.
- **Cliquer sur un jour vide** d'une rangée pour ouvrir le dialogue de nouvelle entrée à ce jour et pour cette personne.
- **Clavier** : accédez à une barre avec Tab ; Gauche et Droite la déplacent, Maj avec ces touches modifie son dernier jour, Haut et Bas changent la personne.
- Les filtres, la coloration, le détail, les brouillons et Enregistrer sont les mêmes que dans le calendrier. La liste des personnes comprend les personnes
  ayant une entrée dans ce qui a été chargé, plus vous, tant que les rôles NSEP n'existent pas.

## Liste, lien et impression

- **Afficher comme** (Calendrier, Équipe, Liste) et, dans la liste, **Regrouper par** (Aucun regroupement, Personne, Mois, Type, Étape, Exploitant, Lieu) sont des rangées de boutons joints avec icônes : un seul est sélectionné, les touches fléchées déplacent la sélection. Dans un en-tête qui manque de place, Regrouper par est un seul bouton avec un menu (voir les largeurs ci-dessus) : le focus va à l'élément choisi, les touches fléchées, Début et Fin le déplacent, Échap le ferme. **Copier le lien** et **Imprimer** sont des boutons icônes (leur libellé constitue l'infobulle). Chaque bouton de l'en-tête mesure 32 px de hauteur.
- **Afficher comme : Liste** dessine les entrées des jours affichés sous forme de tableau (entrée, type, personne, premier et dernier jour, étape, alertes,
  en attente), triable sur n'importe quelle colonne, avec les mêmes filtres, la même sélection et les mêmes boutons Précédent, Suivant et Aujourd'hui que le
  calendrier. **Regrouper par** personne, mois, type, étape, exploitant ou lieu place un en-tête et un décompte au-dessus de chaque groupe. L'exploitant et le lieu proviennent du simulateur de l'évaluation (le lieu correspond à la ville et à la province, puis au pays) ; une entrée qui n'en a aucun figure dans un groupe nommé **Exploitant inconnu** ou **Lieu inconnu**, placé en dernier. Sélectionner une entrée ouvre son
  détail. L'exportation passe par la grille Dataverse des entrées.
- **Copier le lien** copie l'adresse de cette vue exacte (vue, jour, filtres, coloration, disposition) dans le presse-papiers. Lorsque le
  navigateur refuse l'accès au presse-papiers dans le cadre de l'application, la page affiche le lien à copier à la main. L'adresse est celle de la page elle-même : elle
  ouvre la page, et non l'application pilotée par modèle qui l'entoure.
- **Imprimer** imprime le calendrier ou la liste sur toute la feuille, sans les filtres, la réserve, les boutons ni le détail.

## Attribuer une entrée à une personne dans la liste

Dans la liste regroupée par personne, une évaluation issue de **Personne requise** peut être glissée sur le groupe d'une personne, tout comme une rangée de la liste. Dans les deux cas, le dépôt atterrit sur le groupe (l'en-tête et son tableau). Il crée la même
modification du plan qu'un glissement dans le calendrier : une attribution lorsque l'entrée n'avait personne, une réattribution lorsqu'elle avait quelqu'un d'autre. La modification est
vérifiée par rapport aux paramètres, affichée dans le panneau du plan, puis enregistrée ou annulée comme toute autre. Pendant le glissement d'une rangée, les groupes qui peuvent l'accepter affichent un contour tireté, celui sous le pointeur s'illumine, et les personnes sans entrées affichées
reçoivent une bande sur laquelle déposer, afin que n'importe qui puisse être choisi. Les jours fériés, les entrées encore à créer et les rangées que l'utilisateur ne peut pas modifier ne peuvent pas être
glissés. Un groupe peut être replié à l'aide de son en-tête, et « Tout réduire » les replie tous ; un groupe replié accepte quand même un dépôt. Le glissement est
un raccourci : la même modification s'effectue sans souris depuis la fiche détaillée de l'entrée.

## Ouvrir dans le calendrier (les boutons)

| Emplacement | Table | Commande | Ce qu'elle ouvre |
|---|---|---|---|
| Formulaire | `nopspi_evaluation` | `Schedule.open`, paramètre `PrimaryControl` | le calendrier, vue semaine, sur la semaine du début prévu de l'évaluation (la semaine courante lorsqu'elle n'en a pas) |
| Grille | `nopspi_evaluation` | `Schedule.openAll`, sans paramètre | le calendrier, vue semaine, sur la semaine courante |
| Formulaire | `nopspi_scheduleentry` | `Schedule.copyEntry`, paramètre `PrimaryControl` | **Copier l'entrée** : une nouvelle entrée avec le même type, le même début, la même fin et la même évaluation, et sans personne (voir ci-dessous) |

Les deux premières se trouvent dans la bibliothèque `nopspi_schedule_command.js` avec la règle d'activation `Schedule.canOpen` (sans paramètre), qui affiche le
bouton aux rôles **NSEP Lead**, **NSEP Evaluator**, **NSEP Reader** et **NSEP Integration** (`buttonRoles` dans
`config.ts` de la fonctionnalité). La règle ne fait que masquer le bouton ; ce que la page affiche et ce qu'elle laisse l'utilisateur planifier sont décidés par
les privilèges Dataverse et le paramètre du calendrier. La page s'ouvre en pleine page, et non en dialogue. Une commande peut transmettre n'importe quelle partie de
l'adresse (`view`, `date`, `person`, `type`, ...) dans le paramètre `data` de la page ; la page le lit comme l'adresse puis
écrit sa propre adresse, de sorte qu'un lien copié ensuite est le lien habituel.

`pnpm build` écrit les boutons dans `dist/deploy.json` ; l'[outil Command Buttons](/docs/fr/tools/plugins/command-buttons/) les crée dans l'application. Enregistrez-les comme pour
[Synchroniser Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync-button/) : poussez les ressources web, publiez les boutons, rechargez l'application, ouvrez une évaluation
et appuyez sur **Ouvrir dans le calendrier** ; connectez-vous avec un utilisateur dépourvu de l'un de ces rôles et vérifiez que le bouton n'est pas affiché.

## Une nouvelle entrée sur une évaluation (OnLoad du formulaire)

Plusieurs inspecteurs sur une même évaluation correspondent chacun à une entrée d'horaire. Pour que l'ajout de chacun ne demande que la personne, le
formulaire principal d'entrée d'horaire exécute `Schedule.onEntryLoad` (même bibliothèque, OnLoad, option « Pass execution context as first parameter »
activée). Sur une nouvelle entrée associée à une évaluation (comme lorsqu'on appuie sur **Nouvelle entrée d'horaire** dans les entrées d'horaire
de l'évaluation), il lit le début et la fin prévus de l'évaluation et remplit :

| Colonne | Valeur |
|---|---|
| Type | Évaluation, lorsque vide |
| Début | 08 h 00 heure de l'Est au début prévu, lorsque vide |
| Fin | 17 h 00 heure de l'Est à la fin prévue (au début prévu s'il n'y a pas de fin), lorsque vide |

Ce sont les heures auxquelles le [flux d'horaire d'évaluation](/docs/fr/internal/nsep/calendar/evaluation-schedule/) maintient les entrées, afin que le flux ne déplace pas la
nouvelle entrée, et lorsque les dates prévues de l'évaluation changent par la suite, l'entrée de chaque inspecteur se déplace avec elles. Lorsque
l'évaluation est changée sur la nouvelle entrée, les dates la suivent à moins que l'utilisateur ne les ait modifiées. Une entrée enregistrée n'est jamais modifiée.
Une évaluation qui ne peut pas être lue, ou qui n'a pas de début prévu, laisse à l'utilisateur le soin de saisir les dates. Les dates proviennent de
`logic/entryDefaults.ts` ; le gestionnaire est `command/entryForm.ts`.

Dataverse ne peut pas mapper les dates lui-même (un mappage de relation) : les dates prévues sont des dates seules alors que le début et la fin d'une entrée
sont des dates avec heure. Le gestionnaire est enregistré dans le FormXml du formulaire (aucun chemin CLI pour les formulaires pour l'instant), et est
publié avec la table.

**Copier l'entrée** sur une entrée d'horaire (`command/copyEntry.ts`) ouvre une nouvelle entrée avec le même type, exactement le même début et
la même fin (heures modifiées à la main comprises) et la même évaluation, et laisse la personne, les alertes et le nom vides : choisissez l'autre
inspecteur et enregistrez. Les dates copiées ne sont pas vides, donc le OnLoad ci-dessus les laisse telles quelles. Le bouton n'a pas de
règle d'activation ; un utilisateur qui ne peut pas créer d'entrées est bloqué par Dataverse au moment d'enregistrer.

:::note
Une date lue depuis le formulaire dans une commande ou un script de formulaire est un `Date` de la fenêtre de l'application, et non du cadre du script, donc
`instanceof Date` vaut faux pour celle-ci. Les scripts la testent avec `asDate` (`command/entryForm.ts`). Avant cela,
**Ouvrir dans le calendrier** s'ouvrait toujours sur la semaine courante.
:::

## Jours

Dataverse stocke le début et la fin d'une entrée en UTC. La page les convertit en **jour civil de l'Est**
(`America/Toronto`), afin que chaque utilisateur voie le même jour quel que soit le fuseau horaire de son navigateur. Un mois affiche des semaines complètes
(du dimanche au samedi), il affiche donc aussi des jours des mois voisins ; la page charge cinq jours supplémentaires de chaque côté pour les
bandes de déplacement.

## Alertes

La page vérifie les entrées qu'elle a chargées (le flux `schedule-check` fait de même pour les modifications effectuées ailleurs).
Seules les entrées d'**évaluation** reçoivent des alertes :

| Alerte | Quand |
|---|---|
| Chevauchement | Une autre entrée de la même personne (hors vacances) touche les jours, déplacement compris. Les entrées de la même évaluation ne comptent pas. |
| Vacances ou jour férié | Des vacances de la personne, ou un jour férié, touchent les jours, déplacement compris. |
| Fin de semaine | Un samedi ou un dimanche figure parmi les jours d'évaluation (les jours de déplacement ne comptent pas). |
| Jour férié | Un jour férié figure parmi les jours d'évaluation. |

Les alertes enregistrées par les flux sur l'entrée ou l'évaluation sont affichées elles aussi. Les alertes sont affichées, jamais sous forme de fenêtres surgissantes.

## Limites de cette version

- Il n'y a pas de page de paramètres : la ligne des paramètres est modifiée dans le propre formulaire de l'application (une décision, voir [Calendrier : rôles et configuration de
  l'application](/docs/fr/internal/nsep/calendar/calendar-setup/)).
- Les **personnes** sont celles qui ont une entrée dans ce qui a été chargé. La liste des utilisateurs ayant un rôle NSEP vient avec les rôles
  (ils n'existent pas encore en dev ; les rôles, le plan de site et l'intégration sont dans [Calendrier : rôles et configuration de
  l'application](/docs/fr/internal/nsep/calendar/calendar-setup/)). Les rôles de planificateur du paramètre masquent les contrôles de planification ; seuls les privilèges Dataverse refusent
  une écriture.
- Un chargement demande au plus 1 000 entrées ; s'il y en a davantage, la page l'indique et demande de resserrer la période.
- Les données du simulateur (exploitant, ville, pays, niveau) viennent avec les évaluations : la lecture de l'évaluation développe son
  simulateur (`$expand` sur la recherche, uniquement ces colonnes), de sorte qu'un chargement ne nécessite aucune requête supplémentaire et les données s'affichent avec les entrées. L'aéroport
  d'un simulateur n'est pas lu : c'est une liste de plusieurs lignes, pas une valeur qu'un filtre peut sélectionner.
- La page et le calendrier sont en anglais et en français (le sélecteur de langue de l'application ; `strings.ts`, `strings-plan-fr.ts`
  et `scheduler/strings.ts` du kit). Le français est une première traduction reprenant les mots que le schéma utilise déjà
  (alerte, étape, brouillon, jour férié) ; un collègue francophone devrait la relire avant la mise en production. Les types d'entrée et les
  étapes sont les libellés que Dataverse retourne dans la langue de l'utilisateur. Les dates suivent la langue (`fr-CA`).

## Pour les développeurs

`src/features/schedule/` : `config.ts` (chaque table, colonne et valeur de choix enregistrée ; `test/unit/schedule-names.test.ts`
les vérifie par rapport à `schema/`), `logic/` (sans React : les règles pures - jours de l'Est, plages, alertes, filtres, données du simulateur, groupes de la liste et adresse, couleurs et entrées de
calendrier, `plan.ts` (ce qu'un glissement propose, quels brouillons comptent, brouillons dessinés par-dessus les entrées), `applyPlan.ts`, `policy.ts`,
`settings.ts`, `created.ts` - et les lectures et écritures Dataverse : `load.ts`, `drafts.ts`, `apply.ts` (Enregistrer), `history.ts`,
`backlogLoad.ts`, `settingsLoad.ts`), `page/` (côté React : `SchedulePage.tsx`, `LayoutSwitch.tsx`, `PlanToolbar.tsx`
et les autres composants ; `page/hooks/` avec l'état et les actions - `useSchedule`, `usePlanning`, `useBacklog`,
`useBacklogPlan`, `useSettings`, `useEntryDialog` et les autres ; `page/panels/` avec les panneaux réserve, détail, en attente et
historique ; `page/dialogs/` avec `EntryDialog.tsx`), `strings.ts`. Le calendrier lui-même est le composant `SchedulerCalendar` du kit ([UI : planificateur et grille d'équipe](/docs/fr/tools/libraries/power-kit/ui-scheduler/)).
`command/index.ts` est le point d'entrée de la barre de commandes (les boutons ci-dessus).
La page est la ressource web `nopspi_schedule_page.html` ; l'entrée du plan de site dans l'application vient avec l'application et le plan de site
dans Schema as Code.
