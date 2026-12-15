import { Link } from 'react-router-dom';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';

export default function NotFound() {
  usePageTitle('common.notFound.pageTitle');
  const { t } = useI18n();

  return (
    <section className="page-hero page-hero--tall">
      <div className="container">
        <p className="label">{t('common.notFound.label')}</p>
        <h1>
          <Rich text={t('common.notFound.title')} />
        </h1>
        <p className="lead">{t('common.notFound.lead')}</p>
        <div className="hero__actions">
          <Link className="btn btn--primary" to="/">
            {t('common.notFound.home')}
          </Link>
          <Link className="text-link" to="/learn">
            {t('common.notFound.guides')}
          </Link>
        </div>
      </div>
    </section>
  );
}
