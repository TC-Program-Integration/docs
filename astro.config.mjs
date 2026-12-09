// The TC Program Integration docs: one Starlight site for every project, published on GitHub Pages.
// Each project is a topic with its own sidebar (sidebar.mjs); the shared guide is its own topic.
import starlight from "@astrojs/starlight";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";
import starlightLinksValidator from "starlight-links-validator";
import starlightSidebarTopics from "starlight-sidebar-topics";
import { sidebars } from "./sidebar.mjs";

export default defineConfig({
  site: "https://tc-program-integration.github.io",
  base: "/docs",
  trailingSlash: "always",
  redirects: {
    "/guide/8-reference/web-resources/core-api/": "/docs/tools/libraries/power-kit/core-api/",
    "/guide/8-reference/web-resources/ui-components/": "/docs/tools/libraries/power-kit/ui-forms-and-layout/",
    "/guide/8-reference/web-resources/ui-components-data/": "/docs/tools/libraries/power-kit/ui-data-and-dialogs/",
    "/guide/8-reference/schema/schema-dsl/": "/docs/tools/libraries/power-kit/schema-dsl/",
    "/guide/8-reference/flows/flowkit/": "/docs/tools/libraries/power-flowkit/",
    "/guide/8-reference/flows/flowkit-options/": "/docs/tools/libraries/power-flowkit/actions-and-control/",
    "/guide/8-reference/flows/flowkit-layout/": "/docs/tools/libraries/power-flowkit/contributing/",
    "/guide/8-reference/flows/flow-expressions/": "/docs/tools/libraries/power-flowkit/expressions-and-checks/",
    "/fr/guide/8-reference/web-resources/core-api/": "/docs/fr/tools/libraries/power-kit/core-api/",
    "/fr/guide/8-reference/web-resources/ui-components/": "/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/",
    "/fr/guide/8-reference/web-resources/ui-components-data/": "/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/",
    "/fr/guide/8-reference/schema/schema-dsl/": "/docs/fr/tools/libraries/power-kit/schema-dsl/",
    "/fr/guide/8-reference/flows/flowkit/": "/docs/fr/tools/libraries/power-flowkit/",
    "/fr/guide/8-reference/flows/flowkit-options/": "/docs/fr/tools/libraries/power-flowkit/actions-and-control/",
    "/fr/guide/8-reference/flows/flowkit-layout/": "/docs/fr/tools/libraries/power-flowkit/contributing/",
    "/fr/guide/8-reference/flows/flow-expressions/": "/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/",
  },
  integrations: [
    react(),
    mermaid({ autoTheme: true }),
    starlight({
      title: {
        en: "TC Program Integration docs",
        fr: "Documentation TC Program Integration",
      },
      // English is the root locale (no /fr prefix). French pages live in src/content/docs/fr/ at the
      // same paths as their English counterparts, so the language picker links them.
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        fr: { label: "Français", lang: "fr" },
      },
      logo: {
        light: "./src/assets/tc-logo.svg",
        dark: "./src/assets/tc-logo-dark.svg",
        alt: "Transport Canada / Transports Canada",
      },
      favicon: "/favicon.svg",
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/TC-Program-Integration/docs" }],
      editLink: { baseUrl: "https://github.com/TC-Program-Integration/docs/edit/main/" },
      lastUpdated: true,
      customCss: ["./src/styles/custom.css"],
      plugins: [
        starlightLinksValidator({ errorOnLocalLinks: false }),
        starlightSidebarTopics(
          [
            { label: { en: "Guide", fr: "Guide" }, link: "/guide/", icon: "open-book", items: sidebars.guide },
            { label: { en: "Tools", fr: "Outils" }, link: "/tools/", icon: "setting", items: sidebars.tools },
            { label: { en: "NSEP", fr: "NSEP" }, link: "/nsep/", icon: "puzzle", items: sidebars.nsep },
            { label: { en: "TAN-BDN", fr: "TAN-BDN" }, link: "/tan-bdn/", icon: "document", items: sidebars.tanbdn },
          ],
          { exclude: ["/", "/index"] },
        ),
      ],
    }),
  ],
  vite: {
    build: {
      cssMinify: "esbuild",
    },
    optimizeDeps: {
      exclude: ["@tc-program-integration/power-kit"],
    },
  },
});
