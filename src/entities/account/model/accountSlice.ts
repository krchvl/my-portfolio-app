import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchAccounts, fetchDailyChanges } from '../api/accountApi';
import { type DailyChanges, type FinancialAccount } from './types';

interface AccountState {
  accounts: {
    items: FinancialAccount[];
    isLoading: boolean;
    error: string | null;
  };
  dailyChanges: {
    items: DailyChanges | null;
    isLoading: boolean;
    error: string | null;
  };
}

const initialState: AccountState = {
  accounts: {
    items: [],
    isLoading: false,
    error: null,
  },
  dailyChanges: {
    items: null,
    isLoading: false,
    error: null,
  },
};

export const getAccountsThunk = createAsyncThunk(
  'account/getAccounts',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAccounts();
    } catch {
      return rejectWithValue('Не удалось загрузить данные счетов');
    }
  },
);

export const getDailyChangesThunk = createAsyncThunk(
  'account/dailyChanges',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDailyChanges();
    } catch {
      return rejectWithValue('Не удалось загрузить данные об изменениях за день');
    }
  },
);

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAccountsThunk.pending, (state) => {
        state.accounts.isLoading = true;
        state.accounts.error = null;
      })
      .addCase(getAccountsThunk.fulfilled, (state, action) => {
        state.accounts.isLoading = false;
        state.accounts.items = action.payload;
      })
      .addCase(getAccountsThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;

        state.accounts.isLoading = false;
        state.accounts.error = action.payload as string;
      })

      .addCase(getDailyChangesThunk.pending, (state) => {
        state.dailyChanges.isLoading = true;
        state.dailyChanges.error = null;
      })
      .addCase(getDailyChangesThunk.fulfilled, (state, action) => {
        state.dailyChanges.isLoading = false;
        state.dailyChanges.items = action.payload;
      })
      .addCase(getDailyChangesThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.dailyChanges.isLoading = false;
        state.dailyChanges.error = action.payload as string;
      });
  },
});

export const accountReducer = accountSlice.reducer;
