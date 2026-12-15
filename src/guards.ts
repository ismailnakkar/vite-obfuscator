import type {Rolldown} from 'vite';
import {isWithin, toPosix} from './paths.js';

type ChunkModules = Pick<Rolldown.OutputChunk, 'moduleIds'>;

/** Island modules bundled into no target chunk, so shipped readable. */
export function leakedIslandModules(
    chunks: readonly ChunkModules[],
    targets: readonly ChunkModules[],
    roots: readonly string[],
): string[] {
    const posixRoots = roots.map(toPosix);
    const inIsland = (id: string): boolean => posixRoots.some((root) => isWithin(toPosix(id), root));
    const covered = new Set(targets.flatMap((chunk) => chunk.moduleIds).filter(inIsland));

    return [...new Set(chunks.flatMap((chunk) => chunk.moduleIds).filter(inIsland))]
        .filter((id) => !covered.has(id));
}
