/**
 * @filename: lint-staged.config.mjs
 * @type {import('lint-staged').Configuration}
 */
export default {
  '*.{js,jsx,ts,tsx}': ['npm run lint:fix', 'npm run format:write'],
  '*.{css,md,json}': ['npm run format:write'],
};
