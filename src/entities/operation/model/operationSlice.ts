import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchLatestOperations } from '../api/operationApi';
import { type OperationState } from './types';

const initialState: OperationState = {
  items: [],
  isLoading: false,
  error: null,
};

export const getOperationsThunk = createAsyncThunk(
  'operation/getLatest',
  async (limit: number | undefined, { rejectWithValue }) => {
    try {
      return await fetchLatestOperations(limit);
    } catch {
      return rejectWithValue('Не удалось загрузить историю операций');
    }
  },
);

const operationSlice = createSlice({
  name: 'operation',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getOperationsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getOperationsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(getOperationsThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const operationReducer = operationSlice.reducer;
