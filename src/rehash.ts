import {createHash} from 'node:crypto';

const VITE_HASH_LENGTH = 8;
const VITE_HASH_SUFFIX = new RegExp(`-[A-Za-z0-9_-]{${VITE_HASH_LENGTH}}\\.js$`);
const JS_SUFFIX = /\.js$/;

/**
 * Vite hashes names from pre-obfuscation bytes, so two builds would serve different bytes at one
 * `immutable` URL.
 */
export function rehashedName(fileName: string, code: string): string {
    const hash = createHash('sha256').update(code).digest('base64url').slice(0, VITE_HASH_LENGTH);

    return fileName.replace(VITE_HASH_SUFFIX.test(fileName) ? VITE_HASH_SUFFIX : JS_SUFFIX, `-${hash}.js`);
}
