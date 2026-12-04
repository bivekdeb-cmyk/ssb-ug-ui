// Sanity checks on dist/ug.css (run `npm run build` first).
//
// 1. Scope: every selector in every style rule involves [data-system='ug'] (or "ug"), so nothing in
//    the package can reach a page that hasn't switched SSB UG on. Allowed exceptions:
//      - a `:root` block whose only declaration is --font-family-serif
//      - @media / @supports / @container / @layer blocks (their rules are checked)
//      - @font-face blocks, and the from/to/% steps inside @keyframes
//    Rules nested inside a scoped rule (native CSS nesting) inherit its scope.
// 2. No !important.
// 3. Balanced braces.
// 4. No @import inside ug.css (concatenation would put it after other rules, where it is ignored).
//
// Node built-ins only.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const file = path.join(root, 'dist', 'ug.css');
const rel = path.relative(root, file);

const UG_SCOPE = /\[\s*data-system\s*=\s*(['"])ug\1\s*\]/;
const WRAPPERS = new Set(['media', 'supports', 'container', 'layer']);
const OPAQUE = new Set(['font-face', 'keyframes', '-webkit-keyframes']);

let css;
try {
  css = await readFile(file, 'utf8');
} catch {
  console.error(`check failed: ${rel} not found. Run \`npm run build\` first.`);
  process.exit(1);
}

const errors = [];

// Strip comments (outside strings), keeping line count so line numbers stay right.
function stripComments(src) {
  let out = '';
  let i = 0;
  let quote = null;
  while (i < src.length) {
    const c = src[i];
    if (quote) {
      out += c;
      if (c === '\\') {
        out += src[i + 1] ?? '';
        i += 2;
        continue;
      }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      out += c;
      i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const chunk = end === -1 ? src.slice(i) : src.slice(i, end + 2);
      out += chunk.replace(/[^\n]/g, ' ');
      i += chunk.length;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

const src = stripComments(css);

// Split on commas that are not inside parentheses or brackets.
function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let buf = '';
  let quote = null;
  for (const c of text) {
    if (quote) {
      buf += c;
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) {
      parts.push(buf.trim());
      buf = '';
      continue;
    }
    buf += c;
  }
  if (buf.trim()) parts.push(buf.trim());
  return parts;
}

// Walk the stylesheet. Each open block is a frame: { kind, scoped, decls, selector, line }.
//   kind: 'wrapper' | 'opaque' | 'rule' | 'root' | 'unknown-at'
const stack = [];
let buf = '';
let line = 1;
let bufLine = 1;
let parens = 0;
let quote = null;
let rules = 0;
let selectors = 0;
let braceError = false;

function top() {
  return stack[stack.length - 1];
}

function openBlock(prelude, at) {
  const parent = top();
  if (parent && parent.kind === 'opaque') return { kind: 'opaque' };

  if (prelude.startsWith('@')) {
    const name = prelude.slice(1).split(/[\s({]/)[0].toLowerCase();
    if (WRAPPERS.has(name)) return { kind: 'wrapper', scoped: parent?.scoped ?? false };
    if (OPAQUE.has(name)) return { kind: 'opaque' };
    errors.push(`line ${at}: unexpected at-rule block "@${name}"`);
    return { kind: 'unknown-at' };
  }

  // A style rule. Nested inside a scoped rule, it inherits the scope.
  rules++;
  const list = splitTopLevel(prelude);
  selectors += list.length;
  if (parent && parent.kind === 'rule' && parent.scoped) return { kind: 'rule', scoped: true };

  if (list.length === 1 && list[0] === ':root') {
    return { kind: 'root', decls: [], line: at };
  }

  const offending = list.filter((sel) => !UG_SCOPE.test(sel));
  if (offending.length) {
    for (const sel of offending) errors.push(`line ${at}: unscoped selector "${sel.replace(/\s+/g, ' ')}"`);
    return { kind: 'rule', scoped: false };
  }
  return { kind: 'rule', scoped: true };
}

function closeBlock(frame) {
  if (frame.kind !== 'root') return;
  const names = frame.decls.map((d) => d.split(':')[0].trim()).filter(Boolean);
  const extra = names.filter((n) => n !== '--font-family-serif');
  if (extra.length || frame.nested) {
    errors.push(
      `line ${frame.line}: ":root" may only define --font-family-serif` +
        (extra.length ? ` (found ${extra.join(', ')})` : ' (found a nested rule)'),
    );
  }
}

function statement(text, at) {
  const t = text.trim();
  if (!t) return;
  const frame = top();
  if (!frame) {
    if (t.startsWith('@')) {
      const name = t.slice(1).split(/[\s(;]/)[0].toLowerCase();
      if (name === 'import') errors.push(`line ${at}: @import inside ug.css (put imports in fonts.css)`);
    }
    return;
  }
  if (frame.kind === 'root') frame.decls.push(t);
}

for (let i = 0; i < src.length; i++) {
  const c = src[i];
  if (c === '\n') line++;

  if (quote) {
    buf += c;
    if (c === '\\') {
      buf += src[++i] ?? '';
      continue;
    }
    if (c === quote) quote = null;
    continue;
  }
  if (c === '"' || c === "'") {
    quote = c;
    buf += c;
    continue;
  }
  if (c === '(') parens++;
  if (c === ')') parens = Math.max(0, parens - 1);

  if (c === '{' && parens === 0) {
    const prelude = buf.trim().replace(/\s+/g, ' ');
    const at = bufLine;
    buf = '';
    const parent = top();
    if (parent && parent.kind === 'root') parent.nested = true;
    stack.push(openBlock(prelude, at));
    continue;
  }
  if (c === '}' && parens === 0) {
    statement(buf, bufLine);
    buf = '';
    const frame = stack.pop();
    if (!frame) {
      errors.push(`line ${line}: unmatched "}"`);
      braceError = true;
      continue;
    }
    closeBlock(frame);
    continue;
  }
  if (c === ';' && parens === 0) {
    statement(buf, bufLine);
    buf = '';
    continue;
  }

  if (!buf.trim() && /\S/.test(c)) bufLine = line;
  buf += c;
}

if (stack.length) {
  errors.push(`${stack.length} unclosed "{" at end of file`);
  braceError = true;
}

// !important, outside comments.
src.split('\n').forEach((text, idx) => {
  if (/!\s*important/i.test(text)) errors.push(`line ${idx + 1}: !important`);
});

const kb = (Buffer.byteLength(css) / 1024).toFixed(1);
if (errors.length) {
  console.error(`check failed: ${rel} has ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}

console.log(
  `check passed: ${rel} (${kb} KB), ${rules} rules, ${selectors} selectors, all scoped to [data-system='ug'], ` +
    `no !important, braces ${braceError ? 'UNBALANCED' : 'balanced'}`,
);
