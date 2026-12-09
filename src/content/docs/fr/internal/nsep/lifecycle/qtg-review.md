---
title: "Révision QTG"
---

Le flux Révision QTG traite chaque soumission QTG d'une demande dès que le réviseur consigne son résultat. Une nouvelle soumission reçoit sa date d'échéance de révision et le réviseur est invité à la réviser. Une soumission acceptée consigne la date de décision et fait avancer la demande. Une soumission qui nécessite des modifications consigne la date de décision et demande à la personne-ressource de soumettre de nouveau, à moins qu'il ne s'agisse de la cinquième soumission de la demande, auquel cas la demande est rejetée.

## Déclencheur

Une soumission QTG (`nopspi_qtgsubmission`) est ajoutée ou modifiée, filtrée sur la colonne du résultat (`nopspi_outcome`). Dataverse ignore le filtre lorsqu'une ligne est créée, de sorte qu'une nouvelle soumission (résultat vide) démarre également le flux. Les propres mises à jour du flux modifient les dates d'échéance et de décision, qui ne sont pas des colonnes filtrées, donc elles ne le redémarrent pas.

## Le flux

`flows/qtg-review/flow.py` (clé `QtgReview`, nom complet « NSEP QTG review ») est un flux de la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`.

1. **Recherche de choix** (*Choice lookup*) : les numéros des valeurs de choix utilisés par le flux sont lus depuis l'environnement au moment de l'exécution (`List_Choice_values`, `Select_Choice_values`, `Choice_values`), et leur présence est vérifiée. Il s'agit de la première étape, afin qu'aucune action n'utilise un numéro avant elle. Voir [Valeurs dynamiques](#valeurs-dynamiques).
2. **Initialiser les problèmes** (*Initialize problems*) : une liste de problèmes vide, pour les courriels en échec et la norme manquante.
3. **Obtenir la soumission** (*Get submission*) : lit la soumission avec sa demande (type, SLA, courriel du contact, numéro) et son réviseur (courriel).
4. **Si nouvelle soumission** (*If new submission*) : lorsque le résultat est vide (vérification de valeur nulle, aucune recherche), les étapes de nouvelle soumission ci-dessous s'exécutent.
5. **Si acceptée** (*If accepted*) : lorsque le résultat est Accepted.
   1. **Mettre à jour la date de décision (acceptée)** (*Update decided on accepted*) : la date de décision est celle d'aujourd'hui (heure de l'Est).
   2. **Mettre à jour la demande à QTG accepted** (*Update request QTG accepted*) : le statut de la demande passe à QTG accepted. Le flux request-status planifie alors l'évaluation et envoie un courriel à la personne-ressource.
6. **Si des modifications sont requises** (*If changes required*) : lorsque le résultat est Changes required.
   1. **Mettre à jour la date de décision (modifications requises)** (*Update decided on changes required*) : la date de décision est celle d'aujourd'hui (heure de l'Est).
   2. **Lister les soumissions** (*List submissions*) : les soumissions de la demande, pour les compter.
   3. **Si la limite de soumissions est atteinte** (*If submission limit reached*, le nombre est `MAX_SUBMISSIONS`, soit 5, ou plus) :
      - **Mettre à jour la demande à rejetée** (*Update request rejected*) : une seule mise à jour sur la demande qui définit quatre valeurs ensemble : le statut Rejected, son `statecode` inactif, le motif de rejet QTG reviews exhausted et remboursement dû à oui. La personne-ressource a droit à un remboursement de 50 %. Le flux request-status envoie le courriel de rejet (le QTG n'a pas été accepté après cinq révisions, le remboursement de 50 % et la marche à suivre pour soumettre de nouveau), donc ce flux ne l'envoie pas.
      - Sinon : **Mettre à jour la demande à modifications requises** (*Update request changes required*) définit le statut, puis **Envoyer le courriel de modifications** (*Send changes email*) est transmis à la personne-ressource, en version bilingue (anglais d'abord, puis français), avec les commentaires du réviseur.
7. **Étapes d'une nouvelle soumission** (résultat vide) :
   1. **Trouver la norme de service** (*Find service standard*) : la norme de révision QTG (échéance QTG review) pour le type et le SLA de la demande.
   2. **Si la norme de service est trouvée** (*If service standard found*) :
      - **Mettre à jour le nom de la soumission** (*Update submission name*) : la soumission est nommée d'après sa demande, `<numéro de demande> - QTG <n>` (par exemple `NSEP-01000 - QTG 1`), afin que la sous-grille QTG d'une demande et la liste de révision soient lisibles ; le nom n'est pas saisi par une personne.
      - **Calculer les jours ouvrables** (*Calculate working days*) : le flux enfant ajoute les jours ouvrables de la norme à la date de réception de la soumission.
      - **Mettre à jour l'échéance de révision** (*Update review due*) : la date retournée par le flux enfant devient la date d'échéance de révision de la soumission.
      - **Mettre à jour la demande à QTG review** (*Update request QTG review*) : le statut de la demande passe à QTG review.
      - **Envoyer le courriel au réviseur** (*Send reviewer email*) au réviseur de la soumission, ou à l'adresse de l'équipe responsable lorsque la soumission n'en a pas : corps en anglais avec le numéro de la soumission, le numéro de la demande, la date d'échéance et un bouton vers la soumission ; objet en anglais puis en français.
      - **Si la demande a un inspecteur** (*If request has inspector*) : la soumission est partagée avec l'inspecteur de la demande (**Share submission with inspector** : lecture et ajout, `GrantAccess`), car un partage de la demande n'atteint pas une soumission ajoutée par la suite ([Partage de demande](/docs/fr/internal/nsep/lifecycle/request-share/)).
   3. Sinon **Consigner la norme de service manquante** (*Record missing service standard*) : un problème est consigné, et aucune date ni aucun courriel n'est écrit.
8. **Si problèmes** (*If problems*) : lorsque la liste de problèmes n'est pas vide, l'exécution se termine en échec (*Failed*) avec la liste (code `QtgReviewFailed`).

Chaque envoi possède un gestionnaire d'erreur (`Record_error_Send_…`) qui consigne son échec dans la liste des problèmes, afin que les autres étapes s'exécutent tout de même. Chaque envoi fait l'objet de deux nouvelles tentatives avant d'être compté comme échoué.

## Liste d'examen

Le réviseur peut vérifier le QTG essai par essai. **Créer la liste d'examen**, sur le formulaire de la soumission QTG (fonctionnalité `src/features/qtg-checklist`, offerte aux rôles NSEP Lead, Evaluator et Integration) :

1. Trouve l'appendice des QPS de la soumission : celui inscrit sur la soumission, sinon celui de son simulateur, d'après le niveau de qualification (A à D : simulateur de vol; 4 à 7 : FTD propre au type; 1 à 3 : FTD non propre au type) et la catégorie OACI du type d'aéronef (giravion ou non). Il enregistre sur la soumission l'appendice qu'il a trouvé. Sans niveau, ou sans catégorie ni appendice inscrit, il dit quoi inscrire et n'ajoute rien.
2. Liste les exigences des QPS actives de cet appendice qui sont des essais objectifs visant le niveau du simulateur (`nopspi_levelskey` contient le niveau), dans l'ordre des QPS. Seules les exigences (`nopspi_requirement`) sont listées : les sections, catégories et en-têtes ne font que les regrouper.
3. Ajoute un élément d'examen du QTG par essai qui n'est pas encore sur la soumission, par lots appliqués en entier ou pas du tout, puis actualise le formulaire et dit combien il en a ajouté. Le relancer n'ajoute que ce qui manque.

Le réviseur inscrit ensuite le statut, la référence du QTG et la preuve ou la constatation de chaque élément, directement dans la liste de l'onglet **Liste d'examen** de la soumission (une grille modifiable, qu'on peut aussi trier, filtrer et regrouper par statut), ou sur le formulaire de l'élément. Le flux ci-dessus ne lit pas les éléments : le résultat reste la décision du réviseur.

## Règles

- Les statuts sont définis avec leur `statecode` dans la même mise à jour : le statut est lu depuis la recherche de choix, le `statecode` est un nombre (0 actif, 1 inactif). Rejected est inactif, les autres sont actifs.
- Au plafond, le rejet s'effectue en une seule mise à jour avec quatre valeurs : `statecode` 1, `statuscode` Rejected, motif de rejet QTG reviews exhausted (`nopspi_rejectionreason`) et remboursement dû oui (`nopspi_refunddue`). Le remboursement est de 50 %.
- Les dates de décision sont écrites à la date d'aujourd'hui, heure de l'Est (`yyyy-MM-dd`).
- Le courriel à la personne-ressource pour les modifications est bilingue : la moitié anglaise d'abord, une ligne horizontale, puis la moitié française, avec les commentaires du réviseur dans un encadré. Le courriel au réviseur est en anglais avec un objet en anglais puis en français. Les deux utilisent la mise en page des courriels NSEP ([module de flux partagé](/docs/fr/internal/nsep/foundation/shared-flow-module/)).
- Les commentaires du réviseur sont insérés dans le courriel à la personne-ressource de façon échappée (`&`, `<`, `>`), chaque saut de ligne étant conservé comme `<br>` (`comments_html` dans `flows/lib/qtg_review/expressions.py`) : les commentaires s'affichent tels que saisis et ne peuvent pas injecter de balisage.
- Le nombre de soumissions comptées inclut celle qui vient tout juste de recevoir une décision.
- Une demande sans norme de révision QTG ne reçoit aucune date d'échéance de révision : le problème est consigné et l'exécution échoue.

## Paramètres et espaces réservés

`flows/lib/qtg_review/settings.py` contient la limite (`MAX_SUBMISSIONS` = 5), le nom de la liste de problèmes et le code d'erreur, ainsi que les textes des courriels. Les textes sont des modèles : `{n}` est le numéro de soumission, `{number}` le numéro de demande, `{due}` la date d'échéance de révision, `{link}` le lien vers l'enregistrement et `{comments}` les commentaires du réviseur.

Les valeurs partagées proviennent de `flows/lib/nsep/` : les clés de statut et de choix, les tables, la date de l'Est, le lien d'enregistrement (`environment_record_link`) et le flux enfant des jours ouvrables.

## Valeurs dynamiques

Aucune valeur d'environnement ni aucun numéro de choix n'est écrit dans ce flux. Sa définition ne contient aucun nombre de la forme 89763xxxx, et un test le vérifie.

- **Variables d'environnement lues** (déclarées dans `Flow(environment_variables=...)`, définies dans `flows/lib/nsep/environment.py`) :
  - `nopspi_NsepSharedMailbox` : l'expéditeur du courriel (déclarée parce que le flux envoie des courriels).
  - `nopspi_NsepLeadTeamEmail` : l'adresse de repli du réviseur lorsque la soumission n'a pas de réviseur.
  - `nopspi_NsepEnvironmentUrl` et `nopspi_NsepAppId` : le début et le paramètre facultatif `&appid=` du lien d'enregistrement dans le courriel au réviseur.
- **Clés de choix utilisées** (recherchées en premier, dans `flows/qtg-review/flow.py`, `CHOICE_KEYS`) :
  - Résultat de soumission QTG : Accepted, Changes required.
  - Statut de demande : QTG review, QTG accepted, Changes required, Rejected.
  - Motif de rejet : QTG reviews exhausted.
  - Échéance de norme de service : QTG review.

## Points en suspens

- Les textes français (l'objet au réviseur, l'objet et le corps destinés à la personne-ressource) sont une première ébauche : un francophone devrait les vérifier avant la première exécution en dev.
- Le lien d'enregistrement utilise la variable d'URL d'environnement. Définissez la variable dans chaque environnement après l'importation.
- Les adresses ne sont pas vérifiées ici quant à leur validité syntaxique (le flux de réception vérifie le courriel de la personne-ressource à la réception).
- Le lien dans le courriel au réviseur mène à l'enregistrement de soumission ; le réviseur l'ouvre dans l'application, dont l'identifiant est défini dans la variable d'identifiant d'application (vide tant que l'application n'existe pas, auquel cas le lien omet `&appid=`).
- L'assistant d'envoi de courriel partagé (`flows/lib/nsep/email.py`) envoie à partir de la variable `nopspi_NsepSharedMailbox` déclarée par ce flux, de sorte que la boîte aux lettres est définie par environnement après l'importation.

## Tests

`flows/lib/qtg_review/tests/test_qtg_review.py` vérifie l'identifiant du flux de travail, le déclencheur (table, message, colonne de filtre), les colonnes développées, la recherche de choix (en premier), l'absence de numéro de choix dans la définition, les variables d'environnement déclarées, les conditions de résultat (vérification nulle et comparaisons avec la recherche), les entrées du flux enfant, la date d'échéance de révision, le lien du réviseur et la correspondance entre le fichier `flow.json` documenté sur cette page et la compilation. `test_decisions.py` vérifie chaque statut de demande avec son `statecode`, le plafond de soumissions, les dates de décision, les courriels (destinataires, objet, ordre bilingue, commentaires), ainsi que les gestionnaires d'erreur et la vérification finale. `test_comments.py` vérifie l'échappement et les sauts de ligne des commentaires. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
