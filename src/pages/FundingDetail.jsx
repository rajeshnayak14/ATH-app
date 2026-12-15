import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Markdown, { InlineMarkdown } from '../components/Markdown.jsx';
import { Rich, useI18n } from '../i18n/index.jsx';
import { FundingStatus } from './Funding.jsx';

export default function FundingDetail() {
  const { slug } = useParams();
  const { t, fundings } = useI18n();
  const program = fundings.find((item) => item.slug === slug);
  const title = program ? program.name : t('funding.pageTitle');

  useEffect(() => {
    document.title = `${title} — ATH Business Hub`;
  }, [title]);

  if (!program) {
    return (
      <section className="page-hero page-hero--tall">
        <div className="container">
          <p className="label">{t('funding.label')}</p>
          <h1>
            <Rich text={t('funding.missingTitle')} />
          </h1>
          <p className="lead">{t('funding.missingText')}</p>
          <div className="hero__actions">
            <Link className="btn btn--primary" to="/funding">
              {t('funding.back')}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const cta = program.callToActionLink || '';

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Link className="back-link" to="/funding">
            <Icon name="arrow" /> {t('funding.back')}
          </Link>
          <div className="program-meta">
            <span className="tag">{t(`funding.types.${program.fundingType}`)}</span>
            <FundingStatus program={program} />
          </div>
          <h1 className="program-title">{program.name}</h1>
          <p className="lead">
            <InlineMarkdown>{program.summaryDescriptionMd}</InlineMarkdown>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container program">
          <Markdown>{program.body}</Markdown>

          <aside className="program__side">
            <div className="side-card">
              <p className="label">{t('funding.goodToKnow')}</p>
              <p>{program.sidebarCardBodyText}</p>
            </div>
            <dl className="side-facts">
              <dt>{t('funding.offeredBy')}</dt>
              <dd>{program.agency}</dd>
              <dt>{t('funding.contact')}</dt>
              <dd>{program.agencyContact}</dd>
            </dl>
            {program.callToActionText &&
              (cta.startsWith('/') ? (
                <Link className="btn btn--primary btn--block" to={cta}>
                  {program.callToActionText}
                  <Icon name="arrow" />
                </Link>
              ) : (
                /^https?:\/\//.test(cta) && (
                  <a className="btn btn--primary btn--block" href={cta}>
                    {program.callToActionText}
                    <Icon name="arrow" />
                  </a>
                )
              ))}
          </aside>
        </div>
      </section>
    </>
  );
}
