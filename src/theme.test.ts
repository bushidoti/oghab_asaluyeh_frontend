import fs from 'fs';
import path from 'path';
import {palettes} from './theme';

/** tokens.css (plain CSS) and theme.ts (Ant Design) describe the same colors; keep them identical. */
const css = fs.readFileSync(path.join(__dirname, 'styles', 'tokens.css'), 'utf8');

const block = (selector: string): Record<string, string> => {
    const start = css.indexOf(selector + ' {');
    const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('\n}', start));
    const vars: Record<string, string> = {};
    body.split('\n').forEach((line) => {
        const m = line.match(/^\s*--([a-z-]+):\s*(.+?);\s*$/);
        if (m) vars[m[1]] = m[2];
    });
    return vars;
};

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const norm = (v: string) => v.toLowerCase().replace(/\s+/g, '');

describe('design tokens', () => {
    (['light', 'dark'] as const).forEach((mode) => {
        it(`${mode} palette matches tokens.css`, () => {
            const vars = block(mode === 'light' ? ':root' : ":root[data-theme='dark']");
            Object.entries(palettes[mode]).forEach(([key, value]) => {
                expect({key, value: norm(vars[kebab(key)] ?? 'MISSING')}).toEqual({key, value: norm(value)});
            });
        });
    });
});
