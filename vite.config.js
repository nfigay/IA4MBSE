import { defineConfig } from 'vite';

// GitHub Pages: /IA4MBSE/ ; local server: VITE_BASE_PATH=/ npm run build
export default defineConfig({ base: process.env.VITE_BASE_PATH || '/IA4MBSE/' });
