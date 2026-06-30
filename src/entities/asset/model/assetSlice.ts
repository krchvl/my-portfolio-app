import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { fetchAssetDistribution, fetchPortfolioHistory } from '../api/assetApi';
import type { AssetGroup, HistoricalPricePoint, ChartPeriod } from './types';

interface AssetState {
  distribution: {
    items: AssetGroup[];
    isLoading: boolean;
    error: string | null;
  };
  history: {
    points: HistoricalPricePoint[];
    period: ChartPeriod;
    isLoading: boolean;
    error: string | null;
  };
}

const initialState: AssetState = {
  distribution: {
    items: [],
    isLoading: false,
    error: null,
  },
  history: {
    points: [],
    period: '1Д',
    isLoading: false,
    error: null,
  },
};

export const getAssetDistributionThunk = createAsyncThunk(
  'asset/getDistribution',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAssetDistribution();
    } catch {
      return rejectWithValue('Не удалось загрузить распределение активов');
    }
  },
);

export const getPortfolioHistoryThunk = createAsyncThunk(
  'asset/getHistory',
  async (period: ChartPeriod, { rejectWithValue }) => {
    try {
      return await fetchPortfolioHistory(period);
    } catch {
      return rejectWithValue('Не удалось загрузить историю портфеля');
    }
  },
);

const assetSlice = createSlice({
  name: 'asset',
  initialState,
  reducers: {
    setChartPeriod: (state, action: PayloadAction<ChartPeriod>) => {
      state.history.period = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAssetDistributionThunk.pending, (state) => {
        state.distribution.isLoading = true;
        state.distribution.error = null;
      })
      .addCase(getAssetDistributionThunk.fulfilled, (state, action) => {
        state.distribution.isLoading = false;
        state.distribution.items = action.payload;
      })
      .addCase(getAssetDistributionThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;

        state.distribution.isLoading = false;
        state.distribution.error = action.payload as string;
      })

      .addCase(getPortfolioHistoryThunk.pending, (state) => {
        state.history.isLoading = true;
        state.history.error = null;
      })
      .addCase(getPortfolioHistoryThunk.fulfilled, (state, action) => {
        state.history.isLoading = false;
        state.history.points = action.payload;
      })
      .addCase(getPortfolioHistoryThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;

        state.history.isLoading = false;
        state.history.error = action.payload as string;
      });
  },
});

export const { setChartPeriod } = assetSlice.actions;
export const assetReducer = assetSlice.reducer;
