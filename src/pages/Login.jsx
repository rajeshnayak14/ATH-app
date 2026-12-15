import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';

export default function Login() {
  usePageTitle('login.pageTitle');
  const { t, field } = useI18n();
  const forms = field('forms');
  const [status, setStatus] = useState(null);

  const onSubmit = (event) => {
    event.preventDefault();
    const invalid = [...event.currentTarget.querySelectorAll('input')].find((input) => !input.checkValidity());
    if (invalid) {
      setStatus({ error: true, field: invalid.name, key: invalid.validity.valueMissing ? 'required' : 'email' });
      invalid.focus();
      return;
    }
    // There is no authentication service behind this form yet.
    setStatus({ error: false });
  };

  const labels = { email: forms.login?.emailLabel, password: forms.login?.passwordLabel };

  return (
    <section className="section auth-section">
      <div className="container auth">
        <div className="auth__card">
          <p className="label">{t('login.label')}</p>
          <h1>{t('login.title')}</h1>
          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email">{labels.email}</label>
              <input id="login-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="login-password">{labels.password}</label>
              <input id="login-password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <button className="btn btn--primary btn--block" type="submit">
              {forms.login?.submit}
            </button>
            <p className={status?.error ? 'form-status form-status--error' : 'form-status'} role="status" hidden={!status}>
              {status &&
                (status.error
                  ? `${labels[status.field]}: ${forms.validation?.[status.key]}`
                  : forms.login?.notConnected)}
            </p>
          </form>
          <p className="auth__alt">
            <Rich text={t('login.alt')} />
          </p>
        </div>

        <div className="auth__side">
          <h2>
            <Rich text={t('login.sideTitle')} />
          </h2>
          <ul className="ticks">
            {t('login.benefits').map((benefit) => (
              <li key={benefit}>
                <span>
                  <Icon name="check" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
          <p>{t('login.sideText')}</p>
          <Link className="text-link" to="/get-started">
            {t('login.sideLink')}
          </Link>
        </div>
      </div>
    </section>
  );
}
