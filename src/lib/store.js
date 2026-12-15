import { useSyncExternalStore } from 'react';

const KEY = 'ath-hub-plan';
const CHANGE_EVENT = 'ath-plan-change';

const emptyPlan = () => ({ answers: {}, done: {}, complete: false });

/** The saved checklist lives in localStorage so it survives a reload. */
export function readPlan() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && typeof data === 'object' && data.answers && data.done) return data;
  } catch {
    /* storage blocked or bad JSON: fall through to an empty plan */
  }
  return emptyPlan();
}

export function writePlan(plan) {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
  } catch {
    /* private mode or quota: the plan still works for this visit */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearPlan() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

/** True once the visitor has finished the questions and has a checklist. */
export function usePlanComplete() {
  return useSyncExternalStore(
    subscribe,
    () => Boolean(readPlan().complete),
    () => false,
  );
}
