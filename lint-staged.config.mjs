const config = {
  '*.{js,jsx,ts,tsx,mjs,cjs}': ['eslint --fix', 'prettier --write'],
  '*.{ts,tsx}': () => 'tsc --noEmit',
  '*.{json,md,mdx,css,scss,yml,yaml}': ['prettier --write'],
}

export default config
