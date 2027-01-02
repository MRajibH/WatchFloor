import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { labWorld } from '@content/datasets/lab-world.ts';
import { sha1 } from '@/lib/engines/sha1.ts';
import { file } from '@/lib/engines/shell/fs.ts';
import { runLine } from '@/lib/engines/shell/run.ts';

const config = '[user]\n\tname = Trainee\n\temail = trainee@lanternfish.example\n[init]\n\tdefaultBranch = main\n[core]\n\tpager = cat\n';
const world = () => labWorld({ home: { '.gitconfig': file(config, { owner: 'trainee', group: 'staff' }) }, date: 'Mon Feb 8 09:12:40 2027' });

/** Runs the same lines with the real Git. Same name, same clock, so even the commit IDs must agree. */
function real(script: string[]): string[] {
  const home = mkdtempSync(join(tmpdir(), 'wf-git-'));
  writeFileSync(join(home, '.gitconfig'), config);
  const r = spawnSync('bash', ['--norc', '-c', `cd "$HOME"\n${script.map((l) => `${l} 2>&1\necho "@@@"`).join('\n')}`], { encoding: 'utf8', env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: home, LC_ALL: 'C', TZ: 'UTC', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_DATE: '2027-02-08T09:12:40Z', GIT_COMMITTER_DATE: '2027-02-08T09:12:40Z', GIT_PAGER: 'cat' } });
  return r.stdout.replaceAll(home, '/home/trainee').split('@@@\n').slice(0, -1).map((t) => t.trimEnd());
}
const mine = (script: string[]) => { const w = world(); return script.map((l) => runLine(l, w).out.trimEnd()); };

const start = ['mkdir tool', 'cd tool', 'git init', "printf 'import sys\\n\\ndef read(path):\\n    return open(path).read()\\n\\ndef main():\\n    print(read(sys.argv[1]))\\n\\nmain()\\n' > tool.py", "echo '# Tool' > README.md"];
const first = [...start, 'git add .', "git commit -m 'First version'"];
const scripts: Record<string, string[]> = {
  'a new project': [...start, 'git status', 'git status -s', 'git add README.md', 'git status', 'git status --short', 'git add .', 'git commit -m "First version"', 'git status', 'git log --decorate', 'git log --oneline --decorate', 'git show --decorate'],
  'nothing yet': ['mkdir x', 'cd x', 'git status', 'git init', 'git status', 'git log', 'git commit -m empty', 'git add nope', 'git add .', 'git diff'],
  'changing and looking': [...first, 'echo more >> README.md', 'git status', 'git diff', 'git diff README.md', 'git diff tool.py', 'git diff --stat', 'git add README.md', 'git diff', 'git diff --staged', 'echo again >> README.md', 'git status', 'git status -s', 'git diff', 'git commit -m "Say more"', 'git status', 'git commit -am "Say it again"', 'git log --oneline --decorate', 'git show --decorate HEAD~1', 'git diff HEAD~2 HEAD', 'git diff HEAD~1', 'git log -n 1 --decorate', 'git log -2 --oneline --decorate', 'git commit -m nothing'],
  'inside a program': [...first, "sed -i 's/print(read(sys.argv\\[1\\]))/text = read(sys.argv[1])\\n    print(text)/' tool.py", 'git diff', 'git commit -am "Name the text"', "printf 'import json\\n' > t; cat tool.py >> t; cat t > tool.py; rm t", 'git diff', "sed -i 's/^main()$/if __name__ == \"__main__\":\\n    main()/' tool.py", 'git diff', 'git commit -am "Two changes"', "grep -v open tool.py > ../t; cat ../t > tool.py", 'git diff', 'git diff --stat'],
  'leaving things out': [...start, "echo 'KEY=1' > .env", 'echo data > a.log', 'mkdir logs', 'echo x > logs/b.txt', 'mkdir src', 'echo y > src/c.py', 'git status', "printf '.env\\n*.log\\nlogs/\\n' > .gitignore", 'git status', 'git status -s', 'git add .', 'git status', 'git commit -m "First version"', 'git add .env', "echo '!keep.log' >> .gitignore", 'echo k > keep.log', 'git status -s', 'echo z > src/d.py', 'git status -s', 'mkdir src/deep', 'echo q > src/deep/e.py', 'git status'],
  'taking back': [...first, 'echo oops >> tool.py', 'git restore tool.py', 'git status', 'echo oops >> tool.py', 'git add tool.py', 'git restore --staged tool.py', 'git status', 'git restore nope', 'rm README.md', 'git status', 'git diff', 'git restore README.md', 'git status -s', 'git rm --cached README.md', 'git status', 'git status -s', 'git commit -m "Stop tracking"', 'git status', 'git rm tool.py', 'git status', 'git commit -m "Remove it"', 'git log --oneline --decorate'],
  'branches': [...first, 'git branch', 'git switch -c idea', 'git branch', "printf 'print(1)\\n' > idea.py", 'git add idea.py', 'git commit -m "Try an idea"', 'git log --oneline --decorate', 'git switch main', 'echo *', 'git log --oneline --decorate', 'git diff main idea', 'git diff main..idea --stat', 'git merge idea', 'git log --oneline --decorate', 'git branch -d idea', 'git branch -d idea', 'git switch nope', 'git switch main', 'git merge nope', 'git branch other', 'git merge other'],
  'two branches that both moved': [...first, 'git switch -c idea', 'echo a > a.txt', 'git add a.txt', 'git commit -m "Add a"', 'git switch main', 'echo b >> README.md', 'git commit -am "Change the text"', 'git merge --no-edit idea', 'git status', 'git show --stat --oneline HEAD~1 > /dev/null', 'cat README.md a.txt'],
  'going away with open changes': [...first, 'git switch -c idea', 'echo a >> README.md', 'git commit -am "On idea"', 'echo b >> README.md', 'git switch main', 'git restore README.md', 'echo c >> tool.py', 'git switch main', 'git diff --stat', 'git switch idea', 'git status -s', 'git branch -d main'],
  'changing the last commit': [...first, 'echo forgotten > more.txt', 'git add more.txt', 'git commit --amend --no-edit', 'git log --oneline --decorate', 'git show --decorate', 'git commit --amend -m "Better words"', 'git log --decorate'],
  'text without a line end, and empty files': [...start, "printf 'no end' > n.txt", 'touch empty', 'git add .', 'git commit -m one', "printf 'no end either' > n.txt", 'git diff', "printf 'now with an end\\n' > n.txt", 'git diff', 'rm empty', 'git diff', 'git commit -am two', 'chmod +x tool.py', 'git diff', 'git commit -am "Make it a program"', 'git show --decorate'],
  'remote': [...first, 'git remote', 'git remote add origin https://github.com/trainee/tool.git', 'git remote -v', 'git remote add origin x', 'git remote', 'git push', 'git remote remove origin', 'git remote -v', 'git push'],
  'config': ['git config user.name', 'git config --global user.name "Noor H"', 'git config user.name', 'git config --global core.editor nano', 'cat ~/.gitconfig', 'git config nope.nope', 'git config user.email'],
  'outside': ['git status', 'git log', 'git add .', 'git nope'],
};

