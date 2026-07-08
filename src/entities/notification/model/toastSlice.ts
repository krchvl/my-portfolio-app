import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ActiveToast {
  id?: string;
  title: string;
  description: string;
  duration?: number;
  type: 'success' | 'error';
}

interface ToastState {
  toasts: ActiveToast[];
}

const initialState: ToastState = {
  toasts: [],
};

export const toastSlice = createSlice({
  name: 'toast',
  initialState,
  reducers: {
    addToast: (state, action: PayloadAction<ActiveToast>) => {
      const id = action.payload.id || `nt-${Math.random().toString(36).substring(2, 9)}`;
      state.toasts.push({ ...action.payload, id });
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export const toastReducer = toastSlice.reducer;
