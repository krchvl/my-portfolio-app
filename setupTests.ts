import '@testing-library/jest-dom/vitest';

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'location', {
    value: new URL('http://localhost'),
    writable: true,
  });
}