describe('sha1', () => it.each(['', 'abc', 'x'.repeat(55), 'x'.repeat(64), 'কলম'.repeat(40)])('agrees with Node (%#)', (t) => expect(sha1(new TextEncoder().encode(t))).toBe(createHash('sha1').update(t).digest('hex'))));

describe('answers like the real Git', () => {
  it.each(Object.entries(scripts))('%s', (_, script) => {
    const [a, b] = [mine(script), real(script)];
    script.forEach((l, i) => { if (l !== 'git nope') expect(`$ ${l}\n${a[i]}`).toBe(`$ ${l}\n${b[i]}`); });
  });
});

describe('push', () => {
  const ready = () => { const w = world(); for (const l of [...first, 'git remote add origin https://github.com/trainee/tool.git']) runLine(l, w); return w; };
  it('sends a branch once, and only what is new afterwards', () => {
    const w = ready();
    expect(runLine('git push -u origin main', w).out).toMatch(/\* \[new branch\] {6}main -> main\nbranch 'main' set up to track 'origin\/main'\.$/);
    expect(runLine('git push', w).out).toBe('Everything up-to-date');
    runLine('echo x >> README.md; git commit -am more', w);
    expect(runLine('git status', w).out).toContain("Your branch is ahead of 'origin/main' by 1 commit.");
    expect(runLine('git push', w).out).toMatch(/ {3}[0-9a-f]{7}\.\.[0-9a-f]{7} {2}main -> main$/);
    expect(runLine('git log --oneline -1', w).out).toContain('(HEAD -> main, origin/main)');
  });
  it('is stopped while a key is anywhere in the commits, also in an old one', () => {
    const w = ready();
    for (const l of ['echo "KEY = lfk_live_8Jq2Zt7Xw4Nc1Rb6" > key.py', 'git add .', 'git commit -m "Add key"']) runLine(l, w);
    expect(runLine('git push -u origin main', w).out).toMatch(/GH013[\s\S]*key\.py:1/);
    for (const l of ['echo "KEY = None" > key.py', 'git commit -am "Remove key"']) runLine(l, w);
    expect(runLine('git push -u origin main', w).out).toMatch(/GH013/);
  });
});
it('survives strange lines', () => { for (const l of ['git', 'git add', 'git commit', 'git diff x y z', 'git log nope', 'git show', 'git merge', 'git switch', 'git branch -d', 'git push a b', 'git remote add', 'git restore', 'git rm', 'git constructor', 'git config', 'git config x', 'git init a/b/c', 'git log -n', 'git diff HEAD~99']) { const w = world(); runLine('git init', w); expect(() => runLine(l, w), l).not.toThrow(); } });
