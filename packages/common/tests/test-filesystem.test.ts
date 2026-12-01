import fs from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFileSymlinkOrSkip } from '../../../tools/test-filesystem.mjs';

afterEach(() => vi.restoreAllMocks());

describe('file-symlink test capability handling', () => {
    it('requests a file link without skipping when creation succeeds', () => {
        const create = vi.spyOn(fs, 'symlinkSync').mockImplementation(() => undefined);
        const skip = vi.fn((_reason: string): never => {
            throw new Error('unexpected skip');
        });

        createFileSymlinkOrSkip('fixture-target', 'fixture-link', skip);
        expect(create).toHaveBeenCalledWith('fixture-target', 'fixture-link', 'file');
        expect(skip).not.toHaveBeenCalled();
    });

    it.each(['EACCES', 'ENOENT', 'EIO'])('does not hide a %s fixture failure', (code) => {
        const failure = Object.assign(new Error('fixture failed'), { code });
        vi.spyOn(fs, 'symlinkSync').mockImplementation(() => {
            throw failure;
        });
        const skip = vi.fn((_reason: string): never => {
            throw new Error('unexpected skip');
        });

        expect(() => createFileSymlinkOrSkip('fixture-target', 'fixture-link', skip)).toThrow(
            failure,
        );
        expect(skip).not.toHaveBeenCalled();
    });

    it('only reports the Windows EPERM limitation after a real creation attempt', () => {
        const failure = Object.assign(new Error('fixture permission denied'), { code: 'EPERM' });
        const create = vi.spyOn(fs, 'symlinkSync').mockImplementation(() => {
            throw failure;
        });
        const skipped = new Error('explicitly skipped');
        const skip = vi.fn((_reason: string): never => {
            throw skipped;
        });

        expect(() => createFileSymlinkOrSkip('fixture-target', 'fixture-link', skip)).toThrow(
            process.platform === 'win32' ? skipped : failure,
        );
        expect(create).toHaveBeenCalledOnce();

        if (process.platform === 'win32') {
            expect(skip).toHaveBeenCalledWith(expect.stringContaining('symbolic-link privilege'));
        } else {
            expect(skip).not.toHaveBeenCalled();
        }
    });
});
