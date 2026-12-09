---
title: "Construire une fonctionnalité : 3. Le composant de page et les données simulées"
sidebar:
  label: "Le composant de page et les données simulées"
---

> Partie 3 de 5 de l'exemple complet dans [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/).

## 6, suite : le composant

```tsx
/** La page Site visit : charge les options, valide le formulaire et enregistre la visite. */
export function SiteVisitPage() {
  const [values, setValues] = useState(
    () =>
      Object.fromEntries(names.map((name) => [name, emptyValue(fieldSpecs[name])])) as Record<FieldName, FieldValue>,
  );
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [options, setOptions] = useState<Partial<Record<FieldName, Option[]>>>({});
  const [source, setSource] = useState<SourceRecord>();

  // Le motif n'est demandé que pour une visite annulée
  const askReason = needsReason(parseChoice(values.status as string));
  const isVisible = (name: string) => name !== "cancelReason" || askReason;

  const bar = useSaveBar(async (): Promise<SaveResult | false> => {
    if (!source) return false;
    const required = checkRequired(fieldSpecs, values, isVisible);
    if (required.first) {
      setErrors(required.errors);
      focusField(fieldSpecs[required.first]);
      return false;
    }
    const typed = toValues(values);
    const problem = validate(typed);
    if (problem) {
      setErrors({ [problem.field]: problem.message });
      focusField(fieldSpecs[problem.field]);
      return false;
    }
    // Si l'association des inspecteurs échoue, createThen supprime de nouveau la visite : rien n'est à moitié enregistré.
    const id = await createThen(table, await toPayload(typed, source), (visitId) =>
      associate({ table, id: visitId }, Config.inspectors.relationship, {
        table: Config.inspectors.table,
        ids: typed.inspectors,
      }),
    );
    return { message: "Saved. Close this dialog, or open the new visit.", open: () => openRecord(table, id) };
  });

  // Lit l'enregistrement source et charge les options une seule fois.
  const { ready, loadFailed } = bar;
  useEffect(() => {
    let current = true;
    const stale = () => !current;
    void (async () => {
      try {
        const record = readSourceRecord();
        const [status, inspectors] = await Promise.all([fieldSpecs.status.load(), fieldSpecs.inspectors.load()]);
        if (stale()) return;
        setSource(record);
        setOptions({ status, inspectors });
        ready();
      } catch (error) {
        if (!stale()) loadFailed(error);
      }
    })();
    return () => {
      current = false;
    };
  }, [ready, loadFailed]);

  const change = (name: string, value: FieldValue) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  /** Remplit le formulaire avec des valeurs d'exemple (hors production uniquement). */
  const fillTestData = () => {
    const tag = Math.random().toString(36).slice(2, 7).toUpperCase();
    setValues((previous) => ({ ...previous, name: `TEST ${tag}`, status: options.status?.[0]?.value ?? "" }));
  };

  return (
    <FormContext.Provider value={{ specs: fieldSpecs, values, errors, options, locked: {}, isVisible, change }}>
      <Page title="Site visit">
        <TestDataBox onFill={fillTestData} />
        <Section title="Visit">
          <Field name="name" />
          <Row>
            <Field name="visitDate" />
            <Field name="status" />
          </Row>
          <Field name="cancelReason" />
        </Section>
        <Section title="People">
          <Field name="inspectors" />
        </Section>
        <SaveBar bar={bar} />
      </Page>
    </FormContext.Provider>
  );
}
```

Parcourons ce code :

