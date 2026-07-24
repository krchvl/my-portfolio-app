import { describe, it, expect } from 'vitest';
import { toastReducer, addToast, removeToast, type ActiveToast } from './toastSlice';

describe('toastSlice', () => {
  it('should return the initial state', () => {
    expect(toastReducer(undefined, { type: '' })).toEqual({ toasts: [] });
  });

  it('should handle addToast with provided id', () => {
    const initialState = { toasts: [] };
    const payload: ActiveToast = {
      id: 'custom-id-1',
      title: 'Success',
      description: 'Operation completed',
      type: 'success',
    };

    const state = toastReducer(initialState, addToast(payload));

    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0]).toEqual(payload);
  });

  it('should handle addToast without id and generate one', () => {
    const initialState = { toasts: [] };
    const payload: ActiveToast = {
      title: 'Error',
      description: 'Something went wrong',
      type: 'error',
    };

    const state = toastReducer(initialState, addToast(payload));

    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].id).toBeDefined();
    expect(state.toasts[0].id).toMatch(/^nt-/);
    expect(state.toasts[0].title).toBe('Error');
  });

  it('should handle removeToast', () => {
    const initialState = {
      toasts: [
        { id: 'toast-1', title: 'T1', description: 'D1', type: 'success' as const },
        { id: 'toast-2', title: 'T2', description: 'D2', type: 'error' as const },
      ],
    };

    const state = toastReducer(initialState, removeToast('toast-1'));

    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].id).toBe('toast-2');
  });
});
