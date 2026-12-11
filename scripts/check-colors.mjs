// Design-token guard: components must use theme tokens (bg-primary, text-muted-foreground, ...),
// not raw Tailwind palette colours, white/black or hex values, so light and dark mode both work.
// Map pins and Mapbox paint props are exempt (the libraries take literal colours).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = 'src';
const EXEMPT = [
    'src/shared/components/map/',
    'src/features/orders/components/OrderTrackingMap.tsx',
    'src/test/',
    'src/shared/ui/', // shadcn primitives (overlay scrims)
];

const PALETTE =
    'slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const RULES = [
    [new RegExp(`\\b[a-z:-]*-(?:${PALETTE})-\\d{2,3}(?:/\\d+)?\\b`, 'g'), 'raw palette colour'],
    [/\b[a-z:-]*-(?:white|black)(?:\/\d+)?\b/g, 'white/black'],
    [/#[0-9a-fA-F]{3,8}\b/g, 'hex colour'],
];

const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? walk(path) : [path];
    });

const problems = [];
for (const file of walk(ROOT)) {
    const rel = relative('.', file).split(sep).join('/');
    if (!/\.tsx?$/.test(rel) || /\.test\.tsx?$/.test(rel)) continue;
    if (EXEMPT.some((e) => rel.startsWith(e))) continue;
    readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
            for (const [re, what] of RULES) {
                for (const m of line.matchAll(re))
                    problems.push(`${rel}:${i + 1}  ${what}: ${m[0]}`);
            }
        });
}

if (problems.length) {
    console.error(problems.join('\n'));
    console.error(
        `\n${problems.length} colour(s) outside the design tokens. See .claude/skills/design-system.`,
    );
    process.exit(1);
}
console.log('Colours: tokens only');
