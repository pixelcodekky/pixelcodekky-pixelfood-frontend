// Prints feature -> feature dependencies (non-test files) and any cycles; exits 1 on cycles.
// Usage: node scripts/check-feature-deps.mjs (npm run check:deps). Type-only imports count too.
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(process.argv[2] ?? '.', 'src', 'features');
const walk = (d) =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(d, e.name);
        return e.isDirectory() ? walk(p) : [p];
    });

const deps = {};
for (const feat of fs.readdirSync(root)) {
    const set = new Set();
    for (const f of walk(path.join(root, feat))) {
        if (!/\.(ts|tsx)$/.test(f) || /\.test\.tsx?$/.test(f)) continue;
        const text = fs.readFileSync(f, 'utf8');
        for (const m of text.matchAll(/from\s+['"]@\/features\/([a-z-]+)/g)) {
            if (m[1] !== feat) set.add(m[1]);
        }
    }
    deps[feat] = [...set].sort();
}
for (const [k, v] of Object.entries(deps)) console.log(`${k} -> ${v.join(', ') || '(none)'}`);

const cycles = [];
const visit = (node, stack) => {
    if (stack.includes(node)) {
        cycles.push([...stack.slice(stack.indexOf(node)), node].join(' -> '));
        return;
    }
    for (const n of deps[node] ?? []) visit(n, [...stack, node]);
};
for (const k of Object.keys(deps)) visit(k, []);
const unique = [...new Set(cycles)];
console.log(unique.length ? `CYCLES:\n  ${unique.join('\n  ')}` : 'NO CYCLES');
process.exit(unique.length ? 1 : 0);
