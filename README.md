# ATH Business Hub

A business resource portal (guides, funding programs, updates and a personalized checklist) built with React and Vite. Every word shown on the site is read from files in this repository, so it can be translated by adding files. No code changes are needed.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm start` | Same, and opens the browser |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the production build at http://127.0.0.1:4173 |

## Where the text lives

| Source files (English) | Translated files | Format | Used for |
|---|---|---|---|
| `locales/en/*.json` | `locales/{lang}/*.json` | JSON | Interface text: navigation, headings, buttons, page intros |
| `content/src/fieldConfig/*.json` | `content/src/translations/{lang}/fieldConfig/*.json` | JSON | Guides, updates, checklist questions and tasks, form labels |
| `content/src/fundings/*.md` | `content/src/translations/{lang}/fundings/*.md` | Markdown | Funding programs (one file per program) |

`{lang}` is the language code, for example `fr` or `es`.

## Settings for Acumen Translation Hub

Add three rows under **Files to translate**:

| Source files | Translated files | Format | Rules |
|---|---|---|---|
| `locales/en/*.json` | `locales/{lang}/*.json` | JSON | Default |
| `content/src/fieldConfig/*.json` | `content/src/translations/{lang}/fieldConfig/*.json` | JSON | Default |
| `content/src/fundings/*.md` | `content/src/translations/{lang}/fundings/*.md` | Markdown | See below |

Rules for the Markdown row:

```json
{
  "directives": {
    "largeCallout": ["headerText", "amountIconText", "filingTypeIconText", "frequencyIconText", "phoneIconLabel"]
  },
  "frontmatter": {
    "include": ["name", "sidebarCardBodyText", "summaryDescriptionMd", "callToActionText", "agencyContact"],
    "markdown": ["*Md"]
  }
}
```

## How a translation reaches the site

1. A translated file is added at one of the paths above (for example by merging a translation pull request).
2. The next build finds it. There is no list of languages to maintain: the language menu in the top bar shows English plus every language code that has at least one translated file.
3. Anything missing from a translated file falls back to English, key by key. A partly translated language never shows a blank.

To open the site directly in a language, add `?lang=` to the address, for example `http://127.0.0.1:5173/?lang=fr`. The choice is remembered in the browser.

## What is safe to translate

- **JSON files:** every string value is text for people. Identifiers are always object keys, never values, so translating all values cannot break the site.
- **Light markup inside JSON strings:** `*words*` marks the italic emphasis in headlines and `[label](/path)` is a link. Translate the words and the label; keep the symbols and the path.
- **Funding frontmatter:** only `name`, `sidebarCardBodyText`, `summaryDescriptionMd`, `callToActionText` and `agencyContact` are read from a translated file. Ids, slugs, dates, type codes and links always come from the English file, so they stay correct even if a translation changes them.
- **Funding body:** ordinary Markdown plus one `:::largeCallout{...}` block whose five attributes are shown as the "At a glance" box.

## Project layout

```
locales/en/                  interface text (source)
content/src/fieldConfig/     structured content (source)
content/src/fundings/        funding programs (source)
content/src/translations/    translated content, one folder per language
src/i18n/                    loads the files above and merges translations over English
src/data/                    ordering and layout only: ids, dates, link targets
src/pages/, src/components/  the pages and shared pieces
src/styles.css               the whole design
```

## Notes

- All content is sample text and the programs, partners and dates are invented.
- The log-in and email sign-up forms validate input but are not connected to any service.
- The checklist is saved in the visitor's browser only.
