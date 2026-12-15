import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { languageName, useI18n } from '../i18n/index.jsx';
import { usePlanComplete } from '../lib/store.js';

function Brand() {
  const { t } = useI18n();

  return (
    <Link className="brand" to="/" aria-label={`ATH Business Hub: ${t('common.homeLink')}`}>
      <svg className="brand__mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <rect width="40" height="40" fill="#191713" />
        <path d="M11 31V18a9 9 0 0 1 18 0v13z" fill="#f2b93b" />
        <circle cx="24" cy="23" r="1.8" fill="#191713" />
      </svg>
      <span>
        ATH <em>Business Hub</em>
      </span>
    </Link>
  );
}

/** Lists English plus every language that has translated files in the repository. */
function LanguageSwitcher() {
  const { lang, setLang, languages, t } = useI18n();

  return (
    <label className="lang">
      <Icon name="globe" />
      <span className="visually-hidden">{t('common.language.label')}</span>
      <select value={lang} onChange={(event) => setLang(event.target.value)}>
        {languages.map((code) => (
          <option key={code} value={code} lang={code}>
            {languageName(code)}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Scroll to the hash target if there is one, otherwise to the top of the new page. */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}

function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const hasPlan = usePlanComplete();
  const toggleRef = useRef(null);
  const navRef = useRef(null);

  // Any navigation closes the drawer.
  useEffect(() => {
    setOpen(false);
  }, [location]);

  useEffect(() => {
    if (!open) return undefined;

    document.body.style.overflow = 'hidden';
    navRef.current?.querySelector('a')?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Leaving the mobile layout should never leave the drawer state behind.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 941px)');
    const onChange = (event) => {
      if (event.matches) setOpen(false);
    };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  return (
    <header className={open ? 'site-header is-open' : 'site-header'}>
      <div className="container site-header__inner">
        <Brand />
        <button
          ref={toggleRef}
          className="nav-toggle"
          type="button"
          aria-controls="site-nav"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="nav-toggle__bars" aria-hidden="true" />
          {open ? t('common.nav.close') : t('common.nav.menu')}
        </button>
        <nav ref={navRef} className="site-nav" id="site-nav" aria-label={t('common.nav.label')}>
          <NavLink className="site-nav__link" to="/learn">
            {t('common.nav.learn')}
          </NavLink>
          <NavLink className="site-nav__link" to="/funding">
            {t('common.nav.funding')}
          </NavLink>
          <NavLink className="site-nav__link" to="/updates">
            {t('common.nav.updates')}
          </NavLink>
          <div className="site-nav__actions">
            <Link className="btn" to="/login">
              {t('common.nav.login')}
            </Link>
            <Link className="btn btn--primary" to="/get-started">
              {hasPlan ? t('common.nav.myGuide') : t('common.nav.getStarted')}
            </Link>
          </div>
        </nav>
      </div>
      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}
    </header>
  );
}

function Footer() {
  const { t } = useI18n();

  return (
    <footer className="site-footer">
      <div className="container">
        <p className="site-footer__word" aria-hidden="true">
          {t('common.footer.word')}
        </p>
        <div className="site-footer__top">
          <div className="site-footer__about">
            <Brand />
            <p>{t('common.footer.about')}</p>
          </div>
          <nav aria-label={t('common.footer.label')}>
            <ul className="site-footer__links">
              <li><Link to="/learn">{t('common.nav.learn')}</Link></li>
              <li><Link to="/funding">{t('common.nav.funding')}</Link></li>
              <li><Link to="/updates">{t('common.nav.updates')}</Link></li>
              <li><Link to="/get-started">{t('common.nav.getStarted')}</Link></li>
              <li><Link to="/learn#support">{t('common.footer.contact')}</Link></li>
              <li><Link to="/updates#subscribe">{t('common.footer.email')}</Link></li>
            </ul>
          </nav>
        </div>
        <div className="site-footer__bottom">
          <span>© 2026 ATH Business Hub. {t('common.footer.legal')}</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            {t('common.footer.top')} ↑
          </button>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { t } = useI18n();

  return (
    <>
      <a className="skip-link" href="#main">
        {t('common.skipLink')}
      </a>
      <ScrollManager />
      <div className="topbar">
        <div className="container topbar__inner">
          <span className="topbar__text">
            <span className="topbar__dot" aria-hidden="true" />
            {t('common.topbar.hours')}
          </span>
          <div className="topbar__tools">
            <Link to="/updates#subscribe">{t('common.topbar.updates')} →</Link>
            <LanguageSwitcher />
          </div>
        </div>
      </div>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
