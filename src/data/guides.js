// Order and layout of the guides on the Learn page. Each guide can be linked to as /learn#<id>.
// The words live in content/src/fieldConfig/guides.json under the same id.

export const STAGE_IDS = ['start', 'run', 'hire', 'grow'];

export const GUIDES = [
  { id: 'plan', stage: 'start', ordered: true },
  { id: 'structure', stage: 'start' },
  { id: 'names', stage: 'start', ordered: true },
  { id: 'register', stage: 'start', ordered: true },
  { id: 'licenses', stage: 'run', ordered: true },
  { id: 'taxes', stage: 'run' },
  { id: 'location', stage: 'run', ordered: true },
  { id: 'insurance', stage: 'run' },
  { id: 'annual-report', stage: 'run', ordered: true },
  { id: 'employers', stage: 'hire', ordered: true },
  { id: 'funding', stage: 'grow', link: '/funding' },
  { id: 'support', stage: 'grow', link: '/updates#subscribe' },
];

/** Everything a visitor might type into the search box, lower-cased once. */
export function searchText(content) {
  const items = (content.items || []).map((item) => (typeof item === 'string' ? item : `${item.lead} ${item.text}`));
  return [content.title, content.summary, content.intro, ...items, content.note].filter(Boolean).join(' ').toLowerCase();
}
