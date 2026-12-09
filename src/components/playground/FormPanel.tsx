import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Field,
  FormContext,
  Row,
  SaveBar,
  Section,
  checkRequired,
  date,
  focusField,
  number,
  text,
  useLanguage,
  useSaveBar,
  useUiStrings,
  type FieldSpec,
  type FieldValue,
  type Language,
} from "@tc-program-integration/power-kit/ui";

const teamSpec: Extract<FieldSpec, { kind: "select" }> = {
  kind: "select",
  id: "demo-team",
  label: { en: "Team", fr: "Équipe" },
  required: true,
  load: async (language?: Language) =>
    language === "fr"
      ? [
          { value: "sales", label: "Ventes" },
          { value: "support", label: "Soutien" },
          { value: "finance", label: "Finances" },
        ]
      : [
          { value: "sales", label: "Sales" },
          { value: "support", label: "Support" },
          { value: "finance", label: "Finance" },
        ],
};

const regionsSpec: Extract<FieldSpec, { kind: "checkboxes" }> = {
  kind: "checkboxes",
  id: "demo-regions",
  label: { en: "Affected regions", fr: "Régions concernées" },
  load: async (language?: Language) =>
    language === "fr"
      ? [
          { value: "east", label: "Est" },
          { value: "central", label: "Centre" },
          { value: "west", label: "Ouest" },
        ]
      : [
          { value: "east", label: "East" },
          { value: "central", label: "Central" },
          { value: "west", label: "West" },
        ],
};

const fieldSpecs: Record<string, FieldSpec> = {
  topic: text({
    id: "demo-topic",
    label: { en: "Callback topic", fr: "Sujet du rappel" },
    hint: {
      en: "Clear required input to test focus & validation",
      fr: "Videz le champ pour tester le focus et la validation",
    },
    required: true,
    maxLength: 160,
  }),
  team: teamSpec,
  targetDate: date({
    id: "demo-date",
    label: { en: "Preferred date", fr: "Date souhaitée" },
  }),
  hours: number({
    id: "demo-hours",
    label: { en: "Estimated hours", fr: "Heures estimées" },
    min: 1,
    step: 0.5,
  }),
  regions: regionsSpec,
  notes: text({
    id: "demo-notes",
    label: { en: "Notes", fr: "Notes" },
    rows: 3,
  }),
};

export function FormPanel() {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const fr = language === "fr";
  const [values, setValues] = useState<Record<string, FieldValue>>({
    topic: fr ? "Renouvellement Contoso" : "Contoso Enterprise Renewal",
    team: "support",
    targetDate: "2026-10-20",
    hours: "2.5",
    regions: ["east"],
    notes: "",
  });
  const [options, setOptions] = useState<Partial<Record<string, { value: string; label: string }[]>>>({});
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [savedSnapshot, setSavedSnapshot] = useState("");

  const bar = useSaveBar(async () => {
    const check = checkRequired(fieldSpecs, values, () => true, strings);
    if (check.first) {
      setErrors(check.errors);
      focusField(fieldSpecs[check.first]);
      return false;
    }
    setSavedSnapshot(`${String(values.topic)} (${String(values.team || "-")})`);
    return {
      message: {
        en: "Validated & simulated save.",
        fr: "Validation et enregistrement simulé réussis.",
      },
    };
  });

  const { ready } = bar;
  useEffect(() => {
    let cancelled = false;
    Promise.all([teamSpec.load(language), regionsSpec.load(language)]).then(([team, regions]) => {
      if (cancelled) return;
      setOptions({ team, regions });
      ready();
    });
    return () => {
      cancelled = true;
    };
  }, [language, ready]);

  return (
    <FormContext.Provider
      value={{
        specs: fieldSpecs,
        values,
        errors,
        options,
        locked: {},
        isVisible: () => true,
        change: (name, value) => {
          setValues((prev) => ({ ...prev, [name]: value }));
          setErrors((prev) => ({ ...prev, [name]: undefined }));
        },
      }}
    >
      <div className="pk-demo-stack">
        <Alert title={fr ? "Mode démonstration" : "Interactive sandbox"}>
          {fr
            ? "Testez le bilinguisme, les thèmes/contraste (icône engrenage) et les erreurs accessibles de SaveBar."
            : "Try live EN/FR switching, theme & high-contrast settings (gear icon), and accessible SaveBar validation."}
        </Alert>
        <div className="pk-demo-inline">
          <Badge>{fr ? "Brouillon" : "Draft"}</Badge>
          <Badge tone="accent">React 19</Badge>
          <Badge tone="success">{fr ? "Sans alias" : "Zero-alias"}</Badge>
          <Badge tone="warning">WCAG AA</Badge>
        </div>
        <Section title={fr ? "Détails de la demande" : "Request details"}>
          <Row>
            <Field name="topic" />
            <Field name="team" />
          </Row>
          <Row>
            <Field name="targetDate" />
            <Field name="hours" />
          </Row>
          <Field name="regions" />
          <Field name="notes" />
        </Section>
        {savedSnapshot ? (
          <Alert kind="success">
            {fr ? `Dernier aperçu enregistré : ${savedSnapshot}` : `Last simulated save: ${savedSnapshot}`}
          </Alert>
        ) : null}
        <div className="pk-demo-inline">
          <SaveBar bar={bar} />
          <Button
            id="demo-clear"
            secondary
            onClick={() => {
              setValues({
                topic: "",
                team: "",
                targetDate: "",
                hours: "",
                regions: [],
                notes: "",
              });
              setErrors({});
              setSavedSnapshot("");
            }}
          >
            {fr ? "Vider pour tester la validation" : "Clear fields to test validation"}
          </Button>
        </div>
      </div>
    </FormContext.Provider>
  );
}
