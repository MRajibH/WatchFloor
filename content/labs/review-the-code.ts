import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'review-the-code', engine: 'python', title: 'Review what the machine wrote', minutes: 60,
  summary: 'An AI wrote this analyser in eleven seconds. It runs, it prints a clear answer, and it is wrong in five places. Find them.',
  intro: 'Run it first, and look at the output. Does it look right to you? Then read the code line by line and repair it. Keep the names of the functions, because the lab calls them with data that you do not see.',
  files: () => ({
    'today.log': ['08:01 a.okafor 10.20.10.14 OK', '08:02 f.karim 10.20.10.27 DENIED', '08:02 f.karim 10.20.10.27 OK', '08:04 n.haddad 10.20.10.19 OK', '08:05 root 192.0.2.150 FAIL', '08:05 admin 192.0.2.150 FAIL', '08:06 h.osei 10.20.10.36 OK', '08:06 service restarted', '08:07 admin 192.0.2.150 FAIL', '08:07 admin 192.0.2.150 FAIL', '08:09 zeynep 203.0.113.9 FAIL', ''].join('\n'),
  }),
  goals: [
    { id: 'condition', text: 'Only lines with FAIL or DENIED may be counted as failures', hints: ['Read the condition aloud, and ask what Python does with the part after “or”.', 'A text that is not empty counts as true. So the condition is always true.', 'if result == "FAIL" or result == "DENIED": or shorter: if result in ("FAIL", "DENIED"):'] },
    { id: 'silence', text: 'A damaged line may not stop the reading, and may not make the function silent about it', hints: ['What happens with everything after the first damaged line?', 'try stands around the whole loop, so one mistake ends the loop. And except with pass says nothing.', 'Check each line by itself: parts = line.split(); if len(parts) != 4: print("Skipped:", repr(line)); continue'] },
    { id: 'memory', text: 'Calling `count_failures` twice must give the same result twice', hints: ['Call it two times and compare the numbers.', 'A dictionary in the line with def is made only once, and every call uses the same one.', 'def count_failures(path): and then, inside the function: failures = {}'] },
    { id: 'worst', text: '`worst(failures)` must give the address with the most failures', hints: ['Try worst({"9.9.9.9": 1, "1.1.1.1": 50}).', 'max() compares the labels here, and not the numbers behind them.', 'return max(failures, key=failures.get)'] },
    { id: 'injection', text: 'A username with a line break in it must not be able to write a second line into the alert', hints: ['The username comes from the attacker. What if it contains a line break, followed by something that looks like an alert?', 'repr(user) shows a line break as \\n. You can also remove everything that is not printable.', 'user = "".join(c for c in user if c.isprintable()), before the f-string'] },
  ],
  starter: `def count_failures(path, failures={}):
    """Count failed sign-ins per address."""
    try:
        with open(path) as file:
            for line in file:
                time, user, address, result = line.split()
                if result == "FAIL" or "DENIED":
                    failures[address] = failures.get(address, 0) + 1
    except:
        pass
    return failures


def worst(failures):
    """Return the address with the most failures."""
    return max(failures)


def alert(user, address):
    """Write one line for the alert log."""
    return f"ALERT failed sign-in user={user} address={address}"


result = count_failures("today.log")
print("Failures:", result)
print("Worst address:", worst(result))
print(alert("admin", worst(result)))
`,
  check: `
import contextlib, io
def _try(f):
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            return bool(f())
    except Exception:
        return False
def _write(name, rows):
    with open(name, "w") as f:
        f.write("\\n".join(rows) + "\\n")
_write("h1.log", ["t a 1.1.1.1 OK", "t b 2.2.2.2 FAIL", "t c 3.3.3.3 DENIED", "t c 3.3.3.3 DENIED", "t d 4.4.4.4 LOCKED"])
_write("h2.log", ["t b 2.2.2.2 FAIL", "broken line", "t b 5.5.5.5 FAIL", "", "t b 5.5.5.5 FAIL"])
def _loud():
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        got = count_failures("h2.log")
    got = got[0] if isinstance(got, tuple) else got
    return got.get("5.5.5.5") == 2 and out.getvalue().strip() != ""
def _first(path):
    got = count_failures(path)
    return dict(got[0] if isinstance(got, tuple) else got)
def _clean():
    bad = alert("x\\nALERT failed sign-in user=ceo", "1.1.1.1")
    return len(bad.splitlines()) == 1 and "1.1.1.1" in bad and "amara" in alert("amara", "1.1.1.1")
{
    "condition": _try(lambda: set(_first("h1.log")) == {"2.2.2.2", "3.3.3.3"}) or _try(lambda: {k for k in _first("h1.log") if k[0] in "1234"} == {"2.2.2.2", "3.3.3.3"}),
    "silence": _try(_loud),
    "memory": _try(lambda: _first("h1.log") == _first("h1.log")),
    "worst": _try(lambda: worst({"9.9.9.9": 1, "1.1.1.1": 50}) == "1.1.1.1" and worst({"1.1.1.1": 1, "5.5.5.5": 7, "9.9.9.9": 2}) == "5.5.5.5"),
    "injection": _try(_clean),
}
`,
  solution: `def count_failures(path):
    """Count failed sign-ins per address."""
    failures = {}
    with open(path) as file:
        for line in file:
            parts = line.split()
            if len(parts) != 4:
                print("Skipped:", repr(line))
                continue
            time, user, address, result = parts
            if result in ("FAIL", "DENIED"):
                failures[address] = failures.get(address, 0) + 1
    return failures


def worst(failures):
    """Return the address with the most failures."""
    return max(failures, key=failures.get)


def alert(user, address):
    """Write one line for the alert log."""
    user = "".join(c for c in user if c.isprintable())
    return f"ALERT failed sign-in user={user} address={address}"


result = count_failures("today.log")
print("Failures:", result)
print("Worst address:", worst(result))
print(alert("admin", worst(result)))
`,
  debrief: 'At the start, the program named the right address, and that was pure luck. It had stopped reading in the middle, counted successes as failures, and compared addresses by the alphabet. Tomorrow it would have accused an innocent computer, with the same confidence. No error message, no doubt. That is what you check for: not whether it runs, but whether it is true.',
};

export default lab;
