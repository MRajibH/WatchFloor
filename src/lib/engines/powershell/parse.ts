import { type Arg, type Node, type Param, PsError } from './types.ts';

/**
 * Reads a useful part of the PowerShell language. PowerShell reads a line in two
 * ways: after a command name, words are plain text. Everywhere else they are an
 * expression. Both live in this one parser, which works letter by letter.
 */
const word = /[A-Za-z0-9_]/;
const compare = ['eq', 'ne', 'gt', 'ge', 'lt', 'le', 'like', 'notlike', 'match', 'notmatch', 'contains', 'notcontains', 'in', 'notin', 'replace', 'split', 'join', 'is', 'isnot'];
const unit: Record<string, number> = { kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4 };
const escapes: Record<string, string> = { n: '\n', t: '\t', r: '\r', 0: '\0', a: '', b: '\b' };

export function parse(source: string): { body: Node[]; params: Param[] } {
  const s = source.replace(/\r\n/g, '\n').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2013/g, '-');
  let i = 0;
  const fail = (what: string): never => { throw new PsError(what); };
  const rest = (n: number) => s.slice(i, i + n);
  /** Skips blanks and comments, and line ends too when `lines` is on. */
  const skip = (lines = false) => {
    for (;;) {
      const c = s[i];
      if (c === ' ' || c === '\t' || (lines && (c === '\n' || c === ';'))) i++;
      else if (c === '`' && s[i + 1] === '\n') i += 2;
      else if (rest(2) === '<#') { const end = s.indexOf('#>', i); if (end < 0) fail('The comment that starts with <# has no end.'); i = end + 2; }
      else if (c === '#') while (i < s.length && s[i] !== '\n') i++;
      else return;
    }
  };
  const eat = (text: string) => { if (rest(text.length).toLowerCase() !== text) return false; i += text.length; return true; };
  const need = (text: string, where: string) => { skip(true); if (!eat(text)) fail(`Missing ${text === ')' ? "closing ')'" : `'${text}'`} ${where}.`); };
  const name = () => { const from = i; while (i < s.length && word.test(s[i]!)) i++; return s.slice(from, i); };
  const peekWord = () => /^[A-Za-z]+/.exec(s.slice(i, i + 12))?.[0].toLowerCase() ?? '';

  function variable(): Node {
    i++; // the dollar sign
    if (s[i] === '(') { i++; const body = statements(')'); need(')', 'in the expression'); return { t: 'sub', body }; }
    if (s[i] === '{') { const end = s.indexOf('}', i); if (end < 0) fail("Missing '}' after the variable name."); const n = s.slice(i + 1, end); i = end + 1; return { t: 'var', name: n }; }
    if (s[i] === '?' || s[i] === '$') return { t: 'var', name: s[i++]! };
    let n = name();
    if (n && s[i] === ':' && s[i + 1] !== ':') { if (!word.test(s[i + 1] ?? '')) fail("Variable reference is not valid. ':' was not followed by a valid variable name character. Consider using ${} to delimit the name."); i++; n += `:${name()}`; }
    if (!n) return { t: 'lit', v: '$' };
    return { t: 'var', name: n };
  }

  function quoted(): Node {
    const mark = s[i++]!;
    if (mark === "'") { let out = ''; for (;;) { if (i >= s.length) fail("The text is missing its closing '."); if (s[i] === "'") { if (s[i + 1] !== "'") break; i++; } out += s[i++]; } i++; return { t: 'lit', v: out }; }
    const parts: (string | Node)[] = [];
    let text = '';
    for (;;) {
      if (i >= s.length) fail('The text is missing its closing ".');
      const c = s[i]!;
      if (c === '"') { if (s[i + 1] !== '"') break; text += '"'; i += 2; }
      else if (c === '`') { const n = s[i + 1] ?? ''; text += n in escapes ? escapes[n] : n; i += 2; }
      else if (c === '$' && /[A-Za-z_({?$]/.test(s[i + 1] ?? '')) { if (text) parts.push(text); text = ''; parts.push(variable()); }
      else { text += c; i++; }
    }
    i++;
    if (!parts.length) return { t: 'lit', v: text };
    if (text) parts.push(text);
    return { t: 'text', parts };
  }

  function here(): Node {
    const mark = s[i + 1]!;
    const end = s.indexOf(`\n${mark}@`, i);
    if (end < 0) fail(`The block of text is missing its end: ${mark}@ at the start of a line.`);
    const text = s.slice(s.indexOf('\n', i) + 1, Math.max(end, s.indexOf('\n', i) + 1));
    i = end + 3;
    if (mark === "'") return { t: 'lit', v: text };
    return parse(`"${text.replace(/"/g, '""')}"`).body[0]!;
  }

  function block(): Node {
    const from = i;
    i++;
    const params = paramList();
    const body = statements('}');
    need('}', 'at the end of the block');
    return { t: 'block', body, params, source: s.slice(from + 1, i - 1) };
  }

  function paramList(): Param[] {
    const back = i;
    skip(true);
    while (/^\[CmdletBinding/i.test(rest(14))) { i = s.indexOf(']', i) + 1; skip(true); }
    if (!/^param\s*\(/i.test(rest(20))) { i = back; return []; }
    i = s.indexOf('(', i) + 1;
    const out: Param[] = [];
    for (;;) {
      skip(true);
      if (eat(')')) return out;
      while (s[i] === '[') { let deep = 0; do { if (s[i] === '[') deep++; if (s[i] === ']') deep--; i++; } while (deep && i < s.length); skip(true); }
      if (s[i] !== '$') fail("Missing ')' in the list of parameters.");
      i++;
      const p: Param = { name: name() };
      skip(true);
      if (eat('=')) { skip(true); p.value = noComma(); }
      out.push(p);
      skip(true);
      eat(',');
    }
  }

  function primary(): Node {
    skip();
    const c = s[i];
    if (c === undefined) return fail('Something is missing at the end of the line.');
    if (c === '$') return variable();
    if (c === '"' || c === "'") return quoted();
    if (c === '@') {
      const n = s[i + 1];
      if (n === '(') { i += 2; const body = statements(')'); need(')', 'after @('); return { t: 'list', body }; }
      if (n === '{') { i += 2; return hash(); }
      if ((n === '"' || n === "'") && /^@["'][ \t]*\n/.test(s.slice(i, i + 40))) return here();
      return fail('A single @ does not mean anything here.');
    }
    if (c === '(') { i++; const body = statements(')'); need(')', 'in the expression'); if (body.length !== 1) fail('An expression was expected after (.'); return body[0]!.t === 'pipe' ? { t: 'sub', body } : body[0]!; }
    if (c === '{') return block();
    if (c === '[') {
      const m = /^\[([\w.]+)(\[\])?\]/.exec(s.slice(i, i + 60)) ?? fail('Missing ] after the type name.');
      i += m[0].length;
      const type = m[1]!.toLowerCase().replace(/^system\./, '');
      if (eat('::')) { const n = name(); return { t: 'static', type, name: n, args: s[i] === '(' ? list() : null }; }
      return { t: 'cast', to: type + (m[2] ?? ''), of: unary() };
    }
    const num = /^(0x[0-9a-f]+|\d+(?:\.\d+)?|\.\d+)(kb|mb|gb|tb)?(?!\w)/i.exec(s.slice(i, i + 30));
    if (num) { i += num[0].length; return { t: 'lit', v: Number(num[1]) * (num[2] ? unit[num[2].toLowerCase()]! : 1) }; }
    return fail(`Unexpected token '${/^\S+/.exec(s.slice(i))![0]}' in expression or statement.`);
  }

  function hash(): Node {
    const pairs: [Node, Node][] = [];
    for (;;) {
      skip(true);
      if (eat('}')) return { t: 'hash', pairs };
      if (i >= s.length) fail("Missing '}' at the end of the @{ } table.");
      const key: Node = s[i] === '"' || s[i] === "'" ? quoted() : s[i] === '$' ? variable() : { t: 'lit', v: name() || fail(`Unexpected '${s[i]}' in the @{ } table.`) };
      skip();
      if (!eat('=')) fail("Missing '=' after a name in the @{ } table.");
      skip(true);
      pairs.push([key, pipeline()]);
      skip();
      if (s[i] !== ';' && s[i] !== '\n' && s[i] !== '}') fail("Entries in a @{ } table are separated with ; or with a new line.");
    }
  }

  function list(): Node[] {
    i++; // (
    const out: Node[] = [];
    for (;;) { skip(true); if (eat(')')) return out; out.push(noComma()); skip(true); if (s[i] === ',') i++; else if (s[i] !== ')') fail("Missing ')' in the method call."); }
  }

  /** .Name, .Method(), and [0] directly after a value. */
  function after(node: Node): Node {
    let n = node;
    for (;;) {
      if (s[i] === '.' && /[A-Za-z_$"']/.test(s[i + 1] ?? '')) {
        i++;
        const key: Node = s[i] === '$' ? variable() : s[i] === '"' || s[i] === "'" ? quoted() : { t: 'lit', v: name() };
        n = s[i] === '(' && key.t === 'lit' ? { t: 'call', of: n, name: String(key.v), args: list() } : { t: 'prop', of: n, name: key };
      } else if (s[i] === '[') { i++; const at = expression(); need(']', 'after the index'); n = { t: 'index', of: n, at }; }
      else return n;
    }
  }

  function unary(): Node {
    skip();
    if (/^-not\b/i.test(rest(5))) { i += 4; return { t: 'not', of: unary() }; }
    if (/^-join\b/i.test(rest(6))) { i += 5; return { t: 'join', of: unary() }; }
    if (s[i] === '!') { i++; return { t: 'not', of: unary() }; }
    if (s[i] === '-' && /[\d.$(]/.test(s[i + 1] ?? '')) { i++; return { t: 'neg', of: after(primary()) }; }
    return after(primary());
  }
  function comma(): Node {
    if (s[i] === ',') i++;
    const first = unary();
    const items = [first];
    for (;;) { const back = i; skip(); if (s[i] !== ',') { i = back; break; } i++; skip(true); items.push(unary()); }
    return items.length > 1 ? { t: 'array', items } : first;
  }
  /** One level for each group of signs, from the strongest to the weakest. */
  const level = (next: () => Node, read: () => string | null) => (): Node => {
    let a = next();
    for (;;) {
      const back = i;
      skip();
      const op = read();
      if (!op) { i = back; return a; }
      skip(true);
      a = { t: 'op', op, a, b: next() };
    }
  };
  const minus = (names: string[]) => () => { const m = /^-(c|i)?([a-z]+)\b/i.exec(s.slice(i, i + 16)); const all = m && names.includes((m[1] ?? '').toLowerCase() + m[2]!.toLowerCase()) ? (m[1] ?? '').toLowerCase() + m[2]!.toLowerCase() : m && names.includes(m[2]!.toLowerCase()) ? (m[1]?.toLowerCase() === 'c' ? 'c' : '') + m[2]!.toLowerCase() : null; if (all) i += m![0].length; return all; };
  const signs = (chars: string) => () => (chars.includes(s[i] ?? '\0') && s[i + 1] !== '=' && !(s[i] === '-' && /[A-Za-z]/.test(s[i + 1] ?? '')) ? s[i++]! : null);
  const tower = (base: () => Node) => {
    const range = level(base, () => (rest(2) === '..' ? (i += 2, '..') : null));
    const format = level(range, minus(['f']));
    const times = level(format, signs('*/%'));
    const plus = level(times, signs('+-'));
    const comparing = level(plus, minus(compare));
    return level(comparing, minus(['and', 'or', 'xor']));
  };
  const expression = tower(comma);
  const noComma = tower(unary);

  /** A word after a command: text as it stands, with variables filled in. */
  function bare(): Node {
    const parts: (string | Node)[] = [];
    let text = '';
    while (i < s.length && !/[\s;|(){},>]/.test(s[i]!)) {
      const c = s[i]!;
      if (c === '`') { text += s[i + 1] ?? ''; i += 2; }
      else if (c === '$' && /[A-Za-z_({]/.test(s[i + 1] ?? '')) { if (text) parts.push(text); text = ''; parts.push(variable()); }
      else if (c === '"' || c === "'") { const q = quoted(); if (q.t === 'lit') text += String(q.v); else { if (text) parts.push(text); text = ''; parts.push(q); } }
      else { text += c; i++; }
    }
    if (!parts.length) return { t: 'lit', v: /^-?(?:\d+(?:\.\d+)?|0x[0-9a-f]+)$/i.test(text) ? Number(text) : /^\d+(?:kb|mb|gb)$/i.test(text) ? parseInt(text) * unit[text.slice(-2).toLowerCase()]! : text };
    if (text) parts.push(text);
    return { t: 'text', parts };
  }
  function argument(): Node {
    const one = (): Node => {
      const c = s[i]!;
      if (c === '$' || c === '(' || c === '{' || c === '"' || c === "'" || (c === '@' && /[({"']/.test(s[i + 1] ?? ''))) {
        const back = i;
        const n = after(primary());
        // "$home\file" without quotes: the variable is only the start of a longer word.
        if (i < s.length && !/[\s;|(){},>]/.test(s[i]!) && (c === '$' || c === '"' || c === "'")) { i = back; return bare(); }
        return n;
      }
      return bare();
    };
    const items = [one()];
    for (;;) { const back = i; skip(); if (s[i] !== ',') { i = back; break; } i++; skip(true); items.push(one()); }
    return items.length > 1 ? { t: 'array', items } : items[0]!;
  }

  function command(): Node {
    const from = i;
    let called: Node;
    if (s[i] === '&' || (s[i] === '.' && /\s/.test(s[i + 1] ?? ''))) { i++; skip(); called = s[i] === '"' || s[i] === "'" ? quoted() : s[i] === '$' ? variable() : s[i] === '{' ? block() : bare(); } else called = bare();
    const args: Arg[] = [];
    for (;;) {
      skip();
      const c = s[i];
      const here = i;
      if (c === undefined || '\n;|)}'.includes(c)) break;
      if (/^(\d?>|\*>)/.test(rest(2))) break;
      if (c === '&') fail("The ampersand (&) is not allowed here. To run two commands, use a semicolon.");
      const flag = /^-([A-Za-z_][\w]*)(:)?/.exec(s.slice(i, i + 60));
      if (flag) { i += flag[0].length; if (flag[2]) { skip(); args.push({ flag: flag[1]!, value: argument() }); } else args.push({ flag: flag[1]! }); } else args.push({ value: argument() });
      if (i === here) fail(`Unexpected token '${c}' in expression or statement.`);
    }
    return { t: 'cmd', name: called, args, at: s.slice(from, i).trim() };
  }

  const startsExpression = () => /^(?:[$"'([{!@]|-?\d|-not\b|-join\b|,)/i.test(s.slice(i, i + 8)) && !/^\d+[A-Za-z]/.test(s.slice(i, i + 8).replace(/^\d+(kb|mb|gb)\b/i, '0'));
  function pipeline(): Node {
    skip();
    const steps: Node[] = [startsExpression() ? expression() : command()];
    let to: { file: Node; add: boolean } | undefined;
    let quiet = false;
    for (;;) {
      skip();
      const r = /^(2|\*|1)?(>>?)(&1)?/.exec(rest(5));
      if (r) { i += r[0].length; if (r[3]) continue; skip(); const file = argument(); if (r[1] !== '2') to = { file, add: r[2] === '>>' }; if (r[1] === '2' || r[1] === '*') quiet = true; continue; }
      // A pipe may also stand at the start of the next line.
      const next = /^\s*\|/.exec(s.slice(i));
      if (next && s[i + next[0].length] !== '|') { i += next[0].length; skip(true); if (i >= s.length) fail('An empty pipe element is not allowed.'); if (startsExpression() && s[i] !== '{') fail('Expressions are only allowed as the first element of a pipeline.'); steps.push(command()); continue; }
      break;
    }
    return steps.length === 1 && !to && steps[0]!.t !== 'cmd' ? steps[0]! : { t: 'pipe', steps, ...(to ? { to } : {}), ...(quiet ? { quiet } : {}) };
  }

  const body = (): Node[] => { need('{', 'to open the block'); const b = statements('}'); need('}', 'at the end of the block'); return b; };
  const inBrackets = (): Node => { need('(', 'after the keyword'); skip(true); const n = pipeline(); need(')', 'in the expression'); return n; };

  function statement(): Node {
    const w = peekWord();
    const key = s.slice(i + w.length, i + w.length + 1);
    if (w === 'if' && /[\s(]/.test(key)) {
      i += 2;
      const arms: [Node, Node[]][] = [[inBrackets(), body()]];
      for (;;) {
        const back = i;
        skip(true);
        const next = peekWord();
        if (next === 'elseif') { i += 6; arms.push([inBrackets(), body()]); continue; }
        if (next === 'else') { i += 4; return { t: 'if', arms, other: body() }; }
        i = back;
        return { t: 'if', arms, other: null };
      }
    }
    if (w === 'foreach' && /^foreach\s*\(\s*\$/i.test(rest(30))) {
      i = s.indexOf('$', i) + 1;
      const n = name();
      skip();
      if (!eat('in')) fail("Missing 'in' after the variable in the foreach loop.");
      skip();
      const of = pipeline();
      need(')', 'after the foreach list');
      return { t: 'each', name: n, of, body: body() };
    }
    if (w === 'while' && /[\s(]/.test(key)) { i += 5; const test = inBrackets(); return { t: 'while', test, body: body() }; }
    if (w === 'function' && /\s/.test(key)) {
      i += 8; skip();
      const n = /^[\w-]+/.exec(s.slice(i, i + 60))?.[0] ?? fail('The function needs a name.');
      i += n.length; skip(true);
      let params: Param[] = [];
      if (s[i] === '(') { const b = parse(`param${s.slice(i, s.indexOf('{', i))}`); params = b.params; i = s.indexOf('{', i); }
      need('{', 'to open the function');
      if (!params.length) params = paramList();
      const b = statements('}');
      need('}', 'at the end of the function');
      return { t: 'function', name: n, params, body: b };
    }
    if (w === 'return' && !word.test(key) && key !== '-') { i += 6; skip(); return { t: 'return', value: i >= s.length || '\n;}'.includes(s[i]!) ? null : pipeline() }; }
    if ((w === 'break' || w === 'continue') && !/[\w-]/.test(key)) { i += w.length; return { t: 'jump', how: w }; }
    const first = pipeline();
    skip();
    const op = /^(\+=|-=|=)(?!=)/.exec(rest(3))?.[1];
    if (op && ['var', 'prop', 'index', 'cast'].includes(first.t)) { i += op.length; skip(true); return { t: 'set', to: first.t === 'cast' ? first.of! : first, op, value: statement() }; }
    return first;
  }

  function statements(until: string): Node[] {
    const out: Node[] = [];
    for (;;) {
      skip(true);
      if (i >= s.length || (until && s[i] === until)) return out;
      if (s[i] === '}' || s[i] === ')') fail(`Unexpected token '${s[i]}' in expression or statement.`);
      out.push(statement());
      skip();
      if (i < s.length && !'\n;'.includes(s[i]!) && s[i] !== until && out.at(-1)!.t !== 'if' && out.at(-1)!.t !== 'each' && out.at(-1)!.t !== 'while' && out.at(-1)!.t !== 'function') fail(`Unexpected token '${/^\S+/.exec(s.slice(i))![0]}' in expression or statement.`);
    }
  }

  const params = paramList();
  return { body: statements(''), params };
}
