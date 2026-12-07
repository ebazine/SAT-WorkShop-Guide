import { useCallback, useReducer } from 'react';

/** Edits closer together than this are merged into one undo step (e.g. typing a sentence). */
export const HISTORY_GROUP_MS = 700;
export const HISTORY_LIMIT = 80;

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  lastChangeAt: number;
}

export type HistoryAction<T> =
  | { type: 'set'; updater: (prev: T) => T; now: number; checkpoint?: boolean }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; value: T };

export function initHistory<T>(value: T): HistoryState<T> {
  return { past: [], present: value, future: [], lastChangeAt: 0 };
}

export function historyReducer<T>(state: HistoryState<T>, action: HistoryAction<T>): HistoryState<T> {
  switch (action.type) {
    case 'set': {
      const next = action.updater(state.present);
      if (Object.is(next, state.present)) return state;
      const merge =
        !action.checkpoint &&
        state.past.length > 0 &&
        action.now - state.lastChangeAt < HISTORY_GROUP_MS;
      const past = merge ? state.past : [...state.past, state.present].slice(-HISTORY_LIMIT);
      return {
        past,
        present: next,
        future: [],
        // A checkpoint edit should never absorb the edit that follows it.
        lastChangeAt: action.checkpoint ? 0 : action.now,
      };
    }
    case 'undo': {
      if (state.past.length === 0) return state;
      const prev = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: prev,
        future: [state.present, ...state.future],
        lastChangeAt: 0,
      };
    }
    case 'redo': {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return {
        past: [...state.past, state.present],
        present: next,
        future: rest,
        lastChangeAt: 0,
      };
    }
    case 'reset':
      return initHistory(action.value);
    default:
      return state;
  }
}

export interface SetOptions {
  /** Start a new undo step even if the previous edit was moments ago. */
  checkpoint?: boolean;
}

export function useHistoryState<T>(initial: () => T) {
  const [state, dispatch] = useReducer(
    historyReducer as (s: HistoryState<T>, a: HistoryAction<T>) => HistoryState<T>,
    undefined,
    () => initHistory(initial())
  );

  const set = useCallback((updater: T | ((prev: T) => T), opts?: SetOptions) => {
    const fn = typeof updater === 'function' ? (updater as (prev: T) => T) : () => updater;
    dispatch({ type: 'set', updater: fn, now: Date.now(), checkpoint: opts?.checkpoint });
  }, []);
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);
  const reset = useCallback((value: T) => dispatch({ type: 'reset', value }), []);

  return {
    value: state.present,
    set,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
