export function createFileSymlinkOrSkip(
    target: string,
    link: string,
    skip: (reason: string) => never,
): void;
