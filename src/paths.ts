/** Module ids use `/`; a root resolved on Windows, or an include written there, may use `\`. */
export const toPosix = (path: string): string => path.replaceAll('\\', '/');

/** `id` is `root` or under it, on whole segments: '…/links-extra' is not under '…/links'. */
export const isWithin = (id: string, root: string): boolean => id === root || id.startsWith(`${root}/`);

/** `id` ends with `suffix` on whole segments: 'first.js' matches '…/x/first.js', not '…/not-first.js'. */
export const endsWithPath = (id: string, suffix: string): boolean => id === suffix || id.endsWith(`/${suffix}`);
