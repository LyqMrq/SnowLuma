import fs from 'node:fs';

/**
 * File symlinks need Developer Mode or elevation on Windows, unlike junctions.
 * @param {string} target
 * @param {string} link
 * @param {(reason: string) => never} skip
 */
export function createFileSymlinkOrSkip(target, link, skip) {
  try {
    fs.symlinkSync(target, link, 'file');
  } catch (error) {
    if (
      process.platform === 'win32' &&
      error instanceof Error &&
      'code' in error &&
      error.code === 'EPERM'
    ) {
      skip('Windows file symlinks require Developer Mode or symbolic-link privilege');
    }

    throw error;
  }
}
