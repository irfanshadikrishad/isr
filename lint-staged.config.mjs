const config = {
  '*.{js,jsx,ts,tsx,mjs,cjs}': ['eslint --fix', 'prettier --write'],
  '*.{ts,tsx}': () => 'npm run type-check',
  '*.{json,md,mdx,css,scss,yml,yaml}': ['prettier --write'],
}

export default config
