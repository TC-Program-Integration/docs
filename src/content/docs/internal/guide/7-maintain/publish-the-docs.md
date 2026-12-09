---
title: "Publish the docs"
---

> **For:** whoever looks after the docs site. **Result:** every change merged to `main` in the docs
> repo is on the site a few minutes later.

The site is published on **GitHub Pages** from the
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs) repo, at
[https://tc-program-integration.github.io/docs/](https://tc-program-integration.github.io/docs/).
Nothing is uploaded by hand.

```mermaid
flowchart LR
  pr["Pull request<br/>to the docs repo"] -->|"Deploy docs workflow:<br/>pnpm check"| ok["Build passes"]
  ok -->|merge to main| b["Build the site"]
  b --> p["GitHub Pages"]
```

## How it works

`.github/workflows/deploy.yml` runs on every pull request and every push to `main`:

- On a **pull request**, it builds the site with `pnpm check`: a broken link, a missing `#heading`,
  or a page in no sidebar fails the build, and the pull request shows it.
- On a **push to `main`**, it builds and deploys the site to GitHub Pages.

The repo is public, so its Actions minutes are free. The site is static (plain HTML, CSS and
scripts, with the search index built in), so GitHub Pages needs no server.

## Set it up once

In the repo's **Settings > Pages**, set **Source** to **GitHub Actions**. That is all: the workflow
does the rest.

## Check a change before merging

```powershell
pnpm check
pnpm preview
```

`pnpm preview` serves the built site at `http://localhost:4321/docs/`, exactly as GitHub Pages will.

## The site is public

Everything in the docs repo is on the internet. Read
[Write the docs](/docs/internal/guide/7-maintain/write-the-docs/) for what never goes on a page.
