// The sidebar of each topic (one per project, plus the shared guide and the French pages).
export const sidebars = {
  "guide": [
    {
      "label": "Start here",
      "items": [
        "guide"
      ]
    },
    {
      "label": "Learn",
      "items": [
        "guide/1-learn/01-power-platform",
        "guide/1-learn/02-how-the-project-works",
        "guide/1-learn/03-react-in-web-resources"
      ]
    },
    {
      "label": "Set up",
      "items": [
        {
          "label": "Install",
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
      "items": [
        {
          "label": "Build a feature",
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
        {
          "label": "Add a UI component",
          "collapsed": true,
          "items": [
            "guide/4-build/add-a-ui-component",
            "guide/4-build/add-a-ui-component/01-display-component",
            "guide/4-build/add-a-ui-component/02-field"
          ]
        },
        {
          "label": "Test and check",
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
      "items": [
        {
          "label": "Build a flow",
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
          "collapsed": true,
          "items": [
            "guide/5-flows/environment-variables"
          ]
        },
        {
          "label": "Choice values",
          "collapsed": true,
          "items": [
            "guide/5-flows/choice-values"
          ]
        }
      ]
    },
    {
      "label": "Ship",
      "items": [
        {
          "label": "Deploy",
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
      "items": [
        "guide/7-maintain/update-the-kit",
        "guide/7-maintain/send-kit-changes-back",
        "guide/7-maintain/write-the-docs",
        "guide/7-maintain/publish-the-docs"
      ]
    },
    {
      "label": "Reference",
      "items": [
        "guide/8-reference",
        {
          "label": "Project & Setup",
          "collapsed": true,
          "items": [
            "guide/8-reference/project/commands",
            "guide/8-reference/project/configuration",
            "guide/8-reference/project/conventions",
            "guide/8-reference/project/glossary"
          ]
        },
        {
          "label": "Web Resources & UI",
          "collapsed": true,
          "items": [
            "guide/8-reference/web-resources/core-api",
            "guide/8-reference/web-resources/ui-components",
            "guide/8-reference/web-resources/ui-components-data",
            "guide/8-reference/web-resources/feature-files",
            "guide/8-reference/web-resources/mock-dataverse"
          ]
        },
        {
          "label": "Schema",
          "collapsed": true,
          "items": [
            "guide/8-reference/schema/schema-dsl"
          ]
        },
        {
          "label": "Flows",
          "collapsed": true,
          "items": [
            "guide/8-reference/flows/flowkit",
            "guide/8-reference/flows/flowkit-options",
            "guide/8-reference/flows/flowkit-layout",
            "guide/8-reference/flows/flow-expressions"
          ]
        },
        {
          "label": "Tools",
          "collapsed": true,
          "items": [
            "guide/8-reference/tools/overview",
            "guide/8-reference/tools/schema-as-code",
            "guide/8-reference/tools/web-resources-manager",
            "guide/8-reference/tools/command-buttons",
            "guide/8-reference/tools/flows-as-code",
            "guide/8-reference/tools/orgchart-manager-sync",
            "guide/8-reference/tools/orgchart-sync"
          ]
        }
      ]
    },
    {
      "label": "Help",
      "items": [
        "guide/9-help/access-and-security",
        "guide/9-help/runtime-services",
        "guide/9-help/troubleshooting"
      ]
    }
  ],
  "nsep": [
    {
      "label": "NSEP",
      "items": [
        "nsep",
        {
          "label": "Foundation",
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
          "collapsed": true,
          "items": [
            "nsep/gcforms/gcforms-sync",
            "nsep/gcforms/gcforms-sync-button",
            "nsep/gcforms/gcforms-access"
          ]
        },
        {
          "label": "Requests & evaluations",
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
      "items": [
        "tan-bdn",
        {
          "label": "How the dialog is built (React)",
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
          "collapsed": true,
          "items": [
            "tan-bdn/acting-sync",
            "tan-bdn/acting-sync/01-data-model",
            "tan-bdn/acting-sync/02-quick-start",
            "tan-bdn/acting-sync/03-flow-and-operation"
          ]
        },
        "tan-bdn/request-confirmation",
        "tan-bdn/saved-submissions",
        "tan-bdn/bilingual"
      ]
    },
    {
      "label": "History",
      "items": [
        "tan-bdn/history/tan-bdn-lessons"
      ]
    }
  ],
  "fr": [
    {
      "label": "Commencer ici",
      "items": [
        "fr"
      ]
    },
    {
      "label": "Apprendre",
      "items": [
        "fr/1-apprendre/01-power-platform",
        "fr/1-apprendre/02-fonctionnement-du-projet",
        "fr/1-apprendre/03-react-dans-les-ressources-web"
      ]
    },
    {
      "label": "Installation",
      "items": [
        "fr/2-installation/01-installer",
        "fr/2-installation/02-nouveau-projet"
      ]
    },
    {
      "label": "Première fonctionnalité",
      "items": [
        "fr/3-premiere-fonctionnalite/premiere-fonctionnalite"
      ]
    },
    {
      "label": "Construire",
      "items": [
        "fr/4-construire/construire-une-fonctionnalite",
        "fr/4-construire/bilinguisme-et-francais",
        "fr/4-construire/definir-le-schema",
        "fr/4-construire/ajouter-un-composant-ui"
      ]
    },
    {
      "label": "Flux",
      "items": [
        "fr/5-flux/construire-un-flux"
      ]
    },
    {
      "label": "Livrer",
      "items": [
        "fr/6-livrer/deployer-et-livrer"
      ]
    },
    {
      "label": "Maintenir",
      "items": [
        "fr/7-maintenir/maintenir-le-kit-et-la-doc"
      ]
    },
    {
      "label": "Référence",
      "items": [
        "fr/8-reference",
        "fr/8-reference/commandes-et-configuration",
        "fr/8-reference/core-et-composants-ui",
        "fr/8-reference/schema-flux-et-outils"
      ]
    },
    {
      "label": "Aide",
      "items": [
        "fr/9-aide/acces-securite-et-depannage"
      ]
    }
  ]
};
