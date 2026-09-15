import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: 'src/index.ts',
  platform: 'neutral',
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  target: 'es2018',
});
