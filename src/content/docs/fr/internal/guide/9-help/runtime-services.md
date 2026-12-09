---
title: "Services d'exécution"
---

> **Pour :** un administrateur ou un responsable de projet. **Résultat :** vous savez où un projet décrit les accès dont ses
> propres services ont besoin.

Ce gabarit de départ ne comporte aucun service d'exécution propre : tout ce qu'il livre s'exécute dans le navigateur, dans Dataverse ou dans
Power Automate, avec les droits de l'utilisateur connecté. Un projet qui en ajoute un (une fonction Azure, une tâche planifiée)
remplace cette page par la sienne : quel est ce service, sous quelle identité il s'exécute, quels secrets il conserve et
où, qui peut effectuer leur rotation, et comment provisionner les ressources Azure.

Un tel projet inscrit ce fichier sous `exclude` dans son `kit.json`, afin que `pnpm kit:update` laisse sa page
intacte, et conserve la page à cet emplacement pour que le lien depuis [accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/) reste fonctionnel.
Ne mettez jamais de secret, de jeton ni de données réelles sur la page.
