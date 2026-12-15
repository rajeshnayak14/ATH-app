import { dateParts } from '../data/updates.js';
import { useI18n } from '../i18n/index.jsx';

/** One dated announcement, set like a newspaper column entry. */
export default function Story({ update, full = false }) {
  const { lang, t, field } = useI18n();
  const content = field('updates')[update.id] || {};
  const date = dateParts(update.date, lang);

  return (
    <li className="story">
      <time className="story__date" dateTime={update.date} aria-label={date.long}>
        <span className="story__day" aria-hidden="true">
          {date.day}
        </span>
        <span className="story__month" aria-hidden="true">
          {date.monthYear}
        </span>
      </time>
      <div>
        <span className={`tag tag--${update.category}`}>{t(`updates.categories.${update.category}`)}</span>
        <h3>{content.title}</h3>
        <p>
          {content.summary}
          {full && content.more ? ` ${content.more}` : ''}
        </p>
      </div>
    </li>
  );
}
