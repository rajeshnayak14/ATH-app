import { parse as parseYaml } from 'yaml';

/*
 * Every piece of text on the site is read from files in the repository:
 *
 *   Source (English)                     Translated
 *   locales/en/*.json                    locales/{lang}/*.json
 *   content/src/fieldConfig/*.json       content/src/translations/{lang}/fieldConfig/*.json
 *   content/src/fundings/*.md            content/src/translations/{lang}/fundings/*.md
 *
 * Vite collects whatever files exist at build time, so a new language appears
 * on the site as soon as its files are added. Nothing here needs editing.
 */

export const SOURCE_LANG = 'en';

const localeFiles = import.meta.glob('/locales/*/*.json', { eager: true, import: 'default' });
const fieldSourceFiles = import.meta.glob('/content/src/fieldConfig/*.json', { eager: true, import: 'default' });
const fieldTranslatedFiles = import.meta.glob('/content/src/translations/*/fieldConfig/*.json', {
  eager: true,
  import: 'default',
});
const fundingSourceFiles = import.meta.glob('/content/src/fundings/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const fundingTranslatedFiles = import.meta.glob('/content/src/translations/*/fundings/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/** { lang: { fileName: contents } } */
function collect(files, pattern, fixedLang) {
  const byLang = {};
  for (const [path, contents] of Object.entries(files)) {
    const match = path.match(pattern);
    if (!match) continue;
    const lang = fixedLang || match[1];
    const name = fixedLang ? match[1] : match[2];
    (byLang[lang] ||= {})[name] = contents;
  }
  return byLang;
}

const ui = collect(localeFiles, /^\/locales\/([^/]+)\/([^/]+)\.json$/);
const field = {
  ...collect(fieldTranslatedFiles, /\/translations\/([^/]+)\/fieldConfig\/([^/]+)\.json$/),
  ...collect(fieldSourceFiles, /\/fieldConfig\/([^/]+)\.json$/, SOURCE_LANG),
};
const fundingRaw = {
  ...collect(fundingTranslatedFiles, /\/translations\/([^/]+)\/fundings\/([^/]+)\.md$/),
  ...collect(fundingSourceFiles, /\/fundings\/([^/]+)\.md$/, SOURCE_LANG),
};

/** English first, then every other language that has at least one translated file. */
export const LANGUAGES = [
  SOURCE_LANG,
  ...[...new Set([...Object.keys(ui), ...Object.keys(field), ...Object.keys(fundingRaw)])]
    .filter((lang) => lang !== SOURCE_LANG)
    .sort(),
];

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Lay a translation over the English source. Anything missing, empty or of the
 * wrong shape falls back to English, so a partly translated file never leaves a hole.
 */
export function overlay(source, translated) {
  if (Array.isArray(source)) {
    const items = Array.isArray(translated) ? translated : [];
    return source.map((item, index) => overlay(item, items[index]));
  }
  if (isObject(source)) {
    const other = isObject(translated) ? translated : {};
    return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, overlay(value, other[key])]));
  }
  if (typeof source === 'string') {
    return typeof translated === 'string' && translated.trim() !== '' ? translated : source;
  }
  return source;
}

/* Funding programs ---------------------------------------------------------- */

// Only these frontmatter fields are text for people. Everything else (ids, slugs,
// dates, type codes, links) always comes from the English file.
const TRANSLATED_FRONTMATTER = ['name', 'sidebarCardBodyText', 'summaryDescriptionMd', 'callToActionText', 'agencyContact'];

function parseMarkdownFile(raw) {
  const match = String(raw).match(/^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: String(raw) };
  let meta = {};
  try {
    const parsed = parseYaml(match[1]);
    if (isObject(parsed)) meta = parsed;
  } catch {
    /* unreadable frontmatter: keep the body and fall back to English fields */
  }
  return { meta, body: match[2] };
}

function buildFundings(lang) {
  const source = fundingRaw[SOURCE_LANG] || {};
  const translated = (lang !== SOURCE_LANG && fundingRaw[lang]) || {};

  return Object.keys(source)
    .sort()
    .map((fileName) => {
      const english = parseMarkdownFile(source[fileName]);
      const meta = { ...english.meta };
      let body = english.body;

      if (translated[fileName]) {
        const local = parseMarkdownFile(translated[fileName]);
        for (const key of TRANSLATED_FRONTMATTER) {
          if (typeof local.meta[key] === 'string' && local.meta[key].trim() !== '') meta[key] = local.meta[key];
        }
        if (local.body.trim() !== '') body = local.body;
      }

      return { ...meta, slug: String(meta.urlSlug || fileName), body, isTranslated: Boolean(translated[fileName]) };
    });
}

/* One merged bundle per language, built on first use ------------------------ */

const bundles = new Map();

export function getBundle(lang) {
  if (!bundles.has(lang)) {
    const mergeAll = (group) =>
      Object.fromEntries(
        Object.entries(group[SOURCE_LANG] || {}).map(([name, source]) => [
          name,
          lang === SOURCE_LANG ? source : overlay(source, group[lang]?.[name]),
        ]),
      );

    bundles.set(lang, { ui: mergeAll(ui), field: mergeAll(field), fundings: buildFundings(lang) });
  }
  return bundles.get(lang);
}
