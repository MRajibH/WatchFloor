import { signinLog } from '../datasets/signins.ts';
import type { PythonLab } from './types.ts';

/** The same morning as in the lesson on log files, with the damage that real files have. */
const messy = (): string => { const l = signinLog().trimEnd().split('\n'); l.splice(40, 0, ''); l.splice(97, 0, '2027-01-20T04:0'); l.splice(151, 0, '-- rotated --'); return `${l.join('\n')}\n`; };

const lab: PythonLab = {
  id: 'signin-report', engine: 'python', title: 'Build the analyser', minutes: 90,
  summary: 'Four functions and a test, and you have a tool that reads any sign-in log and writes a report that a person can act on.',
  intro: 'The file signins.log is the morning of 20 January again, this time with a few damaged lines. Write one function after the other. The lab also tries your functions on logs that you have never seen.',
  files: () => ({ 'signins.log': messy() }),
  goals: [
    { id: 'read', text: '`read_events(path)` gives two things: a list of dictionaries with time, user, address, and result, and the number of damaged lines', hints: ['You wrote this two lessons ago: split, check for four parts, and count what you skip.', 'Begin with events = [] and skipped = 0. At the end: return events, skipped.', 'for line in file: parts = line.split(); if len(parts) != 4: skipped += 1; continue; events.append(dict(zip(["time", "user", "address", "result"], parts)))'] },
    { id: 'spray', text: '`find_spraying(events, min_users=10)` gives a dictionary: each address that failed with at least so many different users, and how many', hints: ['Collect the users for each address in a set, as you did with the computers.', 'Only events with the result FAIL count. In the end, compare len(users) with min_users.', 'tried.setdefault(event["address"], set()).add(event["user"]), and then {a: len(u) for a, u in tried.items() if len(u) >= min_users}'] },
    { id: 'breakins', text: '`find_break_ins(events, addresses)` gives a sorted list of all users who signed in successfully from one of these addresses', hints: ['This is the question that decides how urgent it is.', 'Look for result OK and an address that is in addresses. A set removes doubles.', 'return sorted({event["user"] for event in events if event["result"] == "OK" and event["address"] in addresses})'] },
    { id: 'report', text: '`make_report(path)` uses the other three, and gives a text with the address, the number of users tried, the users broken into, and the number of damaged lines', hints: ['Build a list of lines, and join them at the end.', '"\\n".join(lines) makes one text out of a list.', 'Write one line for each address, one for the break-ins, and f"Damaged lines: {skipped}".'] },
    { id: 'test', text: 'Write a test: a function whose name begins with `test_`, and that would fail if `find_spraying` were wrong', hints: ['Make up three or four events by hand, so that you know the right answer.', 'Use a small min_users, call find_spraying, and compare with assert.', 'def test_spraying(): events = [{"user": "a", "address": "x", "result": "FAIL"}, {"user": "b", "address": "x", "result": "FAIL"}, {"user": "b", "address": "y", "result": "FAIL"}]; assert find_spraying(events, min_users=2) == {"x": 2}'] },
  ],
  starter: `"""signin-report: finds password spraying in a sign-in log."""


def read_events(path):
    """Read the log. Give the events, and how many lines were damaged."""
    events = []
    skipped = 0
    return events, skipped


def find_spraying(events, min_users=10):
    """Find addresses that failed with many different users."""
    return {}


def find_break_ins(events, addresses):
    """Find users who signed in successfully from one of these addresses."""
    return []


def make_report(path):
    """Put everything into a text that a person can act on."""
    events, skipped = read_events(path)
    lines = [f"Sign-in report for {path}"]
    return "\\n".join(lines)


# Write your test here. It must be called test_ and something.


if __name__ == "__main__":
    print(make_report("signins.log"))
`,
  check: `
def _try(f):
    try:
        return bool(f())
    except Exception:
        return False
def _write(name, rows):
    with open(name, "w") as f:
        f.write("\\n".join(rows) + "\\n")
_write("hidden.log", [f"t user{i} 203.0.113.9 FAIL" for i in range(12)] + ["t user3 203.0.113.9 OK", "t user1 203.0.113.9 OK", "", "half a line"] + ["t noor 10.20.1.1 FAIL"] * 30 + ["t noor 10.20.1.1 OK"])
_write("quiet.log", ["t noor 10.20.1.1 OK"])
_ev = lambda u, a, r: {"time": "t", "user": u, "address": a, "result": r}
_some = [_ev("a", "x", "FAIL"), _ev("b", "x", "FAIL"), _ev("b", "x", "FAIL"), _ev("c", "x", "OK"), _ev("a", "y", "FAIL"), _ev("a", "y", "OK")]
_tests = [v for k, v in list(globals().items()) if k.startswith("test_") and callable(v)]
def _tested():
    global find_spraying
    if not _tests:
        return False
    for t in _tests:
        t()
    right = find_spraying
    caught = 0
    for wrong in (lambda events, min_users=10: {}, lambda events, min_users=10: {e["address"]: 99 for e in events}):
        find_spraying = wrong
        try:
            for t in _tests:
                t()
        except Exception:
            caught += 1
        finally:
            find_spraying = right
    return caught == 2
def _read():
    events, skipped = read_events("hidden.log")
    return len(events) == 45 and skipped == 2 and events[0]["user"] == "user0" and events[0]["result"] == "FAIL" and read_events("signins.log")[1] == 3
def _report():
    text, quiet = make_report("hidden.log"), make_report("quiet.log")
    mine = make_report("signins.log")
    return all(x in text for x in ("203.0.113.9", "12", "user1", "user3", "2")) and "10.20.1.1" not in text and all(x in mine for x in ("192.0.2.150", "37", "l.moreau", "3")) and isinstance(quiet, str)
{
    "read": _try(_read),
    "spray": _try(lambda: find_spraying(_some, min_users=2) == {"x": 2} and find_spraying(_some) == {} and find_spraying(read_events("hidden.log")[0]) == {"203.0.113.9": 12}),
    "breakins": _try(lambda: list(find_break_ins(_some, ["x"])) == ["c"] and list(find_break_ins(read_events("hidden.log")[0], {"203.0.113.9": 12})) == ["user1", "user3"] and list(find_break_ins(_some, [])) == []),
    "report": _try(_report),
    "test": _try(_tested),
}
`,
  solution: `"""signin-report: finds password spraying in a sign-in log."""

FIELDS = ["time", "user", "address", "result"]


def read_events(path):
    """Read the log. Give the events, and how many lines were damaged."""
    events = []
    skipped = 0
    with open(path) as file:
        for line in file:
            parts = line.split()
            if len(parts) != len(FIELDS):
                skipped += 1
                continue
            events.append(dict(zip(FIELDS, parts)))
    return events, skipped


def find_spraying(events, min_users=10):
    """Find addresses that failed with many different users."""
    tried = {}
    for event in events:
        if event["result"] == "FAIL":
            tried.setdefault(event["address"], set()).add(event["user"])
    return {address: len(users) for address, users in tried.items() if len(users) >= min_users}


def find_break_ins(events, addresses):
    """Find users who signed in successfully from one of these addresses."""
    return sorted({event["user"] for event in events if event["result"] == "OK" and event["address"] in addresses})


def make_report(path):
    """Put everything into a text that a person can act on."""
    events, skipped = read_events(path)
    spraying = find_spraying(events)
    lines = [f"Sign-in report for {path}", f"Events read: {len(events)}. Damaged lines: {skipped}."]
    for address, users in spraying.items():
        lines.append(f"WARNING: {address} tried {users} different users.")
    broken_into = find_break_ins(events, spraying)
    if broken_into:
        lines.append("It got into: " + ", ".join(broken_into) + ". End their sessions first, then reset the passwords.")
    if not spraying:
        lines.append("No password spraying found.")
    return "\\n".join(lines)


def test_spraying():
    events = [
        {"user": "a", "address": "x", "result": "FAIL"},
        {"user": "b", "address": "x", "result": "FAIL"},
        {"user": "b", "address": "y", "result": "FAIL"},
    ]
    assert find_spraying(events, min_users=2) == {"x": 2}


if __name__ == "__main__":
    print(make_report("signins.log"))
`,
  debrief: 'This is a real tool: it reads a file, survives damage, finds an attack, says what to do, and has a test that proves it. A hundred lines like these are worth more in an interview than ten certificates of attendance. In the next lesson it goes to GitHub, and before that, you will learn what must never go with it.',
};

export default lab;