- **État.** `values` contient ce que l'utilisateur a saisi (le texte tel que tapé, les identifiants cochés pour les cases à cocher), `errors` les messages sous les champs, `options` les listes chargées. La saisie appelle `change`, qui met à jour `values` et efface l'erreur de ce champ.
- **Un champ demandé à l'occasion seulement.** `askReason` est calculé à partir du statut à chaque rendu ; `isVisible` indique que `cancelReason` n'est affiché qu'à ce moment, et `<Field>` n'affiche rien autrement. `checkRequired(fieldSpecs, values, isVisible)` ignore les champs qui ne sont pas affichés, de sorte que le motif est obligatoire exactement pendant qu'il est affiché. Il n'y a aucun appel « show » ou « hide » à ne pas oublier.
- **Chargement.** Un seul effet lit l'enregistrement source et les options à l'ouverture de la page, puis appelle `ready()` pour activer Enregistrer, ou `loadFailed(error)`, qui affiche l'erreur et garde Enregistrer désactivé. La vérification `stale()` ignore la réponse si la page a été fermée entre-temps.
- **`toPayload`** est le seul endroit où les valeurs rencontrent les noms de colonnes. Les valeurs facultatives valent `null` lorsqu'elles sont vides.
- **Enregistrement.** `useSaveBar` prend la fonction qui signifie « enregistrer » : vérifier les champs obligatoires, puis les règles, puis écrire. `createThen` crée la visite et exécute l'opération suivante (le lien N:N). Si l'opération suivante échoue, il supprime de nouveau la visite et le message d'erreur indique « Nothing was saved », de sorte qu'il n'y a jamais d'enregistrement à moitié enregistré. Retourner `false` arrête sans message (les erreurs sont déjà à l'écran).
- **Disposition.** `Page`, `Section` et `Row` forment la mise en page ; `Field` affiche un champ par son nom ; `SaveBar` affiche l'état, Enregistrer et Ouvrir l'enregistrement.
- La commande (`command/index.ts`) ne nécessite aucun changement : elle ouvre déjà cette page pour l'enregistrement du formulaire.

## 7. Données simulées pour l'aperçu et les tests

L'aperçu et les tests s'exécutent sur un Dataverse simulé. Ajoutez la nouvelle table, le choix, la relation et un second utilisateur aux données, à la fois dans `tools/preview/mock-data.json` (pour faire des essais) et dans `test/fixtures/mock-data.json` (pour les tests). `pnpm dv:pull` écrit la table et ses choix pour vous ; ajoutez la relation et l'utilisateur à la main :

```powershell
pnpm dv:pull pidev_sitevisit --columns pidev_status --name-field pidev_name --into tools/preview/mock-data.json
pnpm dv:pull pidev_sitevisit --columns pidev_status --name-field pidev_name --into test/fixtures/mock-data.json
```

Dans les deux cas, les données contiennent alors (`dv:pull` écrit aussi `idField`, par défaut `pidev_sitevisitid`) :

```json
"tables": {
  "pidev_sitevisit": { "nameField": "pidev_name", "entitySet": "pidev_sitevisits", "records": [] },
  "systemuser": { "nameField": "fullname", "records": [
    { "systemuserid": "11111111-1111-1111-1111-111111111111", "fullname": "Preview User" },
    { "systemuserid": "11111111-1111-1111-1111-111111111112", "fullname": "Sam Inspector" }
  ] }
},
"choices": {
  "pidev_sitevisit.pidev_status": [[1, "Planned"], [2, "Done"], [3, "Cancelled"]]
},
"relationships": {
  "pidev_sitevisit_inspectors": { "Entity1LogicalName": "pidev_sitevisit", "Entity2LogicalName": "systemuser" }
}
```

(Conservez les clés existantes ; ajoutez celles-ci. La table `systemuser` contient déjà l'utilisateur de l'aperçu.)
Le format est décrit dans [Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#format-du-fichier-de-données). L'aperçu se recharge automatiquement et affiche la page ; le panneau de journalisation énumère chaque écriture qu'elle effectuerait.

---

**Précédent :** [2. Règles, champs et assistants de la page](/docs/fr/internal/guide/4-build/build-a-feature/02-rules-fields-page/) · **Suivant :** [4. Tests](/docs/fr/internal/guide/4-build/build-a-feature/04-tests/)
