// The TC Program Integration docs: one Starlight site for every project, published on GitHub Pages.
// Each project is a topic with its own sidebar (sidebar.mjs); the shared guide is its own topic.
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";
import starlightLinksValidator from "starlight-links-validator";
import starlightSidebarTopics from "starlight-sidebar-topics";
import { sidebars } from "./sidebar.mjs";

export default defineConfig({
  site: "https://tc-program-integration.github.io",
  base: "/docs",
  trailingSlash: "always",
  integrations: [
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
});
