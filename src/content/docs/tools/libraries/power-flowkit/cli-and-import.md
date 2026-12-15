---
title: "Command line, import & drift detection"
sidebar:
  label: "CLI, import & diff"
---

> **For:** running `power-flowkit` from the terminal (`flowkit`), turning a flow built in the designer into Python, and detecting drift between your code and a deployed flow. Available since `v2.6.0`.

The `flowkit` command (also `python -m flowkit`) follows the project layout the library already uses: `flows/<name>/flow.py`, `flows/solution.json`, and output in `flows/out/`.

| Command | What it does | Exit code |
|---|---|---|
| `flowkit new <name>` | Creates `flows/<name>/flow.py` (and `flows/solution.json` if missing). Refuses to overwrite. | `1` on a bad name or existing flow |
| `flowkit check [paths] [--schema FILE]` | Loads each flow and prints the problems `check()` finds. Paths can be a flows folder, a flow folder or `flow.py` files (default `./flows`). | `1` if any problem |
| `flowkit build [--flows-dir D] [--out D] [--only SOLUTION]` | Checks every flow, then writes `out/<Key>/flow.json`, `out/flows.json` and one zip per solution. Prints warnings from `solutions_for()`. | `1` on a check or settings error |
| `flowkit diff <deployed> [--flow FOLDER] [--format text\|json]` | Compares a built flow with an exported `flow.json`, a bare definition or a solution zip. | `0` identical, `1` drift |
| `flowkit import <export> [options]` | Writes `flows/<name>/flow.py` from an exported flow. | `1` on errors, or with `--strict` if anything is unmapped |

## Detecting drift with `flowkit diff`

```powershell
flowkit build
flowkit diff exported-solution.zip --flow overdue-tasks
flowkit diff deployed-flow.json --flow overdue-tasks --format json   # for CI
```

Differences are path-qualified, for example `actions.List_rows.inputs.parameters.table: 'a' -> 'b'`, `actions.Foo: added` (only in the deployed flow) or `actions.Bar: removed`. Key order is ignored; list order is not. Values Power Automate fills in by itself are ignored: the `defaultValue` of `$connections` and `$authentication`, and every `operationMetadataId`. In a zip with several workflows the flow is picked by its workflow GUID, then by name.

## Importing a flow built in the designer

```powershell
flowkit import export.zip --workflow Overdue --name "Overdue tasks"
flowkit import flow.json --strict            # CI: fail if anything is unmapped
flowkit import flow.json --stdout            # print instead of writing
```

| Option | Meaning |
|---|---|
| `--name`, `--key`, `--folder` | Display name, PascalCase key and folder name (defaults come from the file name) |
| `--workflow TEXT` | Part of the workflow file name, for a zip holding several flows |
| `--flows-dir D` | Where `flows/<folder>/flow.py` is written (default `flows`) |
| `--force` | Overwrite an existing `flow.py` |
| `--stdout` | Print the file instead of writing it |
| `--strict` | Write nothing and exit `1` if any action, trigger or definition part is unmapped |

How it maps:

- A helper call (`compose`, `foreach`, `condition`, `dataverse`, `send_email`, `http`, `recurrence`...) is written **only if the real helper rebuilds the exported action exactly**. Otherwise the action is kept as a raw dict with an `# unmapped: <type>` comment, so no key is ever dropped.
- Connector actions use a specific helper when one fits (Dataverse, Outlook `send_email`, Teams, Office 365 Users, SharePoint `sharepoint_items`), else the generic `connector()`.
- A scope whose actions all run one after the other is written with `chain()`. Any other scope gets an explicit `runAfter` on every action and no `chain()`, because `chain()` would attach later actions to the wrong predecessor.
- Existing connection reference names are carried over as `connection_references`.
- Parts a `Flow` cannot hold (extra `parameters`, `outputs`, `staticResults`) are reported as unmapped and noted at the top of the file.

The result is a **starting point**: read the `# unmapped:` comments, then run `flowkit check` and `flowkit diff` against the export (it should report no differences).

## Examples

`examples/error-handling`, `examples/parallel-branches` and `examples/secure-http` in the repository each hold a `flow.py` and a README; a test builds all of them.
