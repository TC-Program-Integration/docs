---
title: "Write the docs"
---

> **For:** changing these docs. **Result:** a page that builds, with working links, in the sidebar.

Every project's docs live in one place: the
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs) repo, shown as a
website by [Astro Starlight](https://starlight.astro.build) and
[published on GitHub Pages](/docs/internal/guide/7-maintain/publish-the-docs/). A project repo has no
`docs/` folder of its own: a change to a command, a setting or a flow updates its page here, in
the same piece of work.

:::caution[The site is public]
The docs repo and the site are public. Never write an environment's address, a record or
subscription id, a person's name or email, a key, or anything about how to reach a system.
Name things by their role ("the dev environment", "the Program Integration team").
:::

| Command (in the docs repo) | What it does |
|---|---|
| `pnpm install` | once, after cloning |
| `pnpm dev` | the site at `http://localhost:4321/docs/`; a saved page shows at once |
| `pnpm check` | type checks, builds the site into `dist/` and fails on a broken link or `#heading` |
| `pnpm preview` | serves the built `dist/` as GitHub Pages will |

## The files

| File | What it is |
|---|---|
| `src/content/docs/` | the English pages (the root locale): `guide/` (the shared guide), `tools/` (public open-source tools), and unlisted internal project folders under `internal/` (excluded from public sidebar topics, search, and sitemap) |
| `src/content/docs/fr/` | the French pages (the `fr` locale). A French page has the same path as its English page, for example `fr/guide/1-learn/01-power-platform.md` for `guide/1-learn/01-power-platform.md`, so the language picker finds it. A page without a French version shows the English one |
| `sidebar.mjs` | the sidebar of each topic (one topic per project, plus the guide). Both languages use it |
| `astro.config.mjs` | the site's name, logo, topics and plugins |
| `src/styles/custom.css` | the site colours |
| `src/assets/`, `public/` | the logo, and files served as they are (`favicon.svg`) |

## Write a page

- Start with frontmatter, then a `> **For:** ... **Result:** ...` line:

  ```md
  ---
  title: "Deploy a flow"
  sidebar:
    label: "Deploy"
  ---
  ```

  `title` is the page's heading (do not repeat it as `# Title`); `sidebar.label` shortens it in the
  sidebar.
- One page covers one subject. Split a long guide as `<guide>.md` plus `<guide>/01-name.md` pages.
- Add every new page to its topic in `sidebar.mjs`, by its path without `.md`
  (`"guide/7-maintain/write-the-docs"`). A page in no topic fails the build.
- Link to other pages by their site path: `[commands](/docs/internal/guide/8-reference/project/commands/)`.
  The build checks every link and every `#heading`.
- Explain each job in one place and link to it from the others.

Pages are plain Markdown (`.md`). Use `.mdx` only for a page that needs a Starlight component, such
as the cards on the home page.

A note or a warning box (an aside):

```md
:::note[Prod]
The same path, with the prod environment.
:::
```

`:::tip`, `:::caution` and `:::danger` work the same way; the title in brackets is optional.

## Diagrams

Write a diagram as a fenced block with the language `mermaid`. The build does not check what is
inside, so a syntax error only shows on the page: look at the page with `pnpm dev`, or paste the
block into [https://mermaid.live](https://mermaid.live), before you commit. Avoid `<` and `>` in
labels (use words), and break lines in labels with `<br/>`.

## Search

The search box (or **Ctrl K**) searches every page of every project. It is built with the site,
so it works on GitHub Pages without a server.
