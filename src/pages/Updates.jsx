import { useState } from 'react';
import Story from '../components/Story.jsx';
import { CATEGORY_IDS, UPDATES } from '../data/updates.js';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';

function Subscribe() {
  const { t, field } = useI18n();
  const forms = field('forms');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);

  const onSubmit = (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.email;
    if (!input.checkValidity()) {
      setStatus({ error: true, key: input.validity.valueMissing ? 'required' : 'email' });
      input.focus();
      return;
    }
    // No mailing service is connected yet: the message says so rather than pretend.
    setStatus({ error: false });
    setEmail('');
  };

  return (
    <div className="subscribe" id="subscribe">
      <div>
        <p className="label">{t('updates.subscribe.label')}</p>
        <h2>
          <Rich text={t('updates.subscribe.title')} />
        </h2>
        <p>{t('updates.subscribe.text')}</p>
      </div>
      <form onSubmit={onSubmit} noValidate>
        <label htmlFor="subscribe-email">{forms.subscribe?.emailLabel}</label>
        <div className="subscribe__row">
          <input
            id="subscribe-email"
            name="email"
            type="email"
            placeholder={forms.subscribe?.emailPlaceholder}
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button className="btn btn--ink" type="submit">
            {forms.subscribe?.submit}
          </button>
        </div>
        <p className={status?.error ? 'form-status form-status--error' : 'form-status'} role="status" hidden={!status}>
          {status && (status.error ? forms.validation?.[status.key] : forms.subscribe?.success)}
        </p>
      </form>
    </div>
  );
}

export default function Updates() {
  usePageTitle('updates.pageTitle');
  const { t } = useI18n();
  const [category, setCategory] = useState('all');
  const visible = UPDATES.filter((update) => category === 'all' || update.category === category);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="label">{t('updates.label')}</p>
          <h1>
            <Rich text={t('updates.title')} />
          </h1>
          <p className="lead">{t('updates.lead')}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="toolbar">
            <div className="chips" role="group" aria-label={t('updates.filterLabel')}>
              <button className="chip" type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
                {t('updates.all')}
              </button>
              {CATEGORY_IDS.map((id) => (
                <button
                  key={id}
                  className="chip"
                  type="button"
                  aria-pressed={category === id}
                  onClick={() => setCategory(id)}
                >
                  {t(`updates.categories.${id}`)}
                </button>
              ))}
            </div>
          </div>

          <p className="visually-hidden" role="status">
            {t('updates.shown')} {visible.length}
          </p>

          {visible.length > 0 ? (
            <ul className="stories">
              {visible.map((update) => (
                <Story key={update.id} update={update} full />
              ))}
            </ul>
          ) : (
            <p className="empty">{t('updates.empty')}</p>
          )}
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <Subscribe />
        </div>
      </section>
    </>
  );
}
