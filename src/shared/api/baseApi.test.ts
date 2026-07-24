import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { customBaseQuery } from './baseApi';

const { mockRawBaseQuery } = vi.hoisted(() => ({
  mockRawBaseQuery: vi.fn(),
}));

vi.mock('@reduxjs/toolkit/query/react', async () => {
  const actual = await vi.importActual('@reduxjs/toolkit/query/react');
  return {
    ...actual,
    fetchBaseQuery: vi.fn(() => mockRawBaseQuery),
  };
});

describe('baseApi', () => {
  beforeEach(() => {
    mockRawBaseQuery.mockReset();
  });

  describe('paramsSerializer', () => {
    it('should correctly serialize primitive and array query parameters', () => {
      const [[options]] = vi.mocked(fetchBaseQuery).mock.calls;
      const paramsSerializer = options?.paramsSerializer as (
        params: Record<string, unknown>,
      ) => string;

      const serialized = paramsSerializer({
        simple: 'test',
        number: 42,
        array: ['a', 'b'],
        emptyArray: [],
        arrayWithNull: ['valid', null, undefined],
        nullable: null,
        undef: undefined,
      });

      expect(serialized).toBe('simple=test&number=42&array=a&array=b&arrayWithNull=valid');
    });
  });

  describe('customBaseQuery error handling', () => {
    const apiMock = {} as BaseQueryApi;
    const extraOptionsMock = {};

    it('should return raw result when there is no error', async () => {
      const mockResponse = { data: { success: true } };
      mockRawBaseQuery.mockResolvedValueOnce(mockResponse);

      const result = await customBaseQuery('/test', apiMock, extraOptionsMock);

      expect(result).toEqual(mockResponse);
    });

    it('should extract string detail error message', async () => {
      mockRawBaseQuery.mockResolvedValueOnce({
        error: {
          status: 400,
          data: { detail: 'Custom error detail' },
        },
      });

      const result = await customBaseQuery('/test', apiMock, extraOptionsMock);

      expect(result).toEqual({
        error: {
          status: 'CUSTOM_ERROR',
          error: 'Custom error detail',
          data: { detail: 'Custom error detail' },
        },
      });
    });

    it('should extract first message from FastAPI validation array', async () => {
      mockRawBaseQuery.mockResolvedValueOnce({
        error: {
          status: 422,
          data: {
            detail: [{ msg: 'Field is required' }, { msg: 'Value must be positive' }],
          },
        },
      });

      const result = await customBaseQuery('/test', apiMock, extraOptionsMock);

      expect(result).toEqual({
        error: {
          status: 'CUSTOM_ERROR',
          error: 'Field is required',
          data: {
            detail: [{ msg: 'Field is required' }, { msg: 'Value must be positive' }],
          },
        },
      });
    });

    it('should fallback to default validation message when msg is missing in array', async () => {
      mockRawBaseQuery.mockResolvedValueOnce({
        error: {
          status: 422,
          data: {
            detail: [{}] as Array<{ msg?: string }>,
          },
        },
      });

      const result = await customBaseQuery('/test', apiMock, extraOptionsMock);

      expect(result).toEqual({
        error: {
          status: 'CUSTOM_ERROR',
          error: 'Ошибка валидации данных',
          data: {
            detail: [{}],
          },
        },
      });
    });

    it('should pass through raw error when detail is missing or not a handled type', async () => {
      const rawErrorResponse = {
        error: {
          status: 500,
          data: { other: 'Internal Server Error' },
        },
      };
      mockRawBaseQuery.mockResolvedValueOnce(rawErrorResponse);

      const result = await customBaseQuery('/test', apiMock, extraOptionsMock);

      expect(result).toEqual(rawErrorResponse);
    });

    it('should pass through raw error when detail array is empty', async () => {
      const rawErrorResponse = {
        error: {
          status: 422,
          data: { detail: [] },
        },
      };
      mockRawBaseQuery.mockResolvedValueOnce(rawErrorResponse);

      const result = await customBaseQuery('/test', apiMock, extraOptionsMock);

      expect(result).toEqual(rawErrorResponse);
    });
  });
});
