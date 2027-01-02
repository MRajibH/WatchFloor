import { intelKey } from '../datasets/intel-service.ts';
import { labWorld } from '../datasets/lab-world.ts';
import { dir, file, lookup } from '../../src/lib/engines/shell/fs.ts';
import { type Repo, repoOf } from '../../src/lib/engines/shell/git.ts';
import type { World } from '../../src/lib/engines/shell/types.ts';
import projectLab from './signin-report.ts';
import type { TerminalLab } from './types.ts';

const mine = { owner: 'trainee', group: 'staff', time: 'Feb 10 08:40' };
const repo = (w: World) => repoOf(w, '/home/trainee/signin-report');
const reach = (r: Repo, id: string | undefined): string[] => (id ? [id, ...r.commits[id]!.parents.flatMap((p) => reach(r, p))] : []);
/** Everything that the branches still hold. A commit that was repaired with --amend does not count any more. */
const kept = (r?: Repo) => [...new Set(Object.values(r?.branches ?? {}).flatMap((id) => reach(r!, id)))].map((id) => r!.commits[id]!);
const secret = (p: string, text: string) => p === '.env' || p.endsWith('.log') || text.includes(intelKey);
const clean = (list: Repo['commits'][string][]) => list.every((c) => Object.entries(c.tree).every(([p, b]) => !secret(p, b.text)));
const ignoreFile = (w: World) => { const f = lookup(w, '/home/trainee/signin-report/.gitignore'); return 'node' in f && f.node.type === 'file' ? f.node.content : ''; };

const draft = `"""Ask the intel service about an address."""
import requests

KEY = "${intelKey}"


def look_up(address):
    answer = requests.get(
        "https://intel.lanternfish.example/v1/ip/" + address,
        headers={"Authorization": "Bearer " + KEY},
        timeout=10,
    )
    return answer.json() if answer.ok else None
`;

const lab: TerminalLab = {
  id: 'no-secrets-on-github', engine: 'terminal', title: 'Publish the tool, and nothing else', minutes: 50,
  summary: 'Your analyser is ready for GitHub. In the same folder lie a secret key and a log with real names. Bring the one out, and keep the others in.',
  intro: 'It is Wednesday 10 February. Your project is in the folder signin-report, and it is not yet a repository. The Git here answers like the real one. An empty repository on GitHub is waiting at https://github.com/trainee/signin-report.git',
  world: () => labWorld({
    date: 'Wed Feb 10 09:05:20 2027',
    home: {
      'signin-report': dir({
        'signin_report.py': file(projectLab.engine === 'python' ? projectLab.solution : '', mine), 'README.md': file('# signin-report\n\nFinds password spraying in a sign-in log.\n', mine),
        '.env': file(`INTEL_KEY=${intelKey}\n`, mine), 'signins.log': file('2027-01-20T03:45:40Z j.tanaka 192.0.2.150 FAIL\n2027-01-20T03:46:12Z l.moreau 192.0.2.150 OK\n', mine),
      }, mine),
      drafts: dir({ 'lookup.py': file(draft, mine) }, mine),
      '.gitconfig': file('[init]\n\tdefaultBranch = main\n', mine),
    },
  }),
  goals: [
    { id: 'who', text: 'Tell Git your name and an address. Both will be visible in every commit', hints: ['The settings are called user.name and user.email. --global means: for all my projects.', 'GitHub offers an address that hides your real one. It ends in users.noreply.github.com.', 'Type `git config --global user.name "Trainee"` and then `git config --global user.email "trainee@users.noreply.github.com"`.'] },
    { id: 'start', text: 'Turn the folder `signin-report` into a repository, and look at its state', hints: ['First go into the folder.', 'git init makes the repository, and git status shows what Git sees.', 'Type `cd ~/signin-report`, then `git init`, then `git status`.'] },
    { id: 'ignore', text: 'Write a `.gitignore` that leaves out `.env` and every file that ends in `.log`', hints: ['Do it before the first git add. What was never in, does not have to be taken out.', 'One pattern on each line: .env and *.log', "Type `printf '.env\\n*.log\\n' > .gitignore` and then `git status`. The two files are gone from the list."] },
    { id: 'first', text: 'Make the first commit', hints: ['Two steps: choose what goes in, and then record it with a message.', 'git add . takes everything that is not left out.', 'Type `git add .` and then `git commit -m "Find password spraying in a sign-in log"`.'] },
    { id: 'change', text: 'Add a line to `README.md`, look at the difference, and commit it', hints: ['echo "text" >> file adds a line at the end.', 'git diff shows what has changed since the last time. A plus marks a new line.', 'Type `echo "Run it with: python3 signin_report.py" >> README.md`, then `git diff`, then `git commit -am "Say how to run it"`.'] },
    { id: 'catch', text: 'On a new branch `intel-lookup`, add `~/drafts/lookup.py`. Read the difference before you commit, and take out what must not be in there', hints: ['git switch -c makes a branch and goes there. Then copy the file and add it.', 'git diff --staged shows what the next commit would contain. Look at line 4.', "Type `git switch -c intel-lookup`, `cp ~/drafts/lookup.py .`, `git add lookup.py`, `git diff --staged`, `sed -i 's/^KEY = .*/KEY = os.environ[\"INTEL_KEY\"]/; s/^import requests/import os\\n\\nimport requests/' lookup.py`, `git add lookup.py`, `git diff --staged`, and then `git commit -m \"Look up addresses in the intel service\"`."] },
    { id: 'push', text: 'Merge the branch into `main`, and push `main` to GitHub', hints: ['Go back to main first. Then git merge brings the other branch in.', 'GitHub must be known under a name, usually origin: git remote add origin ADDRESS. The first push needs -u.', 'Type `git switch main`, `git merge intel-lookup`, `git remote add origin https://github.com/trainee/signin-report.git`, and `git push -u origin main`.'] },
  ],
  checks: {
    who: (r) => { const f = lookup(r.world, '~/.gitconfig'); const t = 'node' in f && f.node.type === 'file' ? f.node.content : ''; return /name = \S/.test(t) && /email = \S+@\S+/.test(t); },
    start: (r) => Boolean(repo(r.world)) && r.argv[0] === 'git' && r.argv[1] === 'status',
    ignore: (r) => /^\/?\.env$/m.test(ignoreFile(r.world)) && /^\*\.log$/m.test(ignoreFile(r.world)),
    first: (r) => { const x = repo(r.world); const first = kept(x).find((c) => !c.parents.length); return Boolean(first && first.tree['signin_report.py'] && first.tree['.gitignore']) && clean(kept(x)); },
    change: (r) => { const x = repo(r.world); return kept(x).some((c) => c.parents.length === 1 && x!.commits[c.parents[0]!]!.tree['README.md']?.text !== c.tree['README.md']?.text); },
    catch: (r) => { const x = repo(r.world); const c = x?.branches['intel-lookup'] ? x.commits[x.branches['intel-lookup']] : undefined; return Boolean(c?.tree['lookup.py'] && /os\.environ|getenv/.test(c.tree['lookup.py'].text)) && clean(kept(x)); },
    push: (r) => { const x = repo(r.world); const there = x?.remotes.origin?.branches.main; return Boolean(x && there && there === x.branches.main && x.commits[there]!.tree['lookup.py'] && clean(reach(x, there).map((id) => x.commits[id]!))); },
  },
  debrief: 'The tool is public, the key and the log are not. You caught the key at the cheapest moment, by reading your own difference before the commit. Had you missed it, GitHub would have stopped this push. But not every secret looks like one, so do not rely on that. And if a key ever does get out: make a new one first, and tidy up afterwards.',
};

export default lab;
