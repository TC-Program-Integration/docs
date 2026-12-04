---
title: "English and Canadian French"
---

The request page and Support submissions hub have a **Français / English** button at the top.
It changes the interface immediately without remounting the form or clearing answers. The first
language is the one the user chose before (kept in this browser, only once they press the button),
otherwise their Dynamics language (French when it is 1036), otherwise the browser's. If browser
storage is blocked, switching still works for the current page. The document language changes to
`fr-CA` or `en-CA` for assistive technology.

Everything the application writes is in French: headings, field labels, hints, placeholders,
choices, Yes/No answers, validation messages, the approver help, progress and warning messages,
buttons, the submissions lists and the ribbon command's dialogs. The command runs in the app,
outside the page, so it follows the Dynamics language. Position, approver, plan and employee
names, destinations, identifiers, typed answers, emails and Dataverse error details stay exactly
as stored or returned.

The Power Apps shell and native plan picker use the user's Power Apps language settings; this
button controls the custom TAN/BDN pages only.

## How the text is translated

- **Kit words** (Next, Loading, Required, the switch itself) come from the UI kit's language
  system in `packages/power-kit/ui/i18n/`, so the same words are used in every feature.
- **This feature's messages** are two typed catalogues in `src/features/tan-bdn-request/i18n/`:
  `en/` holds the English, `fr/` the French, and the French has the English's type. A missing
  key or a wrong parameter is a compile error, and a test checks that no French message is empty.
  Messages with values are functions, for example `positionNoManager(position)`.
- **Reading a message:** components call `useMessages()` and read `m.key`. Code outside React
  uses `text(language, key, ...args)`, and code that produces a message for later (rules,
  progress, errors) uses `msg(key, ...args)`, which is drawn again whenever the language changes.
  Errors for the user are a `MessageError` and are shown with `errorText`.
- **Field text** (label, hint, placeholder, required message, extra options) is in `fr/fields.ts`
  by field name. **Choice labels** (Dataverse option sets, Yes/No, transportation modes,
  approval statuses) are in `fr/choices.ts`: Dataverse has no French labels for these options
  (checked 2026-10-30), so they are kept here. A choice that is not listed is shown in English.
- `page/language.tsx` builds a translated presentation copy of the form; the reducer, conditional
  rules and save payload keep using the original values and labels. Both direct plan launches and
  the Support hub show the same `LanguageBar` (the kit's switch); `mountPage` gives both the
  language. Existing saved requests remain read-only.

A message key and its two texts, as the `en/` and `fr/` files hold them (a sketch of the shape):

```ts
// en/messages.ts
export const messages = { "request.saved": "Your request was saved." };

// fr/messages.ts
export const messages = { "request.saved": "Votre demande a été enregistrée." };
```

To add a text, add the key to `en/` and its French to `fr/`, then use it. To add a field or
choice, add its French to `fr/fields.ts` or `fr/choices.ts`.

## Preview and verify

```powershell
pnpm dv:preview tan-bdn-request --data tools/preview/manager-data.json
pnpm exec playwright test
pnpm exec playwright test --config playwright.manager.config.ts
```

Open `http://localhost:5600/?feature=tan-bdn-request&hub=1`. Try both languages before and after
entering answers, all three plan types, and a saved request. Browser tests verify retained answers,
purpose restrictions, French validation, unchanged saved IDs, persisted language preferences,
blocked storage, and the read-only manager view.

## Update the existing web resources

Build with `node tools/build.mjs`. This change needs **both the JavaScript and CSS** uploads.
For the Support page currently shown in the app, preserve these existing resource names:

| Existing resource name | Local build file |
|---|---|
| `nopspi_nopspi_tan_bdn_view_page` | `dist/nopspi_tan_bdn_request_page.js` |
| `nopspi_nopspi_support_tan_bdn_request_page` | `dist/nopspi_tan_bdn_request_page.css` |

For the standard plan dialog, update `nopspi_tan_bdn_request_page.js` and
`nopspi_tan_bdn_request_page.css` with the corresponding files above. The HTML and command
resources do not need changing for the language switch. Save and publish the updated resources
in development/Sandbox, then close and reopen the page after refreshing. Move to production
through the project's solution deployment process.
