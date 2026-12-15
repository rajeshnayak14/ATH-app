// The five questions and the rules that turn answers into a checklist.
// The words live in content/src/fieldConfig/checklist.json under the same ids.

export const QUESTIONS = [
  { id: 'stage', options: ['planning', 'starting', 'operating', 'growing'] },
  { id: 'industry', options: ['retail', 'food', 'services', 'trades', 'online', 'other'] },
  { id: 'structure', options: ['sole', 'llc', 'corp', 'nonprofit', 'unsure'] },
  { id: 'employees', options: ['yes', 'no', 'unsure'] },
  { id: 'location', options: ['home', 'commercial', 'mobile'] },
];

export const INDUSTRIES = QUESTIONS[1].options;

export function isAnswered(answers) {
  return QUESTIONS.every((question) => question.options.includes(answers[question.id]));
}

// Each task is [task id, guide it links to on the Learn page].
const FORMATION = {
  sole: ['form-sole', 'names'],
  llc: ['form-llc', 'register'],
  corp: ['form-corp', 'register'],
  nonprofit: ['form-nonprofit', 'register'],
  unsure: ['form-unsure', 'structure'],
};

const BY_INDUSTRY = {
  retail: ['ind-retail', 'taxes'],
  food: ['ind-food', 'licenses'],
  services: ['ind-services', 'licenses'],
  trades: ['ind-trades', 'licenses'],
  online: ['ind-online', 'taxes'],
  other: ['ind-other', 'licenses'],
};

const BY_LOCATION = {
  home: ['loc-home', 'location'],
  commercial: ['loc-commercial', 'location'],
  mobile: ['loc-mobile', 'licenses'],
};

/** Returns [{ id, tasks: [{ id, guide }] }] for a complete set of answers. */
export function buildPlan(a) {
  const isNew = a.stage === 'planning' || a.stage === 'starting';
  const sections = [];

  const section = (id, tasks) => {
    const kept = tasks.filter(Boolean).map(([taskId, guide]) => ({ id: taskId, guide }));
    if (kept.length) sections.push({ id, tasks: kept });
  };

  if (isNew) {
    section('plan', [
      ['plan-write', 'plan'],
      ['plan-costs', 'plan'],
      a.structure === 'unsure' ? null : ['plan-structure', 'structure'],
    ]);
    section('register', [
      ['reg-name', 'names'],
      FORMATION[a.structure],
      ['reg-taxid', 'register'],
      ['reg-state', 'taxes'],
    ]);
  } else {
    section('confirm', [
      ['chk-record', 'annual-report'],
      ['chk-taxes', 'taxes'],
      a.structure === 'unsure' ? FORMATION.unsure : null,
    ]);
  }

  section('licenses', [BY_INDUSTRY[a.industry], BY_LOCATION[a.location], ['lic-renew', 'licenses']]);

  if (a.employees === 'yes') {
    section('employees', [
      ['emp-register', 'employers'],
      ['emp-verify', 'employers'],
      ['emp-comp', 'insurance'],
      ['emp-notices', 'employers'],
    ]);
  } else if (a.employees === 'unsure') {
    section('employees', [['emp-classify', 'employers']]);
  }

  section('money', [
    ['money-bank', 'taxes'],
    ['money-insurance', 'insurance'],
    a.stage === 'growing' ? ['money-growth', 'funding'] : ['money-funding', 'funding'],
  ]);

  section('standing', [
    ['keep-report', 'annual-report'],
    ['keep-calendar', 'taxes'],
    a.stage === 'growing' ? ['keep-expand', 'register'] : null,
    ['keep-advisor', 'support'],
  ]);

  return sections;
}
