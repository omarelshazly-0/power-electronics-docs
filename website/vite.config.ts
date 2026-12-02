import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const repository = process.env.GITHUB_REPOSITORY;
const [owner, name] = repository?.split('/') ?? [];
const base = process.env.GITHUB_ACTIONS && name && name !== `${owner}.github.io`
  ? `/${name}/`
  : '/';

export default defineConfig({
  base,
  plugins: [react()],
});
