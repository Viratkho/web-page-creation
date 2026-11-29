export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

const MAX_HISTORY = 50;

export function cloneValue<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createInitialHistory<T>(initial: T): HistoryState<T> {
  return {
    past: [],
    present: cloneValue(initial),
    future: [],
  };
}

export function pushHistory<T>(state: HistoryState<T>, next: T): HistoryState<T> {
  const nextPast = [...state.past, state.present];
  if (nextPast.length > MAX_HISTORY) {
    nextPast.shift();
  }
  return {
    past: nextPast,
    present: cloneValue(next),
    future: [],
  };
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
  };
}
