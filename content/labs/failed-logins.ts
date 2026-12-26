import { signinLog } from '../datasets/signins.ts';
import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'failed-logins', engine: 'python', title: 'Who is guessing passwords?', minutes: 40,
  summary: 'You have one text file with every sign-in of the morning. Write a small program that finds the attacker.',
  intro: 'Each line has four parts: time, user, address, and result. The first part of the program is done. Complete it step by step, and run it after every step.',
  files: () => ({ 'signins.log': signinLog() }),
  goals: [
    { id: 'total', text: 'Count all lines in the variable `total`', hints: ['You need to add 1 for every line.', 'Inside the loop, write a line that changes total.', 'Inside the loop: total = total + 1'] },
    { id: 'failures', text: 'Count the failures for each address in the dictionary `failures`', hints: ['A dictionary can hold one counter for each address.', 'If result is "FAIL", add 1 to the counter for this address. Use .get(address, 0) for the first time.', 'if result == "FAIL": failures[address] = failures.get(address, 0) + 1'] },
    { id: 'attacker', text: 'Put the address with the most failures into `attacker`', hints: ['Do this after the loop, so without indenting.', 'max() can find the key with the highest value.', 'attacker = max(failures, key=failures.get)'] },
    { id: 'broken', text: 'Put the users who signed in successfully from that address into the set `broken_into`', hints: ['Go through the file a second time, because you know the attacker only now.', 'Look for lines where the address is the attacker and the result is "OK".', 'if address == attacker and result == "OK": broken_into.add(user)'] },
  ],
  starter: `total = 0
failures = {}
attacker = None
broken_into = set()

with open("signins.log") as log:
    for line in log:
        time, user, address, result = line.split()
        # Step 1: count this line in total

        # Step 2: if the result is "FAIL", add 1 for this address


# Step 3: which address has the most failures?


# Step 4: read the file again and find successful sign-ins from that address


print("Lines:", total)
print("Failures by address:", failures)
print("Most failures:", attacker)
print("Broken into:", broken_into)
`,
  check: `
_t = _a = 0
_f = {}
_rows = [l.split() for l in open("signins.log")]
for _r in _rows:
    if _r[3] == "FAIL":
        _f[_r[2]] = _f.get(_r[2], 0) + 1
_top = max(_f, key=_f.get)
_hit = {r[1] for r in _rows if r[2] == _top and r[3] == "OK"}
{
    "total": globals().get("total") == len(_rows),
    "failures": dict(globals().get("failures") or {}) == _f,
    "attacker": globals().get("attacker") == _top,
    "broken": set(globals().get("broken_into") or []) == _hit,
}
`,
  solution: `total = 0
failures = {}
broken_into = set()

with open("signins.log") as log:
    for line in log:
        time, user, address, result = line.split()
        total = total + 1
        if result == "FAIL":
            failures[address] = failures.get(address, 0) + 1

attacker = max(failures, key=failures.get)

with open("signins.log") as log:
    for line in log:
        time, user, address, result = line.split()
        if address == attacker and result == "OK":
            broken_into.add(user)

print("Lines:", total)
print("Failures by address:", failures)
print("Most failures:", attacker)
print("Broken into:", broken_into)
`,
  debrief: 'In about fifteen lines you found a password spraying attack and its victim. Notice Farhan’s computer in second place: nine failures and completely harmless. Your program finds the numbers. You still make the decision.',
};

export default lab;
