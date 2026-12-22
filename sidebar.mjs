// The sidebar of each topic (one per project, plus the shared guide). Starlight localizes these links:
// the French site shows the same tree, with each page's French version under fr/ (same path).
export const sidebars = {
  "guide": [
    {
      "label": "Start here",
      "translations": { "fr": "Commencer ici" },
      "items": [
        "internal/guide"
      ]
    },
    {
      "label": "Learn",
      "translations": { "fr": "Apprendre" },
      "items": [
        "internal/guide/1-learn/01-power-platform",
        "internal/guide/1-learn/02-how-the-project-works",
        "internal/guide/1-learn/03-react-in-web-resources"
      ]
    },
    {
      "label": "Set up",
      "translations": { "fr": "Installation" },
      "items": [
        {
          "label": "Install",
          "translations": { "fr": "Installer" },
          "collapsed": true,
          "items": [
            "internal/guide/2-set-up/01-install",
            "internal/guide/2-set-up/01-install/01-by-hand",
            "internal/guide/2-set-up/01-install/02-xrmtoolbox-tools"
          ]
        },
        "internal/guide/2-set-up/02-start-a-new-project"
      ]
    },
    {
      "label": "Your first feature",
      "translations": { "fr": "Votre première fonctionnalité" },
      "items": [
        "internal/guide/3-first-feature/first-feature",
        "internal/guide/3-first-feature/first-feature/01-brief",
        "internal/guide/3-first-feature/first-feature/02-build",
        "internal/guide/3-first-feature/first-feature/03-tests-and-component",
        "internal/guide/3-first-feature/first-feature/04-alert-flow",
        "internal/guide/3-first-feature/first-feature/05-check-and-show",
        "internal/guide/3-first-feature/first-feature/06-for-the-mentor"
      ]
    },
    {
      "label": "Build",
      "translations": { "fr": "Construire" },
      "items": [
        {
          "label": "Build a feature",
          "translations": { "fr": "Construire une fonctionnalité" },
          "collapsed": true,
          "items": [
            "internal/guide/4-build/build-a-feature",
            "internal/guide/4-build/build-a-feature/01-scaffold-and-config",
            "internal/guide/4-build/build-a-feature/02-rules-fields-page",
            "internal/guide/4-build/build-a-feature/03-page-and-mock-data",
            "internal/guide/4-build/build-a-feature/04-tests",
            "internal/guide/4-build/build-a-feature/05-button-and-build"
          ]
        },
        "internal/guide/4-build/read-real-data",
        "internal/guide/4-build/define-the-schema",
        "internal/guide/4-build/bilingual-english-french",
        {
          "label": "Add a UI component",
          "translations": { "fr": "Ajouter un composant UI" },
          "collapsed": true,
          "items": [
            "internal/guide/4-build/add-a-ui-component",
            "internal/guide/4-build/add-a-ui-component/01-display-component",
            "internal/guide/4-build/add-a-ui-component/02-field"
          ]
        },
        {
          "label": "Test and check",
          "translations": { "fr": "Tester et vérifier" },
          "collapsed": true,
          "items": [
            "internal/guide/4-build/test-and-check",
            "internal/guide/4-build/test-and-check/01-write-tests",
            "internal/guide/4-build/test-and-check/02-the-checks"
          ]
        }
      ]
    },
    {
      "label": "Flows",
      "translations": { "fr": "Flux" },
      "items": [
        {
          "label": "Build a flow",
          "translations": { "fr": "Construire un flux" },
          "collapsed": true,
          "items": [
            "internal/guide/5-flows/build-a-flow",
            "internal/guide/5-flows/build-a-flow/01-write-the-steps",
            "internal/guide/5-flows/build-a-flow/02-complete-example",
            "internal/guide/5-flows/build-a-flow/03-rules-and-testing"
          ]
        },
        {
          "label": "Flow patterns",
          "translations": { "fr": "Modèles de flux" },
          "collapsed": true,
          "items": [
            "internal/guide/5-flows/flow-patterns",
            "internal/guide/5-flows/flow-patterns/01-triggers-and-data",
            "internal/guide/5-flows/flow-patterns/02-decisions-and-loops",
            "internal/guide/5-flows/flow-patterns/03-variables-and-failure",
            "internal/guide/5-flows/flow-patterns/04-reliability",
            "internal/guide/5-flows/flow-patterns/05-connectors",
            "internal/guide/5-flows/flow-patterns/06-teams-and-web"
          ]
        },
        {
          "label": "Environment variables",
          "translations": { "fr": "Variables d'environnement" },
          "collapsed": true,
          "items": [
            "internal/guide/5-flows/environment-variables"
          ]
        },
        {
          "label": "Choice values",
          "translations": { "fr": "Valeurs de choix" },
          "collapsed": true,
          "items": [
            "internal/guide/5-flows/choice-values"
          ]
        }
      ]
    },
    {
      "label": "Ship",
      "translations": { "fr": "Livrer" },
      "items": [
        {
          "label": "Deploy",
          "translations": { "fr": "Déployer" },
          "collapsed": true,
          "items": [
            "internal/guide/6-ship/deploy",
            "internal/guide/6-ship/deploy/01-first-time",
            "internal/guide/6-ship/deploy/02-solution-and-table",
            "internal/guide/6-ship/deploy/03-web-resources-and-button",
            "internal/guide/6-ship/deploy/04-flow-and-try",
            "internal/guide/6-ship/deploy/05-export-import"
          ]
        },
        "internal/guide/6-ship/when-a-flow-fails",
        "internal/guide/6-ship/release"
      ]
    },
    {
      "label": "Maintain",
      "translations": { "fr": "Maintenir" },
      "items": [
        "internal/guide/7-maintain/maintain-the-kit-and-docs",
        "internal/guide/7-maintain/update-the-kit",
        "internal/guide/7-maintain/change-the-power-kit",
        "internal/guide/7-maintain/send-kit-changes-back",
        "internal/guide/7-maintain/write-the-docs",
        "internal/guide/7-maintain/publish-the-docs"
      ]
    },
    {
      "label": "Reference",
      "translations": { "fr": "Référence" },
      "items": [
        "internal/guide/8-reference",
        "internal/guide/8-reference/schema-flows-and-tools",
        {
          "label": "Project & Setup",
          "translations": { "fr": "Projet et configuration" },
          "collapsed": true,
          "items": [
            "internal/guide/8-reference/project/commands-and-configuration",
            "internal/guide/8-reference/project/commands",
            "internal/guide/8-reference/project/configuration",
            "internal/guide/8-reference/project/conventions",
            "internal/guide/8-reference/project/glossary"
          ]
        },
        {
          "label": "Web Resources & UI",
          "translations": { "fr": "Ressources web et UI" },
          "collapsed": true,
          "items": [
            "internal/guide/8-reference/web-resources/core-and-ui-components",
            "internal/guide/8-reference/web-resources/feature-files",
            "internal/guide/8-reference/web-resources/mock-dataverse"
          ]
        },
        {
          "label": "Tools",
          "translations": { "fr": "Outils" },
          "collapsed": true,
          "items": [
            "internal/guide/8-reference/tools/overview"
          ]
        }
      ]
    },
    {
      "label": "Help",
      "translations": { "fr": "Aide" },
      "items": [
        "internal/guide/9-help/access-and-security",
        "internal/guide/9-help/runtime-services",
        "internal/guide/9-help/troubleshooting"
      ]
    }
  ],
  "tools": [
    {
      "label": "Overview",
      "translations": { "fr": "Vue d'ensemble" },
      "items": [
        "tools"
      ]
    },
    {
      "label": "XrmToolBox CLI",
      "translations": { "fr": "CLI XrmToolBox" },
      "items": [
        "tools/xrmtoolbox-cli/overview",
        "tools/xrmtoolbox-cli/commands",
        "tools/xrmtoolbox-cli/building-cli-plugins"
      ]
    },
    {
      "label": "XrmToolBox Plugins & UI Kit",
      "translations": { "fr": "Greffons XrmToolBox et kit UI" },
      "items": [
        "tools/plugins/install-and-safety",
        "tools/plugins/flows-as-code",
        "tools/plugins/command-buttons",
        "tools/plugins/schema-as-code",
        "tools/plugins/solution-delta",
        "tools/plugins/web-resources-manager",
        "tools/plugins/xrmtools-ui"
      ]
    },
    {
      "label": "power-kit (TypeScript / npm)",
      "translations": { "fr": "power-kit (TypeScript / npm)" },
      "items": [
        "tools/libraries/power-kit",
        "tools/libraries/power-kit/getting-started",
        "tools/libraries/power-kit/showcase",
        "tools/libraries/power-kit/recipes",
        "tools/libraries/power-kit/core-api",
        "tools/libraries/power-kit/ui-forms-and-layout",
        "tools/libraries/power-kit/ui-data-and-dialogs",
        "tools/libraries/power-kit/ui-scheduler",
        "tools/libraries/power-kit/theming-and-accessibility",
        "tools/libraries/power-kit/schema-dsl",
        "tools/libraries/power-kit/faq-and-troubleshooting",
        "tools/libraries/power-kit/testing-and-contributing"
      ]
    },
    {
      "label": "power-flowkit (Python / PyPI)",
      "translations": { "fr": "power-flowkit (Python / PyPI)" },
      "items": [
        "tools/libraries/power-flowkit",
        "tools/libraries/power-flowkit/getting-started",
        "tools/libraries/power-flowkit/cookbook",
        "tools/libraries/power-flowkit/flows-and-triggers",
        "tools/libraries/power-flowkit/actions-and-control",
        "tools/libraries/power-flowkit/connectors-and-choices",
        "tools/libraries/power-flowkit/environment-variables",
        "tools/libraries/power-flowkit/expressions-and-checks",
        "tools/libraries/power-flowkit/building-and-packaging",
        "tools/libraries/power-flowkit/cli-and-import",
        "tools/libraries/power-flowkit/faq-and-troubleshooting",
        "tools/libraries/power-flowkit/contributing"
      ]
    }
  ],
  "nsep": [
    {
      "label": "NSEP",
      "translations": { "fr": "NSEP" },
      "items": [
        "internal/nsep",
        {
          "label": "Foundation",
          "translations": { "fr": "Fondation" },
          "collapsed": true,
          "items": [
            "internal/nsep/foundation/data-model",
            "internal/nsep/foundation/roles",
            "internal/nsep/foundation/help-pane",
            "internal/nsep/foundation/next-step",
            "internal/nsep/foundation/feedback",
            "internal/nsep/foundation/my-work",
            "internal/nsep/foundation/shared-flow-module",
            "internal/nsep/foundation/calculate-working-days",
            "internal/nsep/foundation/accessibility"
          ]
        },
        {
          "label": "Intake",
          "translations": { "fr": "Réception" },
          "collapsed": true,
          "items": [
            "internal/nsep/intake/shared-steps",
            "internal/nsep/intake/intake-email",
            "internal/nsep/intake/intake-gcforms",
            "internal/nsep/intake/intake-form-generator",
            "internal/nsep/intake/request-mail"
          ]
        },
        {
          "label": "GC Forms sync",
          "translations": { "fr": "Synchronisation Formulaires GC" },
          "collapsed": true,
          "items": [
            "internal/nsep/gcforms/gcforms-sync",
            "internal/nsep/gcforms/gcforms-sync-button",
            "internal/nsep/gcforms/gcforms-access"
          ]
        },
        {
          "label": "Requests & evaluations",
          "translations": { "fr": "Demandes et évaluations" },
          "collapsed": true,
          "items": [
            "internal/nsep/lifecycle/request-status",
            "internal/nsep/lifecycle/request-share",
            "internal/nsep/lifecycle/qtg-review",
            "internal/nsep/lifecycle/evaluation-completed",
            "internal/nsep/lifecycle/evaluation-periods",
            "internal/nsep/lifecycle/qualification-profile",
            "internal/nsep/lifecycle/deadlines"
          ]
        },
        {
          "label": "Calendar & scheduling",
          "translations": { "fr": "Calendrier et planification" },
          "collapsed": true,
          "items": [
            "internal/nsep/calendar/schedule-page",
            "internal/nsep/calendar/calendar-setup",
            "internal/nsep/calendar/evaluation-schedule",
            "internal/nsep/calendar/schedule-entry-moved",
            "internal/nsep/calendar/schedule-check"
          ]
        },
        {
          "label": "Migration & handover",
          "translations": { "fr": "Migration et passation" },
          "collapsed": true,
          "items": [
            "internal/nsep/operations/migration",
            "internal/nsep/operations/data-moves",
            "internal/nsep/operations/import-history",
            "internal/nsep/operations/practice-environment",
            "internal/nsep/operations/rollout",
            "internal/nsep/operations/handover"
          ]
        }
      ]
    }
  ],
  "tanbdn": [
    {
      "label": "TAN-BDN",
      "translations": { "fr": "TAN-BDN" },
      "items": [
        "internal/tan-bdn",
        {
          "label": "How the dialog is built (React)",
          "translations": { "fr": "Fonctionnement du dialogue (React)" },
          "collapsed": true,
          "items": [
            "internal/tan-bdn/react-architecture",
            "internal/tan-bdn/react-architecture/01-state-loading-approver",
            "internal/tan-bdn/react-architecture/02-saving-and-tests"
          ]
        },
        "internal/tan-bdn/switch-over",
        "internal/tan-bdn/approver-detection",
        {
          "label": "Acting sync",
          "translations": { "fr": "Synchronisation des intérimaires" },
          "collapsed": true,
          "items": [
            "internal/tan-bdn/acting-sync",
            "internal/tan-bdn/acting-sync/01-data-model",
            "internal/tan-bdn/acting-sync/02-quick-start",
            "internal/tan-bdn/acting-sync/03-flow-and-operation"
          ]
        },
        "internal/tan-bdn/request-confirmation",
        "internal/tan-bdn/request-decision",
        "internal/tan-bdn/request-approvals",
        "internal/tan-bdn/saved-submissions",
        "internal/tan-bdn/bilingual"
      ]
    },
    {
      "label": "History",
      "translations": { "fr": "Historique" },
      "items": [
        "internal/tan-bdn/history/tan-bdn-lessons"
      ]
    }
  ],
  "orgchart": [
    {
      "label": "OrgChart Tools",
      "translations": { "fr": "Outils OrgChart" },
      "items": [
        "internal/orgchart/orgchart-manager-sync",
        "internal/orgchart/orgchart-sync"
      ]
    }
  ]
};
