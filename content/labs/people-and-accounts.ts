import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'people-and-accounts', engine: 'python', title: 'People and accounts', minutes: 40,
  summary: 'One list from human resources, one from the directory. What is in one and not in the other is exactly what you are looking for.',
  intro: 'Noor has sent the list of everybody who works here. Tomasz has sent the open accounts. It is Wednesday 3 February, and two colleagues left at the end of January.',
  files: () => ({}),
  goals: [
    { id: 'leftover', text: 'Store all accounts without a person in the set `leftover`', hints: ['Turn both lists into sets with set( ).', 'With sets, a - b means: what is in a, and not in b.', 'leftover = set(accounts) - set(staff)'] },
    { id: 'missing', text: 'Store all people without an account in the set `missing`', hints: ['It is the same subtraction, the other way round.', 'You want what is in staff, and not in accounts.', 'missing = set(staff) - set(accounts)'] },
    { id: 'teams', text: 'Count in the dictionary `per_team` how many people each team has', hints: ['team_of is a dictionary: a name leads to a team. Its values( ) are the teams.', 'Go through the teams, and add 1 to the counter of each. get(team, 0) helps the first time.', 'for team in team_of.values(): per_team[team] = per_team.get(team, 0) + 1'] },
    { id: 'shared', text: 'Find the computers that more than one person used today, and store them in the set `shared`', hints: ['Collect the users of each computer in a set, in a dictionary with the computer as the label.', 'users_of.setdefault(device, set()).add(user) makes the set the first time, and adds to it.', 'After the loop: shared = {device for device, users in users_of.items() if len(users) > 1}'] },
  ],
  starter: `staff = ["a.okafor", "d.reyes", "f.karim", "i.solberg", "l.moreau", "n.haddad", "m.keller", "p.raman", "t.zielinski"]
accounts = ["a.okafor", "b.cruz", "d.reyes", "f.karim", "i.solberg", "l.moreau", "n.haddad", "p.raman", "t.zielinski", "v.rossi"]

team_of = {
    "a.okafor": "Finance", "d.reyes": "Warehouse", "f.karim": "IT", "i.solberg": "Operations", "l.moreau": "Operations",
    "n.haddad": "HR", "m.keller": "Warehouse", "p.raman": "Security", "t.zielinski": "IT",
}

# Who signed in where today: (computer, user)
logins = [
    ("LF-WS-014", "a.okafor"), ("LF-WH-003", "d.reyes"), ("LF-WS-027", "f.karim"), ("LF-WH-003", "v.rossi"),
    ("LF-WS-014", "a.okafor"), ("LF-WS-018", "l.moreau"), ("LF-WH-003", "d.reyes"), ("LF-WS-018", "l.moreau"),
]

# Step 1: accounts without a person
leftover = set()

# Step 2: people without an account
missing = set()

# Step 3: how many people are in each team?
per_team = {}

# Step 4: which computers did more than one person use?
users_of = {}
shared = set()

print("Accounts without a person:", leftover)
print("People without an account:", missing)
print("Teams:", per_team)
print("Shared computers:", shared)
`,
  check: `
import contextlib, io
_s = {"__name__": "check"}
with contextlib.redirect_stdout(io.StringIO()):
    try:
        exec(_code.replace('"b.cruz", ', '"x.new", ').replace('"m.keller", "p.raman", "t.zielinski"]', '"p.raman", "t.zielinski", "z.late"]').replace('"n.haddad": "HR"', '"n.haddad": "Finance"').replace('("LF-WS-018", "l.moreau"),\\n]', '("LF-WS-018", "x.new"),\\n]'), _s)
    except Exception:
        pass
{
    "leftover": set(leftover) == {"b.cruz", "v.rossi"} and set(_s.get("leftover", ())) == {"x.new", "v.rossi"},
    "missing": set(missing) == {"m.keller"} and set(_s.get("missing", ())) == {"z.late"},
    "teams": dict(per_team) == {"Finance": 1, "Warehouse": 2, "IT": 2, "Security": 1, "Operations": 2, "HR": 1} and dict(_s.get("per_team", {})).get("Finance") == 2,
    "shared": set(shared) == {"LF-WH-003"} and set(_s.get("shared", ())) == {"LF-WH-003", "LF-WS-018"},
}
`,
  solution: `staff = ["a.okafor", "d.reyes", "f.karim", "i.solberg", "l.moreau", "n.haddad", "m.keller", "p.raman", "t.zielinski"]
accounts = ["a.okafor", "b.cruz", "d.reyes", "f.karim", "i.solberg", "l.moreau", "n.haddad", "p.raman", "t.zielinski", "v.rossi"]

team_of = {
    "a.okafor": "Finance", "d.reyes": "Warehouse", "f.karim": "IT", "i.solberg": "Operations", "l.moreau": "Operations",
    "n.haddad": "HR", "m.keller": "Warehouse", "p.raman": "Security", "t.zielinski": "IT",
}

logins = [
    ("LF-WS-014", "a.okafor"), ("LF-WH-003", "d.reyes"), ("LF-WS-027", "f.karim"), ("LF-WH-003", "v.rossi"),
    ("LF-WS-014", "a.okafor"), ("LF-WS-018", "l.moreau"), ("LF-WH-003", "d.reyes"), ("LF-WS-018", "l.moreau"),
]

leftover = set(accounts) - set(staff)
missing = set(staff) - set(accounts)

per_team = {}
for team in team_of.values():
    per_team[team] = per_team.get(team, 0) + 1

users_of = {}
for device, user in logins:
    users_of.setdefault(device, set()).add(user)
shared = {device for device, users in users_of.items() if len(users) > 1}

print("Accounts without a person:", leftover)
print("People without an account:", missing)
print("Teams:", per_team)
print("Shared computers:", shared)
`,
  debrief: 'Two lines of Python did what takes an hour with a ruler and two printed lists, and they will do it again next month. You also have a real finding: Vito Rossi left the company on Sunday, and somebody signed in as v.rossi on the warehouse computer today. Comparing two lists that should agree is one of the most useful things you can do in security.',
};

export default lab;
