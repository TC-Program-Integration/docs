---
title: "Publier la documentation"
---

> **Pour :** quiconque veille sur le site de documentation. **Résultat :** chaque changement fusionné dans `main` dans le dépôt
> docs apparaît sur le site quelques minutes plus tard.

Le site est publié sur **GitHub Pages** depuis le dépôt
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs), à l'adresse
[https://tc-program-integration.github.io/docs/](https://tc-program-integration.github.io/docs/).
Rien n'est téléversé à la main.

```mermaid
flowchart LR
  pr["Demande de tirage<br/>vers le dépôt docs"] -->|"Workflow Deploy docs :<br/>pnpm check"| ok["La compilation réussit"]
  ok -->|fusion dans main| b["Compiler le site"]
  b --> p["GitHub Pages"]
```

## Comment cela fonctionne

`.github/workflows/deploy.yml` s'exécute à chaque demande de tirage et à chaque poussée vers `main` :

- Sur une **demande de tirage**, il compile le site avec `pnpm check` : un lien brisé, une ancre `#heading` manquante,
  ou une page absente du menu latéral fait échouer la compilation, et la demande de tirage le signale.
- Sur une **poussée vers `main`**, il compile et déploie le site sur GitHub Pages.

Le dépôt est public, ses minutes GitHub Actions sont donc gratuites. Le site est statique (HTML, CSS et
scripts simples, avec l'index de recherche intégré), de sorte que GitHub Pages n'a besoin d'aucun serveur.

## Configuration initiale

Dans **Settings > Pages** du dépôt, réglez **Source** sur **GitHub Actions**. C'est tout : le workflow
s'occupe du reste.

## Vérifier un changement avant la fusion

```powershell
pnpm check
pnpm preview
```

`pnpm preview` sert le site compilé à `http://localhost:4321/docs/`, exactement comme le fera GitHub Pages.

## Le site est public

Tout ce qui se trouve dans le dépôt docs est accessible sur Internet. Consultez
[Rédiger la documentation](/docs/fr/internal/guide/7-maintain/write-the-docs/) pour savoir ce qui ne doit jamais apparaître sur une page.
