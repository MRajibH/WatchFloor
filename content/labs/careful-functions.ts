import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'careful-functions', engine: 'python', title: 'Four functions that do not fall over', minutes: 50,
  summary: 'Your last program stopped at the first damaged line. Write four small functions that stay calm, whatever they are given.',
  intro: 'Each function has a short text that says what it must do. Below them are tests: lines with assert, which stop the program if something is not true. Work from top to bottom, and remove the # in front of a test when its function is ready. The lab also tries values that you do not see.',
  files: () => ({}),
  goals: [
    { id: 'minutes', text: '`minutes_between("10:42", "10:58")` gives 16', hints: ['Cut each time at the colon, and make numbers of both parts.', 'hours, minutes = start.split(":") gives two texts. int() turns them into numbers.', 'h1, m1 = start.split(":") and h2, m2 = end.split(":"), then return (int(h2) * 60 + int(m2)) - (int(h1) * 60 + int(m1))'] },
    { id: 'ours', text: '`is_ours(address)` says whether an address belongs to 10.20.0.0/16. For text that is no address, it gives False and does not stop', hints: ['The module ipaddress can compare an address with a network.', 'ipaddress.ip_address("nonsense") raises a ValueError. Catch it with try and except.', 'try: return ipaddress.ip_address(address) in OUR_NETWORK … except ValueError: return False'] },
    { id: 'parse', text: '`parse(line)` gives a dictionary with time, user, address, and result, or None if the line does not have exactly four parts', hints: ['First split the line, and look at how many parts there are.', 'len(parts) != 4 means that the line is damaged. Leave the function early with return None.', 'After the check: return {"time": parts[0], "user": parts[1], "address": parts[2], "result": parts[3]}'] },
    { id: 'count', text: '`count_failures(lines)` gives two things: a dictionary with the failures for each address, and the number of damaged lines', hints: ['Use your own function parse for every line.', 'If parse gives None, add 1 to skipped, and go on with continue.', 'At the end: return failures, skipped'] },
  ],
  starter: `import ipaddress

OUR_NETWORK = ipaddress.ip_network("10.20.0.0/16")


def minutes_between(start, end):
    """Give the minutes between two times such as "10:42" and "10:58"."""
    return 0


def is_ours(address):
    """Say whether an address belongs to our own network."""
    return False


def parse(line):
    """Turn one line of the log into a dictionary, or give None if it is damaged."""
    return {}


def count_failures(lines):
    """Count the failures for each address, and how many lines were damaged."""
    failures = {}
    skipped = 0
    return failures


# Tests. Remove the # when a function is ready.
# assert minutes_between("10:42", "10:58") == 16
# assert is_ours("10.20.10.14") and not is_ours("192.0.2.150") and not is_ours("printer")
# assert parse("03:45 j.tanaka 192.0.2.150 FAIL")["user"] == "j.tanaka"
# assert parse("nothing useful") is None
# assert count_failures(["a b 192.0.2.1 FAIL", "", "a b 192.0.2.1 OK"]) == ({"192.0.2.1": 1}, 1)
print("The program ran to the end.")
`,
  check: `
def _try(f):
    try:
        return bool(f())
    except Exception:
        return False
_lines = ["t u 192.0.2.1 FAIL", "broken", "t u 192.0.2.1 FAIL", "", "t u 192.0.2.9 OK", "t u 10.20.1.1 FAIL", "a b c d e"]
{
    "minutes": _try(lambda: minutes_between("10:42", "10:58") == 16 and minutes_between("09:50", "11:05") == 75 and minutes_between("08:00", "08:00") == 0),
    "ours": _try(lambda: is_ours("10.20.10.14") is True and is_ours("10.21.0.1") is False and is_ours("192.0.2.150") is False and is_ours("printer") is False and is_ours("") is False),
    "parse": _try(lambda: parse("03:45 j.tanaka 192.0.2.150 FAIL\\n") == {"time": "03:45", "user": "j.tanaka", "address": "192.0.2.150", "result": "FAIL"} and parse("one two") is None and parse("") is None and parse("a b c d e") is None),
    "count": _try(lambda: tuple(count_failures(_lines)) == ({"192.0.2.1": 2, "10.20.1.1": 1}, 3) and tuple(count_failures([])) == ({}, 0)),
}
`,
  solution: `import ipaddress

OUR_NETWORK = ipaddress.ip_network("10.20.0.0/16")


def minutes_between(start, end):
    """Give the minutes between two times such as "10:42" and "10:58"."""
    h1, m1 = start.split(":")
    h2, m2 = end.split(":")
    return (int(h2) * 60 + int(m2)) - (int(h1) * 60 + int(m1))


def is_ours(address):
    """Say whether an address belongs to our own network."""
    try:
        return ipaddress.ip_address(address) in OUR_NETWORK
    except ValueError:
        return False


def parse(line):
    """Turn one line of the log into a dictionary, or give None if it is damaged."""
    parts = line.split()
    if len(parts) != 4:
        return None
    return {"time": parts[0], "user": parts[1], "address": parts[2], "result": parts[3]}


def count_failures(lines):
    """Count the failures for each address, and how many lines were damaged."""
    failures = {}
    skipped = 0
    for line in lines:
        event = parse(line)
        if event is None:
            skipped = skipped + 1
            continue
        if event["result"] == "FAIL":
            failures[event["address"]] = failures.get(event["address"], 0) + 1
    return failures, skipped


assert minutes_between("10:42", "10:58") == 16
assert is_ours("10.20.10.14") and not is_ours("192.0.2.150") and not is_ours("printer")
assert parse("03:45 j.tanaka 192.0.2.150 FAIL")["user"] == "j.tanaka"
assert parse("nothing useful") is None
assert count_failures(["a b 192.0.2.1 FAIL", "", "a b 192.0.2.1 OK"]) == ({"192.0.2.1": 1}, 1)
print("The program ran to the end.")
`,
  debrief: 'You now own four tools with names. You can read count_failures aloud and understand it, because the details live elsewhere. And each of them says what it does with bad input: it skips the line and counts it, or it says no. A program that ignores bad lines in silence would be worse than one that stops.',
};

export default lab;
