import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'which-alarm', engine: 'python', title: 'Sort the alarms', minutes: 40,
  summary: 'Seven accounts with failed sign-ins. Write the rule once, and let the program decide for each of them, in the same way every time.',
  intro: 'The list holds pairs: an account, and how often its sign-in failed today. The loop is already there. Fill in the steps one by one.',
  files: () => ({}),
  goals: [
    { id: 'total', text: 'Add up all failed attempts in `total`', hints: ['This happens once for every account, so it belongs inside the loop.', 'Each time round, add count to total.', 'Inside the loop: total = total + count'] },
    { id: 'levels', text: 'Put each account into `high` (20 or more), `medium` (5 to 19), or `low`', hints: ['Use if, elif, and else. Python takes the first one that fits, so begin with the biggest number.', 'high.append(user) adds a name to the end of the list.', 'if count >= 20: high.append(user) … elif count >= 5: medium.append(user) … else: low.append(user)'] },
    { id: 'worst', text: 'Find the account with the most attempts, and store its name in `worst`', hints: ['Remember the biggest number so far, and compare every new one with it.', 'If count is bigger than most, then both most and worst must change.', 'Inside the loop: if count > most: then most = count and worst = user'] },
    { id: 'wait', text: 'After each wrong password, the waiting time doubles: 1 second, 2, 4, and so on. Count in `tries` how many it takes until the wait is longer than an hour', hints: ['You do not know how often to repeat, so this needs while, and not for.', 'While wait is not yet above 3600: double it, and add 1 to tries.', 'while wait <= 3600: then wait = wait * 2 and tries = tries + 1'] },
  ],
  starter: `attempts = [
    ("a.okafor", 1),
    ("f.karim", 9),
    ("l.moreau", 0),
    ("admin", 212),
    ("d.reyes", 2),
    ("root", 48),
    ("n.haddad", 6),
]

total = 0
high = []
medium = []
low = []
most = 0
worst = None

for user, count in attempts:
    print(user, count)
    # Step 1: add count to total

    # Step 2: append user to high, medium, or low

    # Step 3: is this the biggest count so far?


# Step 4: double the wait until it is longer than an hour (3600 seconds)
wait = 1
tries = 0


print("Total:", total)
print("High:", high, "Medium:", medium, "Low:", low)
print("Most attempts:", worst)
print("Tries until the wait is over an hour:", tries)
`,
  check: `
import contextlib, io, re
_s = {"__name__": "check"}
_new = 'attempts = [("a", 20), ("b", 19), ("c", 5), ("d", 4), ("e", 75), ("f", 3)]'
with contextlib.redirect_stdout(io.StringIO()):
    try:
        exec(re.sub(r"attempts = \\[.*?\\n\\]", lambda m: _new, _code, count=1, flags=re.S), _s)
    except Exception:
        pass
{
    "total": globals().get("total") == 278 and _s.get("total") == 126,
    "levels": (high, medium, low) == (["admin", "root"], ["f.karim", "n.haddad"], ["a.okafor", "l.moreau", "d.reyes"]) and (_s.get("high"), _s.get("medium"), _s.get("low")) == (["a", "e"], ["b", "c"], ["d", "f"]),
    "worst": globals().get("worst") == "admin" and _s.get("worst") == "e",
    "wait": globals().get("tries") == 12,
}
`,
  solution: `attempts = [
    ("a.okafor", 1),
    ("f.karim", 9),
    ("l.moreau", 0),
    ("admin", 212),
    ("d.reyes", 2),
    ("root", 48),
    ("n.haddad", 6),
]

total = 0
high = []
medium = []
low = []
most = 0
worst = None

for user, count in attempts:
    total = total + count
    if count >= 20:
        high.append(user)
    elif count >= 5:
        medium.append(user)
    else:
        low.append(user)
    if count > most:
        most = count
        worst = user

wait = 1
tries = 0
while wait <= 3600:
    wait = wait * 2
    tries = tries + 1

print("Total:", total)
print("High:", high, "Medium:", medium, "Low:", low)
print("Most attempts:", worst)
print("Tries until the wait is over an hour:", tries)
`,
  debrief: 'Seven accounts or seven million, the rule stays the same, and it is never tired or in a bad mood. Your last step is a small discovery too: a waiting time that doubles stops a guesser after twelve attempts, while a person who mistypes twice hardly notices it. This idea is built into many sign-in pages.',
};

export default lab;
