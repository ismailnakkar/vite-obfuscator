import type {Rolldown} from 'vite';

type ClassicOutput = Pick<Rolldown.NormalizedOutputOptions, 'format' | 'name' | 'extend'>;
type ChunkExports = Pick<Rolldown.OutputChunk, 'exports'>;

const CLASSIC_FORMATS: readonly ClassicOutput['format'][] = ['iife', 'umd'];

/** Rolldown declares a named IIFE's exports as a top-level `var`, unless the name is dotted or `extend` assigns them to `this`. */
function declaresNamedVar({format, name, extend}: ClassicOutput, chunk: ChunkExports): boolean {
    return format === 'iife' && !!name && !name.includes('.') && !extend && chunk.exports.length > 0;
}

/**
 * javascript-obfuscator declares its string-array helpers beside Rolldown's IIFE or UMD wrapper, not
 * inside it, and a classic script's top-level declarations are window globals another script could
 * replace. A function scope keeps them local, and returns a named IIFE's `var` so it stays global.
 */
export function functionScoped(code: string, outputOptions: ClassicOutput, chunk: ChunkExports): string {
    if (!CLASSIC_FORMATS.includes(outputOptions.format)) return code;

    if (declaresNamedVar(outputOptions, chunk)) {
        return `var ${outputOptions.name} = (function(){${code}\nreturn ${outputOptions.name};}).call(this);`;
    }

    return `(function(){${code}\n}).call(this);`;
}
