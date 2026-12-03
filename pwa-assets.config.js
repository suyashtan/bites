import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// iOS and maskable icons must be opaque, so pad them with the app's ink color instead of white.
const ink = { background: '#07080c', fit: 'contain' };

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: ink },
    apple: { ...minimal2023Preset.apple, resizeOptions: ink },
  },
  images: ['public/favicon.svg'],
});
