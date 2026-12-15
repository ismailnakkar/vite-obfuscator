import type {ResolvedBuildEnvironmentOptions, Rolldown} from 'vite';

type ManifestOptions = Pick<ResolvedBuildEnvironmentOptions, 'manifest' | 'ssrManifest' | 'chunkImportMap' | 'rolldownOptions'>;

/** As Vite's getImportMapFilename names it. */
function importMapFile(rolldownOptions: ManifestOptions['rolldownOptions']): string {
    const importMap = rolldownOptions.experimental?.chunkImportMap;

    return (typeof importMap === 'object' && importMap.fileName) || 'importmap.json';
}

/** The files Vite writes that name chunk files, at the paths Vite gives them. */
export function manifestFiles({manifest, ssrManifest, chunkImportMap, rolldownOptions}: ManifestOptions): string[] {
    return [
        manifest === true ? '.vite/manifest.json' : manifest,
        ssrManifest === true ? '.vite/ssr-manifest.json' : ssrManifest,
        chunkImportMap && importMapFile(rolldownOptions),
    ].filter((file): file is string => Boolean(file));
}

/** Rewrites the manifests and every HTML file to the renamed chunk files. */
export function repointAssets(
    bundle: Rolldown.OutputBundle,
    manifests: readonly string[],
    renames: Iterable<readonly [string, string]>,
): void {
    for (const [key, asset] of Object.entries(bundle)) {
        if (asset.type === 'asset' && (manifests.includes(key) || key.endsWith('.html'))) {
            asset.source = [...renames].reduce((source, [from, to]) => source.replaceAll(from, to), String(asset.source));
        }
    }
}
