import { useCallback, useEffect, useReducer } from 'react';

type PersistedState<State> = {
  value: State;
  error: string | null;
  shouldPersist: boolean;
};

type PersistenceAction<Action> =
  | { type: 'apply'; action: Action }
  | { type: 'error'; error: string }
  | { type: 'enable' };

type InitializationArguments<State> = {
  key: string;
  initialState: State;
  isValid: (value: unknown) => value is State;
};

function createPersistenceReducer<State, Action>(reducer: (state: State, action: Action) => State) {
  return (
    state: PersistedState<State>,
    action: PersistenceAction<Action>,
  ): PersistedState<State> => {
    if (action.type === 'error') {
      return { ...state, error: action.error, shouldPersist: false };
    }

    if (action.type === 'enable') {
      return { ...state, error: null, shouldPersist: true };
    }

    return { ...state, value: reducer(state.value, action.action) };
  };
}

function initializeState<State>({
  key,
  initialState,
  isValid,
}: InitializationArguments<State>): PersistedState<State> {
  try {
    const storedValue = window.localStorage.getItem(key);
    if (storedValue === null) {
      return { value: initialState, error: null, shouldPersist: true };
    }

    const parsedValue: unknown = JSON.parse(storedValue);
    if (!isValid(parsedValue)) {
      return {
        value: initialState,
        error: 'Saved data is invalid. The stored value was left unchanged.',
        shouldPersist: false,
      };
    }

    return { value: parsedValue, error: null, shouldPersist: true };
  } catch {
    return {
      value: initialState,
      error: 'Could not read browser storage. The stored value was left unchanged.',
      shouldPersist: false,
    };
  }
}

function persistState(key: string, value: unknown) {
  const serializedValue = JSON.stringify(value);
  if (serializedValue === undefined) {
    throw new Error('Stored data could not be serialized.');
  }

  window.localStorage.setItem(key, serializedValue);
}

export function useLocalStorage<State, Action>(
  key: string,
  reducer: (state: State, action: Action) => State,
  initialState: State,
  isValid: (value: unknown) => value is State,
) {
  const [persistedState, dispatchPersistenceAction] = useReducer(
    createPersistenceReducer(reducer),
    { key, initialState, isValid },
    initializeState,
  );

  const dispatch = useCallback(
    (action: Action) => dispatchPersistenceAction({ type: 'apply', action }),
    [dispatchPersistenceAction],
  );
  const recoverStorage = useCallback(
    () => dispatchPersistenceAction({ type: 'enable' }),
    [dispatchPersistenceAction],
  );

  useEffect(() => {
    if (!persistedState.shouldPersist) return;

    try {
      persistState(key, persistedState.value);
    } catch {
      dispatchPersistenceAction({
        type: 'error',
        error: 'Could not save browser storage. Changes are currently in memory only.',
      });
    }
  }, [dispatchPersistenceAction, key, persistedState]);

  return {
    state: persistedState.value,
    dispatch,
    recoverStorage,
    storageError: persistedState.error,
  };
}
