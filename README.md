# TC Program Integration docs

The documentation of every project built with the Power Platform Starter, in one
[Astro Starlight](https://starlight.astro.build) site published on GitHub Pages:
https://tc-program-integration.github.io/docs/

| Folder | Pages |
|---|---|
| `src/content/docs/guide/` | the shared guide: set up, build, flows, ship, maintain, reference |
| `src/content/docs/nsep/` | NSEP |
| `src/content/docs/tan-bdn/` | TAN-BDN |
| `src/content/docs/fr/` | the French locale: the same paths as the English pages, translated (see `guide/7-maintain/write-the-docs.md`) |

```powershell
pnpm install
pnpm dev      # http://localhost:4321/docs/
pnpm check    # type checks and builds; fails on a broken link
```

Every page is in a topic's sidebar in `sidebar.mjs`. This repo and the site are **public**: no
environment addresses, ids, names, emails or keys. See `guide/7-maintain/write-the-docs.md`.

## Credits

The Transport Canada logo is
[public domain, via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Transport_Canada_-_Transports_Canada_Logo.svg);
`src/assets/tc-logo-dark.svg` is the same logo with white text for the dark theme.
