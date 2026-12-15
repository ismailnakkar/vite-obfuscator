import {parse} from 'acorn';
import JavaScriptObfuscator from 'javascript-obfuscator';
import type {ObfuscatorOptions as JavaScriptObfuscatorOptions} from 'javascript-obfuscator';

const MAX_ATTEMPTS = 3;

interface Obfuscation {
    code: string;
    config: JavaScriptObfuscatorOptions;
    log: (message: string) => void;
}

function parses(code: string): boolean {
    try {
        parse(code, {ecmaVersion: 'latest', sourceType: 'module'});
        return true;
    } catch {
        return false;
    }
}

/** Retries an unparseable result: an unseeded run draws a fresh seed each time. */
export function obfuscateUntilItParses({code, config, log}: Obfuscation): string {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
            const output = JavaScriptObfuscator.obfuscate(code, config).getObfuscatedCode();

            if (parses(output)) return output;

            lastError = null;

            log(`attempt ${attempt}/${MAX_ATTEMPTS} did not parse`);
        } catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));
            log(`attempt ${attempt}/${MAX_ATTEMPTS} failed: ${lastError.message}`);
        }
    }

    throw new Error(`could not be obfuscated after ${MAX_ATTEMPTS} attempt(s)${lastError ? `: ${lastError.message}` : ': the output did not parse'}`);
}
