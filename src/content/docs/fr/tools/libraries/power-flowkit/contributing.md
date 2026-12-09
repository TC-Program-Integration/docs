---
title: "Architecture des modules et contribution"
sidebar:
  label: "Architecture et contribution"
---

> **Pour :** parcourir la structure interne de `src/flowkit/`, exécuter localement les outils de formatage, typage et tests, et publier de nouvelles versions de `power-flowkit` sur PyPI.

## Organisation interne des modules

Tout flux importe depuis `flowkit` (`src/flowkit/__init__.py`). En interne, les couches s'importent strictement de bas en haut pour éviter tout cycle d'importation :

| Dossier / fichier | Rôle |
|---|---|
| `src/flowkit/types.py` | Alias partagés : `Json`, `Action`, `Actions`, `RunAfter` |
| `src/flowkit/actions/` | Aides Logic Apps sans connecteur : `ordering`, `variables`, `control`, `data`, `web`, `errors`, `options`, `conditions` |
| `src/flowkit/connectors/` | Connecteurs et déclencheurs : `base` (`connector`, `CONNECTORS`), `dataverse`, `sharepoint`, `outlook`, `teams`, `users` et `choices` |
| `src/flowkit/triggers/` | Déclencheurs intégrés (`recurrence`, `manual_trigger`, `http_request_trigger`) et `trigger_options` |
| `src/flowkit/check/` | Moteur statique : `checker` (`check`, `FlowCheckError`), `rules`, `references` et fonctions reconnues (`functions.py`) |
| `src/flowkit/build/` | Empaquetage : `flow`, `solution`, `environment`, `settings`, `membership`, `output`, `links`, `loader`, `xml` |
| `src/flowkit/templates/` | Gabarits XML `string.Template` (`solution.xml`, `customizations.xml`, `workflow.xml`, `connectionreference.xml`, `environment-variable.xml`, `root-component*.xml`, `content-types.xml`) |

Si Power Automate ajoute une nouvelle fonction d'expression, déclarez-la dans `_NAMES` de `src/flowkit/check/functions.py`.

## Développement et vérifications locales

Prérequis : **[uv](https://docs.astral.sh/uv/)** :

```powershell
git clone https://github.com/TC-Program-Integration/power-flowkit.git
cd power-flowkit
uv sync
uv run black --check .
uv run ruff check .
uv run pyright
uv run python -m unittest discover -s tests -t . -p "test_*.py"
```

| Outil | Configuration |
|---|---|
| `black` | Longueur 120 caractères, cible Python `3.10` |
| `ruff` | Règles `E`, `W`, `F`, `I`, `B`, `UP`, `SIM`, `C4`, `RUF`, `D` (docstrings PEP 257 obligatoires) |
| `pyright` | Vérification de types en mode `strict` sur `src/` et `tests/` |
| `unittest` | Tests dans `tests/{actions,build,check,connectors,triggers}/` et flux d'exemple dans `tests/fixtures/` |

## Règles du dépôt

- **Bibliothèque standard uniquement** (`dependencies = []` dans `pyproject.toml`).
- **Docstrings PEP 257** obligatoires sur chaque module, classe, fonction et méthode.
- **Moins de 175 lignes par fichier** : découpez en sous-modules ciblés.
- **Propreté publique** : aucune adresse interne, identifiant de locataire ni secret.

## Publication sur PyPI (mainteneurs)

Le workflow `.github/workflows/publish.yml` publie via l'authentification de confiance OpenID PyPI sur chaque tag annoté `v*` :

```powershell
uv version --bump patch
git commit -am "2.5.2"
git tag -a v2.5.2 -m 2.5.2
git push --follow-tags
```
