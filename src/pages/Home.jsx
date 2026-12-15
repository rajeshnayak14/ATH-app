import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Stamp from '../components/Stamp.jsx';
import Story from '../components/Story.jsx';
import { UPDATES } from '../data/updates.js';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';
import { usePlanComplete } from '../lib/store.js';

// Layout only: ids, icons, colours and link targets. All wording comes from locales/<lang>/home.json.
const TRADES = [
  { id: 'retail', tone: 'green', icon: 'shop' },
  { id: 'food', tone: 'mustard', icon: 'cup' },
  { id: 'services', tone: 'sky', icon: 'laptop' },
  { id: 'trades', tone: 'tomato', icon: 'wrench' },
];

const SERVICES = [
  { id: 'register', icon: 'document', to: '/learn#register' },
  { id: 'licenses', icon: 'badge', to: '/learn#licenses' },
  { id: 'names', icon: 'tag', to: '/learn#names' },
  { id: 'annualReport', icon: 'calendar', to: '/learn#annual-report' },
  { id: 'employers', icon: 'people', to: '/learn#employers' },
  { id: 'funding', icon: 'coin', to: '/funding' },
];

const SUPPORT = [
  { id: 'guide', icon: 'checklist', to: '/get-started' },
  { id: 'advisor', icon: 'headset', to: '/learn#support' },
  { id: 'updates', icon: 'bell', to: '/updates' },
];

const PARTNERS = [
  { id: 'smallBusiness', icon: 'columns' },
  { id: 'development', icon: 'bars' },
  { id: 'chamber', icon: 'globe' },
  { id: 'workforce', icon: 'people' },
  { id: 'innovation', icon: 'bulb' },
];

function Marquee({ words }) {
  // The list is rendered twice so the loop has no visible seam.
  const run = (key) => (
    <div className="marquee__run" key={key}>
      {words.map((word) => (
        <span key={word}>
          {word} <i>✦</i>
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">{[run('a'), run('b')]}</div>
    </div>
  );
}

function SampleSheet() {
  const { t } = useI18n();
  const rows = t('home.sheet.rows');

  return (
    <div className="sheet-wrap" aria-hidden="true">
      <div className="sheet">
        <div className="sheet__head">
          <span className="sheet__title">{t('home.sheet.title')}</span>
          <span className="sheet__meta">{t('home.sheet.meta')}</span>
        </div>
        <ul>
          {rows.map((row, index) => (
            <li key={row} className={index < 2 ? 'is-done' : undefined}>
              <span className="sheet__box">{index < 2 && <Icon name="check" />}</span>
              <span>{row}</span>
            </li>
          ))}
        </ul>
        <div className="sheet__bar">
          <span />
        </div>
      </div>
      <Stamp id="stamp-hero" className="sheet__stamp" text={t('home.sheet.stamp')} />
    </div>
  );
}

export default function Home() {
  usePageTitle('common.siteTitle');
  const { t } = useI18n();
  const hasPlan = usePlanComplete();

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero__grid">
            <div>
              <p className="label">{t('home.hero.label')}</p>
              <h1 className="hero__title">
                <Rich text={t('home.hero.title')} />
              </h1>
              <p className="lead">{t('home.hero.lead')}</p>
              <div className="hero__actions">
                <Link className="btn btn--primary btn--lg" to="/get-started">
                  {hasPlan ? t('home.hero.ctaContinue') : t('home.hero.cta')}
                  <Icon name="arrow" />
                </Link>
                <Link className="text-link" to="/learn">
                  {t('home.hero.browse')}
                </Link>
              </div>
            </div>
            <SampleSheet />
          </div>

          <p className="label hero__trades-label">{t('home.hero.tradesLabel')}</p>
          <ul className="trades">
            {TRADES.map((trade) => (
              <li key={trade.id}>
                <Link className={`trade trade--${trade.tone}`} to={`/get-started?industry=${trade.id}`}>
                  <span className="trade__title">{t(`home.trades.${trade.id}.title`)}</span>
                  <span className="trade__hint">{t(`home.trades.${trade.id}.hint`)}</span>
                  <span className="trade__go">
                    <Icon name="arrow" />
                  </span>
                  <Icon name={trade.icon} className="trade__art" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Marquee words={t('home.marquee')} />

      {/* Quick services */}
      <section className="section" aria-labelledby="services-title">
        <div className="container">
          <div className="section__head">
            <p className="label">{t('home.services.label')}</p>
            <h2 id="services-title">
              <Rich text={t('home.services.title')} />
            </h2>
          </div>
          <ol className="ledger">
            {SERVICES.map((service, index) => (
              <li className="ledger__cell" key={service.id}>
                <span className="ledger__num">{String(index + 1).padStart(2, '0')}</span>
                <span className="ledger__icon">
                  <Icon name={service.icon} />
                </span>
                <h3>
                  <Link to={service.to}>{t(`home.services.items.${service.id}.title`)}</Link>
                </h3>
                <p>{t(`home.services.items.${service.id}.text`)}</p>
                <span className="ledger__more" aria-hidden="true">
                  {t('home.services.more')} <Icon name="arrowUpRight" />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Account band */}
      <section className="band" aria-labelledby="band-title">
        <div className="container band__inner">
          <div>
            <p className="label">{t('home.band.label')}</p>
            <h2 id="band-title">
              <Rich text={t('home.band.title')} />
            </h2>
            <p>{t('home.band.text')}</p>
            <Link className="btn btn--mustard btn--lg" to="/get-started">
              {hasPlan ? t('home.band.ctaOpen') : t('home.band.cta')}
              <Icon name="arrow" />
            </Link>
          </div>
          <Stamp id="stamp-band" className="band__stamp" text={t('home.band.stamp')} />
        </div>
      </section>

      {/* What's new */}
      <section className="section" aria-labelledby="news-title">
        <div className="container news">
          <div className="news__aside">
            <p className="label">{t('home.news.label')}</p>
            <h2 id="news-title">
              <Rich text={t('home.news.title')} />
            </h2>
            <p>{t('home.news.text')}</p>
            <Link className="btn" to="/updates">
              {t('home.news.cta')}
              <Icon name="arrow" />
            </Link>
          </div>
          <ul className="stories">
            {UPDATES.slice(0, 3).map((update) => (
              <Story key={update.id} update={update} />
            ))}
          </ul>
        </div>
      </section>

      {/* For more support */}
      <section className="section section--tint" aria-labelledby="support-title">
        <div className="container">
          <div className="section__head">
            <p className="label">{t('home.support.label')}</p>
            <h2 id="support-title">
              <Rich text={t('home.support.title')} />
            </h2>
            <p>
              <Rich text={t('home.support.text')} />
            </p>
          </div>
          <ul className="posters">
            {SUPPORT.map((item) => (
              <li className="poster" key={item.id}>
                <span className="poster__icon">
                  <Icon name={item.icon} />
                </span>
                <h3>
                  <Link to={item.to}>{t(`home.support.items.${item.id}.title`)}</Link>
                </h3>
                <p>{t(`home.support.items.${item.id}.text`)}</p>
                <span className="poster__more" aria-hidden="true">
                  {t(`home.support.items.${item.id}.more`)} <Icon name="arrow" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Partners */}
      <section className="partners-strip" aria-labelledby="partners-title">
        <div className="container">
          <h2 className="label" id="partners-title">
            {t('home.partners.label')}
          </h2>
          <ul className="partners">
            {PARTNERS.map((partner) => (
              <li key={partner.id}>
                <Icon name={partner.icon} />
                {t(`home.partners.names.${partner.id}`)}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
