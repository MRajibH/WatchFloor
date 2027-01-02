import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Lab, PythonLab, SiemLab } from '@content/labs/types.ts';
import { lanternfishDomain } from '@content/datasets/directory.ts';
import { labWorld } from '@content/datasets/lab-world.ts';
import { windowsPc } from '@content/datasets/windows-pc.ts';
import { runKql } from '@/lib/engines/kql/run.ts';
import { runPs } from '@/lib/engines/powershell/run.ts';
import { commands, runLine } from '@/lib/engines/shell/run.ts';

/** Code that a learner reads must work. Every sample in every lesson is run here. */
const content = new URL('../../content/', import.meta.url).pathname;
const lessons = readdirSync(content).filter((d) => /^(m|t)\d\d-/.test(d)).flatMap((d) => readdirSync(join(content, d)).filter((f) => f.endsWith('.mdx')).map((f) => {
  const text = readFileSync(join(content, d, f), 'utf8');
  const blocks = [...text.matchAll(/^```(\w+)\n([\s\S]*?)^```/gm)].map((m) => ({ lang: m[1]!, code: m[2]! }));
  return { name: `${d}/${f}`, lab: /^lab: (.+)$/m.exec(text)![1]!, blocks };
}));
const labOf = async (id: string) => ((await import(join(content, 'labs', `${id}.ts`))) as { default: Lab }).default;

function python(files: Record<string, string>, code: string, env: Record<string, string> = {}): string {
  const dir = mkdtempSync(join(tmpdir(), 'wf-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  // -I keeps the learner's folder out of the way of Python itself, so the lab's own modules are added by hand.
  return execFileSync('python3', ['-I', '-c', `import sys; sys.path.insert(0, "")\n${code}`], { cwd: dir, encoding: 'utf8', timeout: 20_000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, ...env } });
}

for (const lesson of lessons) {
  const of = (lang: string) => lesson.blocks.filter((b) => b.lang === lang).map((b) => b.code);
  if (of('kusto').length) it(`KQL in ${lesson.name}`, async () => {
    const data = ((await labOf(lesson.lab)) as SiemLab).tables();
    for (const code of of('kusto')) expect(runKql(code, data).rows.length, code).toBeGreaterThan(0);
  });
  if (of('python').length) it(`Python in ${lesson.name}`, async () => {
    const lab = await labOf(lesson.lab);
    const files = lab.engine === 'python' ? lab.files() : {};
    const env = lab.engine === 'python' ? lab.env : {};
    // Samples build on each other, as they do for a reader. Fragments that need a web form get one.
    expect(() => python(files, `username = "x"\n${of('python').join('\n')}`, env)).not.toThrow();
  });
  // Shell samples run on the computer the lesson is about, one after another, as a reader would type them.
  const shell = of('bash').filter((c) => c.trim().split('\n').every((l) => !/^[a-z]/.test(l) || l.split(/[ ;=]/)[0]! in commands || /^(?:(?:if|then|else|fi|for|while|do|done|echo)\b|\w+=)/.test(l)));
  if (shell.length) it(`commands in ${lesson.name}`, async () => {
    const lab = await labOf(lesson.lab);
    const world = lab.engine === 'terminal' || lab.engine === 'script' ? lab.world() : labWorld();
    for (const code of shell) {
      const { out } = runLine(code, world);
      expect(out, code).not.toMatch(/command not found|syntax error|No such file|invalid option|cannot read|not known|Permission denied|usage:/i);
    }
  });
  // PowerShell samples run on the Windows computer of the lesson. Each line must work, and must show something.
  const windows = of('powershell');
  if (windows.length) it(`PowerShell in ${lesson.name}`, async () => {
    const lab = await labOf(lesson.lab);
    const world = lab.engine === 'powershell' ? lab.world() : windowsPc({ ad: lanternfishDomain(), ...(lab.engine === 'events' ? { events: lab.events } : {}) });
    for (const line of windows.flatMap((code) => code.trim().split('\n'))) {
      const run = runPs(line, world);
      expect(run.ok, `${line}\n${run.out}`).toBe(true);
      if (!/^\$|Export-Csv|^Set-/.test(line)) expect(run.out.trim(), line).not.toBe('');
    }
  });
}

describe('Python labs', async () => {
  const labs = (await Promise.all(readdirSync(join(content, 'labs')).filter((f) => f !== 'types.ts').map((f) => labOf(f.slice(0, -3))))).filter((l): l is PythonLab => l.engine === 'python');
  it.each(labs.map((l) => [l.id, l] as const))('%s: the solution passes, the starting code does not', (_, lab) => {
    const judge = (code: string) => JSON.parse(python({ ...lab.files(), 'main.py': code, 'check.py': lab.check }, `
import ast, json
scope = {"__name__": "__main__"}
import io, contextlib
out = io.StringIO()
with contextlib.redirect_stdout(out):
    exec(compile(open("main.py").read(), "main.py", "exec"), scope)
scope["_output"] = out.getvalue()
scope["_code"] = open("main.py").read()
tree = ast.parse(open("check.py").read())
last = ast.Expression(tree.body.pop().value)
exec(compile(tree, "check.py", "exec"), scope)
print(json.dumps(eval(compile(last, "check.py", "eval"), scope)))`, lab.env)) as Record<string, boolean>;
    const goals = lab.goals.map((g) => g.id).sort();
    const solved = judge(lab.solution);
    expect(Object.keys(solved).sort()).toEqual(goals);
    expect(Object.values(solved).every(Boolean), JSON.stringify(solved)).toBe(true);
    expect(Object.values(judge(lab.starter)).some(Boolean)).toBe(false);
  });
});
