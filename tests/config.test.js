import {describe, expect, it} from 'vitest';
import {buildObfuscatorConfig} from '../src/config.js';

describe('buildObfuscatorConfig', () => {
    it('is the low preset plus only what is safe on a page the app does not own', () => {
        expect(buildObfuscatorConfig({})).toEqual({
            optionsPreset: 'low-obfuscation',
            target: 'browser-no-eval',
            disableConsoleOutput: false,
            debugProtection: false,
            debugProtectionInterval: 0,
            selfDefending: false,
        });
    });

    it('lets overrides win over every default, and passes a seed through them', () => {
        const config = buildObfuscatorConfig({selfDefending: true, target: 'browser', debugProtection: true, seed: 1234});

        expect(config).toMatchObject({selfDefending: true, target: 'browser', debugProtection: true, seed: 1234});
    });

    it('takes the preset from overrides', () => {
        expect(buildObfuscatorConfig({optionsPreset: 'high-obfuscation'}).optionsPreset).toBe('high-obfuscation');
    });
});
