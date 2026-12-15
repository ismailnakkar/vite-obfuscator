import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import obfuscator, {type ObfuscatorOptions} from '../src/index.js';

const base = {include: ['resources/js/a.js'], islandRoots: ['src']};

/** The hooks as these tests call them: Vite's own types allow an object hook, which this plugin's are not. */
interface CallableHooks {
    configResolved(config: {root: string}): void;
    buildStart(this: {error(message: string): void}): void;
}

const hooksOf = (options: ObfuscatorOptions) => obfuscator(options) as unknown as CallableHooks;

describe('the plugin', () => {
    it('is a post-enforced build plugin', () => {
        const plugin = obfuscator(base);

        expect(plugin.name).toBe('vite-obfuscator');
        expect(plugin.apply).toBe('build');
        expect(plugin.enforce).toBe('post');
        expect(plugin).not.toHaveProperty('config');
    });

    // Thrown before Vite has a plugin context to prefix it, so it carries its own.
    it('refuses to be constructed without include or islandRoots', () => {
        const refusal = '[Obfuscator] include and islandRoots are both required: with either empty the plugin obfuscates nothing and the boundary guard passes on any input.';

        expect(() => obfuscator({...base, include: []})).toThrow(refusal);
        expect(() => obfuscator({...base, islandRoots: []})).toThrow(refusal);
        // As an unchecked vite.config.js can pass it.
        expect(() => obfuscator({} as ObfuscatorOptions)).toThrow(refusal);
    });

    it('refuses a root that is not on disk', () => {
        const plugin = hooksOf({...base, islandRoots: ['src', 'no/such/dir']});
        const errors: string[] = [];

        plugin.configResolved({root: process.cwd()});
        plugin.buildStart.call({error: (m) => errors.push(m)});

        // Unprefixed: Vite adds `[plugin vite-obfuscator]`.
        expect(errors).toEqual([
            `islandRoots not found on disk: ${join(process.cwd(), 'no/such/dir')}. A root that matches no module silently disables the boundary guard — check the path.`,
        ]);
    });

    it('resolves islandRoots against Vite\'s root, not the working directory', () => {
        const plugin = hooksOf({...base, islandRoots: ['index.ts']});
        const errors: string[] = [];

        // 'index.ts' exists under src/, so this passes only if config.root was honoured.
        plugin.configResolved({root: join(process.cwd(), 'src')});
        plugin.buildStart.call({error: (m) => errors.push(m)});

        expect(errors).toEqual([]);
    });
});
