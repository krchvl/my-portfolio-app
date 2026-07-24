import {
  fetchBaseQuery,
  createApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

interface FastApiError {
  detail?: string | Array<{ msg: string }>;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/',
  paramsSerializer: (params) => {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (Array.isArray(value)) {
        value.forEach((v) => {
          if (v !== undefined && v !== null) {
            searchParams.append(key, String(v));
          }
        });
      } else {
        searchParams.append(key, String(value));
      }
    });

    return searchParams.toString();
  },
});

export const customBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error) {
    const errorData = result.error.data as FastApiError | undefined;

    let extractedMessage: string | null = null;

    if (typeof errorData?.detail === 'string') {
      extractedMessage = errorData.detail;
    } else if (Array.isArray(errorData?.detail) && errorData.detail.length > 0) {
      extractedMessage = errorData.detail[0].msg || 'Ошибка валидации данных';
    }

    if (extractedMessage) {
      return {
        error: {
          status: 'CUSTOM_ERROR',
          error: extractedMessage,
          data: result.error.data,
        } as FetchBaseQueryError,
      };
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: customBaseQuery,
  tagTypes: [
    'Account',
    'Operation',
    'User',
    'AssetDetails',
    'AssetDistribution',
    'PortfolioAssets',
    'PortfolioHistory',
    'MarketAssets',
    'MarketNews',
    'MarketReports',
    'MarketSentiment',
    'MarketLeaders',
    'MarketIndicators',
    'CalendarEvent',
    'Notification',
    'NotificationStats',
  ],
  endpoints: () => ({}),
});
