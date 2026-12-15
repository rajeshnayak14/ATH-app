import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LANGUAGES, SOURCE_LANG, getBundle } from './sources.js';

const STORAGE_KEY = 'ath-hub-lang';
const RTL_LANGUAGES = new Set(['ar', 'fa', 'he', 'ur']);

const I18nContext = createContext(null);

/** `?lang=fr` in the address wins, then the visitor's last choice, then English. */
function initialLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl && LANGUAGES.includes(fromUrl)) return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.includes(saved)) return saved;
  } catch {
    /* storage blocked: use the default */
  }
  return SOURCE_LANG;
}

/** A language's own name for itself, e.g. "français" for fr. */
export function languageName(code) {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code);
    if (name && name !== code) return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    /* unknown code: show it as written */
  }
  return code;
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLanguage);

  const setLang = useCallback((next) => {
    if (LANGUAGES.includes(next)) setLangState(next);
  }, []);

  // Remember the language however it was chosen (the switcher or a ?lang= link).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGUAGES.has(lang.split('-')[0]) ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* the choice still applies to this visit */
    }
  }, [lang]);

  const value = useMemo(() => {
    const bundle = getBundle(lang);

    /**
     * Look up interface text by "file.path.to.key", e.g. t('home.hero.title').
     * Returns the key itself when nothing is found, so gaps are easy to spot.
     */
    const t = (key) => {
      const found = key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), bundle.ui);
      return found === undefined ? key : found;
    };

    return {
      lang,
      setLang,
      languages: LANGUAGES,
      t,
      /** A whole content file from content/src/fieldConfig, e.g. field('guides'). */
      field: (name) => bundle.field[name] || {},
      fundings: bundle.fundings,
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>');
  return context;
}

/** Sets the browser tab title in the current language. */
export function usePageTitle(key) {
  const { t } = useI18n();
  const title = t(key);
  useEffect(() => {
    document.title = `${title} — ATH Business Hub`;
  }, [title]);
}

const TOKEN = /(\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g;

/**
 * Text with two bits of light markup, both safe to leave in a translation:
 *   *words*          emphasis (the italic flourish in headlines)
 *   [label](/path)   a link to another page of this site, or an https address
 */
export function Rich({ text }) {
  return String(text)
    .split(TOKEN)
    .map((part, index) => {
      if (/^\*[^*]+\*$/.test(part)) return <em key={index}>{part.slice(1, -1)}</em>;

      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (link) {
        const [, label, href] = link;
        if (href.startsWith('/')) {
          return (
            <Link key={index} to={href}>
              {label}
            </Link>
          );
        }
        if (/^https?:\/\//.test(href)) {
          return (
            <a key={index} href={href}>
              {label}
            </a>
          );
        }
        return label;
      }

      // A translation can lose one of a pair of asterisks. A lone marker is
      // never meant to be read, so drop it rather than show it to visitors.
      return part.replaceAll('*', '');
    });
}
