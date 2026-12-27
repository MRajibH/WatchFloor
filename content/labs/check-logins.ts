import { webWorld } from '../datasets/web-server.ts';
import type { ScriptLab } from './types.ts';

const line = (user: string, ip: string, i: number) => `Jan 20 10:00:${String(i % 60).padStart(2, '0')} other sshd[${900 + i}]: Failed password for ${user} from ${ip} port ${40000 + i} ssh2`;
const small = `${line('root', '192.0.2.5', 1)}\nJan 20 10:01:00 other sshd[950]: Accepted publickey for amara from 10.20.10.14 port 50000 ssh2\n${line('invalid user pi', '192.0.2.6', 2)}\n${line('root', '192.0.2.5', 3)}\n`;
const busy = `${Array.from({ length: 24 }, (_, i) => line(i % 2 ? 'root' : 'invalid user admin', '203.0.113.200', i)).join('\n')}\n${Array.from({ length: 6 }, (_, i) => line('root', '192.0.2.8', i)).join('\n')}\n`;

const lab: ScriptLab = {
  id: 'check-logins', engine: 'script', title: 'Write the check you wish had existed', minutes: 60,
  summary: 'Had somebody looked at the sign-in log at 02:20, the night would have ended there. Write a small script that looks for you.',
  intro: 'Complete the script step by step, and run it after every step. Each run starts on a fresh copy of the server, so nothing can break. The word TODO marks what is missing.',
  file: 'check-logins.sh',
  world: () => webWorld(),
  goals: [
    { id: 'count', text: 'Print `Failed sign-ins: ` followed by the number of failures in the log', hints: ['grep -c counts lines that contain a word.', 'Store the result in a variable with total=$( … ).', 'Write `total=$(grep -c "Failed password" "$log")` and then `echo "Failed sign-ins: $total"`.'] },
    { id: 'argument', text: 'Let the user choose another log file: `./check-logins.sh other.log`', hints: ['The first word after the script name is in $1.', '${1:-something} means: use $1, or something if there is none.', 'Write `log="${1:-/var/log/auth.log}"` near the top.'] },
    { id: 'missing', text: 'If the file cannot be read, say so and stop with exit code 1', hints: ['[ -r "$log" ] tests whether a file can be read. An exclamation mark turns it round.', 'Put the message and exit 1 between then and fi.', 'Write `if [ ! -r "$log" ]; then`, then `echo "Cannot read $log" >&2`, then `exit 1`, and `fi`.'] },
    { id: 'warn', text: 'For every address with 20 failures or more, print `WARNING: ` and the address', hints: ['First build the pipe that counts failures for each address. You did this in the last lab.', 'while read -r count address; do … done takes the result line by line.', 'Inside the loop: `if [ "$count" -ge 20 ]; then echo "WARNING: $address failed $count times"; fi`'] },
  ],
  starter: `#!/bin/bash
# Reports failed SSH sign-ins.
# Use: ./check-logins.sh [LOGFILE]

# TODO 2: use the first argument, or this file if there is none
log="/var/log/auth.log"

# TODO 3: stop with a clear message if the file cannot be read


# TODO 1: count the lines with "Failed password"
total=0
echo "Checked: $log"

# TODO 4: warn about every address with 20 failures or more
`,
  solution: `#!/bin/bash
# Reports failed SSH sign-ins.
# Use: ./check-logins.sh [LOGFILE]

log="\${1:-/var/log/auth.log}"
limit=20

if [ ! -r "$log" ]; then
  echo "Cannot read $log" >&2
  exit 1
fi

total=$(grep -c "Failed password" "$log")
echo "Checked: $log"
echo "Failed sign-ins: $total"

grep "Failed password" "$log" | grep -oE '[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+' | sort | uniq -c | sort -rn |
while read -r count address; do
  if [ "$count" -ge "$limit" ]; then
    echo "WARNING: $address failed $count times"
  fi
done
`,
  tries: ['', '/var/log/nginx/access.log', 'missing.log'],
  checks: {
    count: (run) => /Failed sign-ins: 227\b/.test(run().out) && /Failed sign-ins: 3\b/.test(run('', { '/var/log/auth.log': small }).out),
    argument: (run) => /Failed sign-ins: 3\b/.test(run('/tmp/small.log', { '/tmp/small.log': small }).out) && /Failed sign-ins: 227\b/.test(run().out),
    missing: (run) => { const r = run('no-such-file.log'); return r.code === 1 && r.out.trim().length > 0 && !/Failed sign-ins/.test(r.out) && !/command not found|syntax error/.test(r.out); },
    warn: (run) => { const [a, b] = [run().out, run('/tmp/b.log', { '/tmp/b.log': busy }).out]; const of = (t: string) => (t.match(/^WARNING:.*$/gm) ?? []); return of(a).length === 1 && of(a)[0]!.includes('198.51.100.77') && of(b).length === 1 && of(b)[0]!.includes('203.0.113.200'); },
  },
  debrief: 'You wrote a tool: it takes an argument, checks its input, fails politely, and warns only when it matters. Run by a scheduled job every ten minutes, it would have raised a warning at 02:20, and the attacker got in at 02:38. Put it in your portfolio, together with one paragraph about that night.',
};

export default lab;
