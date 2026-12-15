import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { InlineMarkdown } from '../components/Markdown.jsx';
import { dateParts } from '../data/updates.js';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';

const TYPE_IDS = ['grant', 'loan', 'taxCredit'];

/** "Apply by January 31, 2027", "Open all year" or "Opens March 1, 2027". */
export function FundingStatus({ program }) {
  const { lang, t } = useI18n();
  const label = t(`funding.status.${program.status}`);
  const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(program.dueDate || '');

  return (
    <span className="ticket__status">
      {label}
      {hasDate && program.status !== 'rolling' ? ` ${dateParts(program.dueDate, lang).long}` : ''}
    </span>
  );
}

export default function Funding() {
  usePageTitle('funding.pageTitle');
  const { t, fundings } = useI18n();
  const [type, setType] = useState('all');
  const visible = fundings.filter((program) => type === 'all' || program.fundingType === type);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="label">{t('funding.label')}</p>
          <h1>
            <Rich text={t('funding.title')} />
          </h1>
          <p className="lead">{t('funding.lead')}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="toolbar">
            <div className="chips" role="group" aria-label={t('funding.filterLabel')}>
              <button className="chip" type="button" aria-pressed={type === 'all'} onClick={() => setType('all')}>
                {t('funding.all')}
              </button>
              {TYPE_IDS.map((id) => (
                <button key={id} className="chip" type="button" aria-pressed={type === id} onClick={() => setType(id)}>
                  {t(`funding.types.${id}`)}
                </button>
              ))}
            </div>
          </div>

          <p className="visually-hidden" role="status">
            {t('funding.shown')} {visible.length}
          </p>

          {visible.length > 0 ? (
            <ul className="tickets">
              {visible.map((program) => (
                <li className={`ticket ticket--${program.fundingType}`} key={program.slug}>
                  <div className="ticket__main">
                    <span className="tag">{t(`funding.types.${program.fundingType}`)}</span>
                    <h2>
                      <Link to={`/funding/${program.slug}`}>{program.name}</Link>
                    </h2>
                    <p>
                      <InlineMarkdown>{program.summaryDescriptionMd}</InlineMarkdown>
                    </p>
                  </div>
                  <div className="ticket__stub">
                    <FundingStatus program={program} />
                    <span className="ticket__agency">
                      {t('funding.offeredBy')} {program.agency}
                    </span>
                    <span className="ticket__more" aria-hidden="true">
                      {t('funding.view')} <Icon name="arrow" />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">{t('funding.empty')}</p>
          )}
        </div>
      </section>
    </>
  );
}
