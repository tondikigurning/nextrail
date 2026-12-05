const config = {
  "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": ["eslint --fix", "prettier --write"],
  "*.{css,json,yaml,yml}": "prettier --write",
  "!(*AGENTS).md": "prettier --write",
};

export default config;
