import type {Rolldown} from 'vite';

type ChunkImports = Pick<Rolldown.OutputChunk, 'fileName' | 'imports' | 'dynamicImports'>;

/** Targets with every chunk they import before them, so a chunk is renamed before its importers are read. */
export function dependenciesFirst<Chunk extends ChunkImports>(targets: readonly Chunk[]): Chunk[] {
    const byFileName = new Map<string, Chunk>(targets.map((chunk) => [chunk.fileName, chunk]));
    const ordered: Chunk[] = [];
    const done = new Set<string>();
    const visiting = new Set<string>();

    const visit = (chunk: Chunk | undefined): void => {
        if (!chunk || done.has(chunk.fileName)) return;

        // Rolldown can emit chunks that import each other.
        if (visiting.has(chunk.fileName)) {
            throw new Error(`${chunk.fileName} is in an import cycle between obfuscated chunks, which cannot be renamed safely.`);
        }

        visiting.add(chunk.fileName);
        for (const fileName of [...chunk.imports, ...chunk.dynamicImports]) visit(byFileName.get(fileName));
        visiting.delete(chunk.fileName);

        done.add(chunk.fileName);
        ordered.push(chunk);
    };

    targets.forEach(visit);

    return ordered;
}
