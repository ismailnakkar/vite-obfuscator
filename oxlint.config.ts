import devConfig from '@ismailnakkar/dev-config/oxlint';
import {defineConfig} from 'oxlint';

export default defineConfig({
    extends: [devConfig],
    // The shared config is for code that ships to a page. This plugin runs only inside `vite build`, in Node.
    env: {browser: false, node: true},
    // The package's own: oxlint reads ignorePatterns from the config it loads, never from one it extends.
    ignorePatterns: ['dist/**', 'node_modules/**'],
});
