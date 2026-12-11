#!/usr/bin/env node
// Claude Code PostToolUse hook (Edit|Write): format + lint the edited file.
// Reads the hook JSON from stdin, takes tool_input.file_path, and for .ts/.tsx files under src/
// runs Prettier (--write) then ESLint (--fix) using the project's local binaries.
// Exit 0 = fine / not applicable. Exit 2 = lint problems remain (stderr is shown to Claude).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir =
    process.env.CLAUDE_PROJECT_DIR ??
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const readStdin = async () => {
    let data = '';
    for await (const chunk of process.stdin) data += chunk;
    return data;
};

const run = (script, args) =>
    spawnSync(process.execPath, [path.join(projectDir, script), ...args], {
        cwd: projectDir,
        encoding: 'utf8',
    });

let payload;
try {
    payload = JSON.parse(await readStdin());
} catch {
    process.exit(0); // not a hook payload we understand
}

const filePath = payload?.tool_input?.file_path;
if (!filePath) process.exit(0);

const absolute = path.resolve(projectDir, filePath);
const relative = path.relative(projectDir, absolute);
const inSrc = !relative.startsWith('..') && relative.split(path.sep)[0] === 'src';

if (!inSrc || !/\.(ts|tsx)$/.test(absolute) || !existsSync(absolute)) process.exit(0);

const prettier = run('node_modules/prettier/bin/prettier.cjs', [
    '--write',
    '--log-level',
    'warn',
    absolute,
]);
if (prettier.status !== 0) {
    process.stderr.write(`prettier failed for ${relative}:\n${prettier.stderr || prettier.stdout}`);
    process.exit(2);
}

const eslint = run('node_modules/eslint/bin/eslint.js', ['--fix', '--max-warnings', '0', absolute]);
if (eslint.status !== 0) {
    process.stderr.write(
        `eslint problems remain in ${relative}:\n${eslint.stdout}${eslint.stderr}`,
    );
    process.exit(2);
}

process.exit(0);
