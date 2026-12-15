import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { GUIDES, STAGE_IDS, searchText } from '../data/guides.js';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';

function Guide({ guide, number, open, onToggle }) {
  const { content } = guide;
  const List = guide.ordered ? 'ol' : 'ul';
  const panelId = `${guide.id}-panel`;

  return (
    <li className={open ? 'guide is-open' : 'guide'} id={guide.id}>
      <h3>
        <button className="guide__btn" type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <span className="guide__num" aria-hidden="true">
            {String(number).padStart(2, '0')}
          </span>
          <span>
            <span className="guide__title">{content.title}</span>
            <span className="guide__sum">{content.summary}</span>
          </span>
          <span className="guide__toggle" aria-hidden="true" />
        </button>
      </h3>
      <div className="guide__panel" id={panelId} hidden={!open}>
        {content.intro && <p>{content.intro}</p>}
        <List>
          {(content.items || []).map((item, index) =>
            typeof item === 'string' ? (
              <li key={index}>{item}</li>
            ) : (
              <li key={index}>
                <strong>{item.lead}</strong> {item.text}
              </li>
            ),
          )}
        </List>
        {content.note && <p className="note">{content.note}</p>}
        {guide.link && content.linkLabel && (
          <Link className="text-link" to={guide.link}>
            {content.linkLabel}
          </Link>
        )}
      </div>
    </li>
  );
}

export default function Learn() {
  usePageTitle('learn.pageTitle');
  const { t, field } = useI18n();
  const { hash } = useLocation();
  const [stage, setStage] = useState('all');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState(() => new Set());

  // Pair each guide's layout with its wording in the current language.
  const guides = useMemo(() => {
    const content = field('guides');
    return GUIDES.filter((guide) => content[guide.id]).map((guide, index) => ({
      ...guide,
      number: index + 1,
      content: content[guide.id],
      haystack: searchText(content[guide.id]),
    }));
  }, [field]);

  // A link such as /learn#licenses opens that guide.
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    if (!GUIDES.some((guide) => guide.id === id)) return;
    setStage('all');
    setQuery('');
    setOpenIds((current) => new Set(current).add(id));
  }, [hash]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return guides.filter(
      (guide) => (stage === 'all' || guide.stage === stage) && (!needle || guide.haystack.includes(needle)),
    );
  }, [guides, stage, query]);

  const toggle = (id) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="label">{t('learn.label')}</p>
          <h1>
            <Rich text={t('learn.title')} />
          </h1>
          <p className="lead">
            <Rich text={t('learn.lead')} />
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="toolbar">
            <div className="chips" role="group" aria-label={t('learn.filterLabel')}>
              <button className="chip" type="button" aria-pressed={stage === 'all'} onClick={() => setStage('all')}>
                {t('learn.all')}
              </button>
              {STAGE_IDS.map((id) => (
                <button key={id} className="chip" type="button" aria-pressed={stage === id} onClick={() => setStage(id)}>
                  {t(`learn.stages.${id}.label`)}
                </button>
              ))}
            </div>
            <div className="search">
              <Icon name="search" />
              <label className="visually-hidden" htmlFor="guide-search">
                {t('learn.searchLabel')}
              </label>
              <input
                id="guide-search"
                type="search"
                placeholder={t('learn.searchLabel')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          <p className="visually-hidden" role="status">
            {t('learn.shown')} {visible.length}
          </p>

          {STAGE_IDS.map((id) => {
            const inStage = visible.filter((guide) => guide.stage === id);
            if (!inStage.length) return null;
            return (
              <div className="guide-group" key={id}>
                <div className="guide-group__head">
                  <h2>{t(`learn.stages.${id}.label`)}</h2>
                  <p>{t(`learn.stages.${id}.blurb`)}</p>
                </div>
                <ul className="guide-list">
                  {inStage.map((guide) => (
                    <Guide
                      key={guide.id}
                      guide={guide}
                      number={guide.number}
                      open={openIds.has(guide.id)}
                      onToggle={() => toggle(guide.id)}
                    />
                  ))}
                </ul>
              </div>
            );
          })}

          {visible.length === 0 && <p className="empty">{t('learn.empty')}</p>}
        </div>
      </section>
    </>
  );
}
