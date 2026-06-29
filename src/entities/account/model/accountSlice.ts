import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchAccounts from '../api/accountApi';
import { type FinancialAccount } from './types';

interface AccountState {
  items: FinancialAccount[];
  isLoading: boolean;
  error: string | null;
}

const initialState: AccountState = {
  items: [],
  isLoading: false,
  error: null,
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

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAccountsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAccountsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(getAccountsThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;

        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const accountReducer = accountSlice.reducer;
