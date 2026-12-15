import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { INDUSTRIES, QUESTIONS, buildPlan, isAnswered } from '../data/plan.js';
import { Rich, useI18n, usePageTitle } from '../i18n/index.jsx';
import { clearPlan, readPlan, writePlan } from '../lib/store.js';

function loadPlan(presetIndustry) {
  const saved = readPlan();
  // A saved checklist is only trusted if every question still has a valid answer.
  if (saved.complete && isAnswered(saved.answers)) return saved;

  const plan = { ...saved, complete: false };
  if (INDUSTRIES.includes(presetIndustry)) {
    plan.answers = { ...plan.answers, industry: presetIndustry };
  }
  return plan;
}

function Questions({ plan, step, onStep, onAnswer, onFinish, headingRef }) {
  const { t, field } = useI18n();
  const [error, setError] = useState(false);
  const question = QUESTIONS[step];
  const words = field('checklist').questions?.[question.id] || {};
  const current = plan.answers[question.id];
  const isLast = step === QUESTIONS.length - 1;

  const goTo = (next) => {
    onStep(next);
    setError(false);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (!current) {
      setError(true);
      event.currentTarget.querySelector('input')?.focus();
      return;
    }
    if (isLast) onFinish();
    else goTo(step + 1);
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="steps-row">
        <span className="label">
          {t('getStarted.step')} {step + 1} / {QUESTIONS.length}
        </span>
        <ol className="steps" aria-hidden="true">
          {QUESTIONS.map((q, index) => (
            <li key={q.id} className={index < step ? 'is-done' : index === step ? 'is-current' : undefined} />
          ))}
        </ol>
      </div>

      <fieldset>
        <legend>
          <h2 ref={headingRef} tabIndex={-1}>
            {words.title}
          </h2>
        </legend>
        <p className="hint">{words.hint}</p>
        <div className="options">
          {question.options.map((value) => (
            <label className="option" key={value}>
              <input
                type="radio"
                name={question.id}
                value={value}
                checked={current === value}
                onChange={() => {
                  setError(false);
                  onAnswer(question.id, value);
                }}
              />
              <strong>{words.options?.[value]?.label}</strong>
              <span>{words.options?.[value]?.detail}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p className="wizard__error" role="alert">
          {t('getStarted.error')}
        </p>
      )}

      <div className="wizard__actions">
        {step > 0 ? (
          <button className="btn" type="button" onClick={() => goTo(step - 1)}>
            {t('getStarted.back')}
          </button>
        ) : (
          <span />
        )}
        <button className="btn btn--primary" type="submit">
          {isLast ? t('getStarted.build') : t('getStarted.next')}
        </button>
      </div>
    </form>
  );
}

function Checklist({ plan, onToggle, onEdit, onReset, headingRef }) {
  const { t, field } = useI18n();
  const words = field('checklist');
  const sections = useMemo(() => buildPlan(plan.answers), [plan.answers]);
  const tasks = sections.flatMap((section) => section.tasks);
  const doneCount = tasks.filter((task) => plan.done[task.id]).length;
  const percent = Math.round((doneCount / tasks.length) * 100);

  return (
    <>
      <div className="plan__head">
        <div>
          <p className="label">{t('getStarted.checklist.label')}</p>
          <h2 ref={headingRef} tabIndex={-1}>
            {t('getStarted.checklist.title')}
          </h2>
          <ul className="plan__summary" aria-label={t('getStarted.checklist.answers')}>
            {QUESTIONS.map((question) => {
              const option = words.questions?.[question.id]?.options?.[plan.answers[question.id]] || {};
              return <li key={question.id}>{option.summary || option.label}</li>;
            })}
          </ul>
        </div>
        <div className="plan__tools">
          <button className="btn" type="button" onClick={() => window.print()}>
            {t('getStarted.checklist.print')}
          </button>
          <button className="btn" type="button" onClick={onEdit}>
            {t('getStarted.checklist.change')}
          </button>
        </div>
      </div>

      <div className="meter">
        <div className="meter__label">
          <span>
            {t('getStarted.checklist.tasksDone')}: {doneCount} / {tasks.length}
          </span>
          <span>{percent}%</span>
        </div>
        <div className="meter__track">
          <span style={{ width: `${percent}%` }} />
        </div>
      </div>

      {sections.map((section, index) => (
        <section className="plan__section" key={section.id}>
          <h3>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            {words.sections?.[section.id]}
          </h3>
          <ul className="tasks">
            {section.tasks.map((task) => {
              const done = Boolean(plan.done[task.id]);
              const text = words.tasks?.[task.id] || {};
              return (
                <li className={done ? 'task is-done' : 'task'} key={task.id}>
                  <input
                    id={`task-${task.id}`}
                    type="checkbox"
                    checked={done}
                    onChange={(event) => onToggle(task.id, event.target.checked)}
                  />
                  <div>
                    <label htmlFor={`task-${task.id}`}>{text.text}</label>
                    <p>
                      {text.note} <Link to={`/learn#${task.guide}`}>{t('getStarted.checklist.readGuide')}</Link>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="plan__foot">
        <p>{t('getStarted.checklist.saved')}</p>
        <button className="link-button" type="button" onClick={onReset}>
          {t('getStarted.checklist.startOver')}
        </button>
      </div>
    </>
  );
}

export default function GetStarted() {
  usePageTitle('getStarted.pageTitle');
  const { t } = useI18n();
  const [params] = useSearchParams();
  const [plan, setPlan] = useState(() => loadPlan(params.get('industry')));
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const focusHeading = useRef(false);

  const update = (next) => {
    setPlan(next);
    writePlan(next);
  };

  // When the card swaps to a new question or to the checklist, move focus to
  // its heading so keyboard and screen-reader users land on the new content.
  const swapCard = (change) => {
    focusHeading.current = true;
    change();
  };

  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    headingRef.current?.focus();
  });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="label">{t('getStarted.label')}</p>
          <h1>
            <Rich text={t('getStarted.title')} />
          </h1>
          <p className="lead">{t('getStarted.lead')}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="wizard">
            {plan.complete ? (
              <Checklist
                plan={plan}
                headingRef={headingRef}
                onToggle={(id, checked) => update({ ...plan, done: { ...plan.done, [id]: checked } })}
                onEdit={() =>
                  swapCard(() => {
                    setStep(0);
                    update({ ...plan, complete: false });
                  })
                }
                onReset={() => {
                  if (!window.confirm(t('getStarted.checklist.confirmReset'))) return;
                  swapCard(() => {
                    clearPlan();
                    setStep(0);
                    setPlan({ answers: {}, done: {}, complete: false });
                  });
                }}
              />
            ) : (
              <Questions
                plan={plan}
                step={step}
                headingRef={headingRef}
                onStep={(next) => swapCard(() => setStep(next))}
                onAnswer={(id, value) => update({ ...plan, answers: { ...plan.answers, [id]: value } })}
                onFinish={() => swapCard(() => update({ ...plan, complete: true }))}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
