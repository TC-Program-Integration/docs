// The sidebar of each topic (one per project, plus the shared guide). Starlight localizes these links:
// the French site shows the same tree, with each page's French version under fr/ (same path).
export const sidebars = {
  "guide": [
    {
      "label": "Start here",
      "translations": { "fr": "Commencer ici" },
      "items": [
        "guide"
      ]
    },
    {
      "label": "Learn",
      "translations": { "fr": "Apprendre" },
      "items": [
        "guide/1-learn/01-power-platform",
        "guide/1-learn/02-how-the-project-works",
        "guide/1-learn/03-react-in-web-resources"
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
            "guide/2-set-up/01-install",
            "guide/2-set-up/01-install/01-by-hand",
            "guide/2-set-up/01-install/02-xrmtoolbox-tools"
          ]
        },
        "guide/2-set-up/02-start-a-new-project"
      ]
    },
    {
      "label": "Your first feature",
      "translations": { "fr": "Votre première fonctionnalité" },
      "items": [
        "guide/3-first-feature/first-feature",
        "guide/3-first-feature/first-feature/01-brief",
        "guide/3-first-feature/first-feature/02-build",
        "guide/3-first-feature/first-feature/03-tests-and-component",
        "guide/3-first-feature/first-feature/04-alert-flow",
        "guide/3-first-feature/first-feature/05-check-and-show",
        "guide/3-first-feature/first-feature/06-for-the-mentor"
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
            "guide/4-build/build-a-feature",
            "guide/4-build/build-a-feature/01-scaffold-and-config",
            "guide/4-build/build-a-feature/02-rules-fields-page",
            "guide/4-build/build-a-feature/03-page-and-mock-data",
            "guide/4-build/build-a-feature/04-tests",
            "guide/4-build/build-a-feature/05-button-and-build"
          ]
        },
        "guide/4-build/read-real-data",
        "guide/4-build/define-the-schema",
        "guide/4-build/bilingual-english-french",
        {
          "label": "Add a UI component",
          "translations": { "fr": "Ajouter un composant UI" },
          "collapsed": true,
          "items": [
            "guide/4-build/add-a-ui-component",
            "guide/4-build/add-a-ui-component/01-display-component",
            "guide/4-build/add-a-ui-component/02-field"
          ]
        },
        {
          "label": "Test and check",
          "translations": { "fr": "Tester et vérifier" },
          "collapsed": true,
          "items": [
            "guide/4-build/test-and-check",
            "guide/4-build/test-and-check/01-write-tests",
            "guide/4-build/test-and-check/02-the-checks"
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
            "guide/5-flows/build-a-flow",
            "guide/5-flows/build-a-flow/01-write-the-steps",
            "guide/5-flows/build-a-flow/02-complete-example",
            "guide/5-flows/build-a-flow/03-rules-and-testing"
          ]
        },
        {
          "label": "Flow patterns",
          "translations": { "fr": "Modèles de flux" },
          "collapsed": true,
          "items": [
            "guide/5-flows/flow-patterns",
            "guide/5-flows/flow-patterns/01-triggers-and-data",
            "guide/5-flows/flow-patterns/02-decisions-and-loops",
            "guide/5-flows/flow-patterns/03-variables-and-failure",
            "guide/5-flows/flow-patterns/04-reliability",
            "guide/5-flows/flow-patterns/05-connectors",
            "guide/5-flows/flow-patterns/06-teams-and-web"
          ]
        },
        {
          "label": "Environment variables",
          "translations": { "fr": "Variables d'environnement" },
          "collapsed": true,
          "items": [
            "guide/5-flows/environment-variables"
          ]
        },
        {
          "label": "Choice values",
          "translations": { "fr": "Valeurs de choix" },
          "collapsed": true,
          "items": [
            "guide/5-flows/choice-values"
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
            "guide/6-ship/deploy",
            "guide/6-ship/deploy/01-first-time",
            "guide/6-ship/deploy/02-solution-and-table",
            "guide/6-ship/deploy/03-web-resources-and-button",
            "guide/6-ship/deploy/04-flow-and-try",
            "guide/6-ship/deploy/05-export-import"
          ]
        },
        "guide/6-ship/when-a-flow-fails",
        "guide/6-ship/release"
      ]
    },
    {
      "label": "Maintain",
      "translations": { "fr": "Maintenir" },
      "items": [
        "guide/7-maintain/maintain-the-kit-and-docs",
        "guide/7-maintain/update-the-kit",
        "guide/7-maintain/change-the-power-kit",
        "guide/7-maintain/send-kit-changes-back",
        "guide/7-maintain/write-the-docs",
        "guide/7-maintain/publish-the-docs"
      ]
    },
    {
      "label": "Reference",
      "translations": { "fr": "Référence" },
      "items": [
        "guide/8-reference",
        "guide/8-reference/schema-flows-and-tools",
        {
          "label": "Project & Setup",
          "translations": { "fr": "Projet et configuration" },
          "collapsed": true,
          "items": [
            "guide/8-reference/project/commands-and-configuration",
            "guide/8-reference/project/commands",
            "guide/8-reference/project/configuration",
            "guide/8-reference/project/conventions",
            "guide/8-reference/project/glossary"
          ]
        },
        {
          "label": "Web Resources & UI",
          "translations": { "fr": "Ressources web et UI" },
          "collapsed": true,
          "items": [
            "guide/8-reference/web-resources/core-and-ui-components",
            "guide/8-reference/web-resources/feature-files",
            "guide/8-reference/web-resources/mock-dataverse"
          ]
        },
        {
          "label": "Tools",
          "translations": { "fr": "Outils" },
          "collapsed": true,
          "items": [
            "guide/8-reference/tools/overview",
            "guide/8-reference/tools/orgchart-manager-sync",
            "guide/8-reference/tools/orgchart-sync"
          ]
        }
      ]
    },
    {
      "label": "Help",
      "translations": { "fr": "Aide" },
      "items": [
        "guide/9-help/access-and-security",
        "guide/9-help/runtime-services",
        "guide/9-help/troubleshooting"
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
        "nsep",
        {
          "label": "Foundation",
          "translations": { "fr": "Fondation" },
          "collapsed": true,
          "items": [
            "nsep/foundation/data-model",
            "nsep/foundation/roles",
            "nsep/foundation/help-pane",
            "nsep/foundation/next-step",
            "nsep/foundation/feedback",
            "nsep/foundation/my-work",
            "nsep/foundation/shared-flow-module",
            "nsep/foundation/calculate-working-days"
          ]
        },
        {
          "label": "Intake",
          "translations": { "fr": "Réception" },
          "collapsed": true,
          "items": [
            "nsep/intake/shared-steps",
            "nsep/intake/intake-email",
            "nsep/intake/intake-gcforms",
            "nsep/intake/intake-form-generator"
          ]
        },
        {
          "label": "GC Forms sync",
          "translations": { "fr": "Synchronisation Formulaires GC" },
          "collapsed": true,
          "items": [
            "nsep/gcforms/gcforms-sync",
            "nsep/gcforms/gcforms-sync-button",
            "nsep/gcforms/gcforms-access"
          ]
        },
        {
          "label": "Requests & evaluations",
          "translations": { "fr": "Demandes et évaluations" },
          "collapsed": true,
          "items": [
            "nsep/lifecycle/request-status",
            "nsep/lifecycle/request-share",
            "nsep/lifecycle/qtg-review",
            "nsep/lifecycle/evaluation-completed",
            "nsep/lifecycle/evaluation-periods",
            "nsep/lifecycle/qualification-profile",
            "nsep/lifecycle/deadlines"
          ]
        },
        {
          "label": "Calendar & scheduling",
          "translations": { "fr": "Calendrier et planification" },
          "collapsed": true,
          "items": [
            "nsep/calendar/schedule-page",
            "nsep/calendar/calendar-setup",
            "nsep/calendar/evaluation-schedule",
            "nsep/calendar/schedule-entry-moved",
            "nsep/calendar/schedule-check"
          ]
        },
        {
          "label": "Migration & handover",
          "translations": { "fr": "Migration et passation" },
          "collapsed": true,
          "items": [
            "nsep/operations/migration",
            "nsep/operations/import-history",
            "nsep/operations/practice-environment",
            "nsep/operations/rollout",
            "nsep/operations/handover"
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
        "tan-bdn",
        {
          "label": "How the dialog is built (React)",
          "translations": { "fr": "Fonctionnement du dialogue (React)" },
          "collapsed": true,
          "items": [
            "tan-bdn/react-architecture",
            "tan-bdn/react-architecture/01-state-loading-approver",
            "tan-bdn/react-architecture/02-saving-and-tests"
          ]
        },
        "tan-bdn/switch-over",
        "tan-bdn/approver-detection",
        {
          "label": "Acting sync",
          "translations": { "fr": "Synchronisation des intérimaires" },
          "collapsed": true,
          "items": [
            "tan-bdn/acting-sync",
            "tan-bdn/acting-sync/01-data-model",
            "tan-bdn/acting-sync/02-quick-start",
            "tan-bdn/acting-sync/03-flow-and-operation"
          ]
        },
        "tan-bdn/request-confirmation",
        "tan-bdn/request-decision",
        "tan-bdn/request-approvals",
        "tan-bdn/saved-submissions",
        "tan-bdn/bilingual"
      ]
    },
    {
      "label": "History",
      "translations": { "fr": "Historique" },
      "items": [
        "tan-bdn/history/tan-bdn-lessons"
      ]
    }
  ]
};
