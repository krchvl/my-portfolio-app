interface CustomApiError {
  status: 'CUSTOM_ERROR';
  error: string;
}

export default function isCustomError(error: unknown): error is CustomApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as unknown as CustomApiError).status === 'CUSTOM_ERROR' &&
    'error' in error
  );
}
