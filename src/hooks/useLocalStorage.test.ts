import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

type ListAction = { type: 'add'; item: string };

function listReducer(state: string[], action: ListAction): string[] {
  return action.type === 'add' ? [...state, action.item] : state;
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function useStringList() {
  return useLocalStorage('test-list', listReducer, [], isStringList);
}

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('restores a valid value and persists reducer updates', () => {
    window.localStorage.setItem('test-list', JSON.stringify(['saved']));

    const { result } = renderHook(() => useStringList());
    expect(result.current.state).toEqual(['saved']);

    act(() => result.current.dispatch({ type: 'add', item: 'new' }));

    expect(JSON.parse(window.localStorage.getItem('test-list') ?? 'null')).toEqual([
      'saved',
      'new',
    ]);
  });

  it('preserves invalid stored data until the user explicitly recovers storage', () => {
    window.localStorage.setItem('test-list', '{invalid-json');

    const { result } = renderHook(() => useStringList());
    expect(result.current.storageError).toMatch(/could not read|invalid/iu);

    act(() => result.current.dispatch({ type: 'add', item: 'temporary' }));

    expect(result.current.state).toEqual(['temporary']);
    expect(window.localStorage.getItem('test-list')).toBe('{invalid-json');
    expect(result.current.storageError).not.toBeNull();

    act(() => result.current.recoverStorage());

    expect(result.current.storageError).toBeNull();
    expect(JSON.parse(window.localStorage.getItem('test-list') ?? 'null')).toEqual(['temporary']);
  });

  it('surfaces storage write failures and keeps reducer state usable in memory', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });
    const { result } = renderHook(() => useStringList());

    act(() => result.current.dispatch({ type: 'add', item: 'in memory' }));

    expect(result.current.state).toEqual(['in memory']);
    expect(result.current.storageError).toMatch(/could not save/iu);
    setItemSpy.mockRestore();
  });
});
