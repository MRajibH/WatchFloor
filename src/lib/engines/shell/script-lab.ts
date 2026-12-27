import type { ScriptLab } from '../../../../content/labs/types.ts';
import { file, parent } from './fs.ts';
import { runLine } from './run.ts';
import type { World } from './types.ts';

function put(w: World, path: string, text: string, mode: number) {
  const at = parent({ ...w, user: 'root' }, path);
  if (!('error' in at)) at.dir.children[at.name] = file(text, { owner: w.user, group: w.groups[0]!, mode });
}

/** Puts the learner's script on a fresh computer and runs it there. */
export function runScript(lab: ScriptLab, source: string, args = '', files: Record<string, string> = {}): { out: string; code: number } {
  const w = lab.world();
  put(w, `${w.home}/${lab.file}`, source, 0o755);
  for (const [path, text] of Object.entries(files)) put(w, path, text, 0o644);
  const { out, code } = runLine(`./${lab.file} ${args}`, w);
  return { out, code };
}

export function goalsMet(lab: ScriptLab, source: string): string[] {
  return Object.entries(lab.checks).filter(([, check]) => check((args, files) => runScript(lab, source, args, files))).map(([goal]) => goal);
}
