import { sha256 } from '../../src/lib/engines/sha256.ts';
import type { PythonLab } from './types.ts';

/** The old user table of the label system. Two of the passwords are the same, and one is long enough to survive. */
const users: [string, string][] = [['gate3', 'harbour1'], ['g.lind', 'sunshine'], ['scanner2', 'label123'], ['m.novak', 'harbour1'], ['t.zielinski', 'copper-otter-seventeen-violins']];
const words = ['123456', 'password', 'qwerty', 'welcome1', 'sunshine', 'football', 'dragon', 'letmein', 'winter2026', 'harbour', 'harbour1', 'lantern', 'lanternfish', 'label', 'label123', 'forklift', 'summer2026', 'monkey', 'iloveyou', 'admin'];

const start = `import csv
import hashlib
import secrets

with open("old-users.csv") as file:
    old = {row["user"]: row["hash"] for row in csv.DictReader(file)}
with open("words.txt") as file:
    words = file.read().split()


def sha(text):
    return hashlib.sha256(text.encode()).hexdigest()

`;

const lab: PythonLab = {
  id: 'crack-our-own-list', engine: 'python', title: 'Crack our own list, then store it properly', minutes: 50, needsPledge: true,
  summary: 'The old label system kept its passwords as plain fingerprints. Show in a few lines of Python how little that protects, and then write the two functions that do it right.',
  intro: 'Priya has given written permission to test exactly this one table. `old-users.csv` holds five users with the SHA-256 of their password. `words.txt` holds twenty popular passwords. The first half of the lab is the attack, and the second half is the repair.',
  files: () => ({ 'old-users.csv': `user,hash\n${users.map(([u, p]) => `${u},${sha256(p)}`).join('\n')}\n`, 'words.txt': `${words.join('\n')}\n` }),
  goals: [
    { id: 'crack', text: 'Fill `found` with every user whose password is in the list of words', hints: ['You cannot calculate backwards. But you can calculate the fingerprint of every word, and compare.', 'Two loops: for user, value in old.items() and inside it for word in words.', 'if sha(word) == value: found[user] = word'] },
    { id: 'twins', text: 'Put the two users who have the same password into the set `twins`, without using the words', hints: ['The same password always has the same fingerprint. So look for a value that appears twice.', 'list(old.values()).count(value) says how often a value appears.', 'twins = {user for user, value in old.items() if list(old.values()).count(value) > 1}'] },
    { id: 'salt', text: '`slow_hash(password, salt, rounds)` gives a different result for every salt', hints: ['A salt is a random text that is mixed into the password before the calculation.', 'Begin with value = sha(salt + password).', 'def slow_hash(password, salt, rounds): value = sha(salt + password) … return value'] },
    { id: 'slow', text: 'And it repeats the calculation `rounds` times, so that every guess costs time', hints: ['Feed the result into the calculation again, and again.', 'A loop: for _ in range(rounds).', 'for _ in range(rounds): value = sha(value + password)'] },
    { id: 'login', text: '`store` puts salt, rounds, and hash into `table`. `login` says True only for the right password, and False for a user who does not exist', hints: ['You do not need to know the password to check it. Calculate again with the same salt and the same rounds, and compare.', 'In store: salt = secrets.token_hex(16), and then table[user] = {"salt": salt, "rounds": ROUNDS, "hash": slow_hash(password, salt, ROUNDS)}', 'In login: if user not in table: return False. Then row = table[user] and return secrets.compare_digest(slow_hash(password, row["salt"], row["rounds"]), row["hash"])'] },
  ],
  starter: `${start}
# Part 1: the attack. Permission: Priya Raman, 2 March 2027, this table only.
found = {}
twins = set()

print("found:", found)
print("same password:", twins)

# Part 2: the repair.
ROUNDS = 20_000
table = {}


def slow_hash(password, salt, rounds):
    """Mix the salt in, and repeat the calculation."""
    return sha(password)


def store(user, password):
    """Put a new user into the table, never with the password itself."""
    table[user] = {"salt": "", "rounds": 0, "hash": sha(password)}


def login(user, password):
    """True only if this is the password that was stored."""
    return True


store("gate3", "harbour1")
store("m.novak", "harbour1")
for user, row in table.items():
    print(user, row["salt"][:8], row["hash"][:16])
`,
  check: `
def _try(f):
    try:
        return bool(f())
    except Exception:
        return False
def _salted():
    a, b = slow_hash("harbour1", "aa", 3), slow_hash("harbour1", "bb", 3)
    return isinstance(a, str) and a != b and a == slow_hash("harbour1", "aa", 3) and a != slow_hash("harbour2", "aa", 3) and a != sha("harbour1")
def _slow():
    return len({slow_hash("x", "s", n) for n in (1, 2, 3, 50, 51)}) == 5
def _login():
    store("_one", "abc"); store("_two", "abc")
    one, two = table["_one"], table["_two"]
    good = login("_one", "abc") is True and login("_one", "abd") is False and login("_nobody", "abc") is False
    return good and one["salt"] != two["salt"] and len(one["salt"]) >= 8 and one["hash"] != two["hash"] and one["rounds"] >= 1000 and "abc" not in str(one.get("password", ""))
{
    "crack": _try(lambda: found == {"gate3": "harbour1", "g.lind": "sunshine", "scanner2": "label123", "m.novak": "harbour1"}),
    "twins": _try(lambda: set(twins) == {"gate3", "m.novak"}),
    "salt": _try(_salted),
    "slow": _try(lambda: _salted() and _slow()),
    "login": _try(lambda: _salted() and _login()),
}
`,
  solution: `${start}
found = {}
for user, value in old.items():
    for word in words:
        if sha(word) == value:
            found[user] = word
twins = {user for user, value in old.items() if list(old.values()).count(value) > 1}

print("found:", found)
print("same password:", twins)

ROUNDS = 20_000
table = {}


def slow_hash(password, salt, rounds):
    """Mix the salt in, and repeat the calculation."""
    value = sha(salt + password)
    for _ in range(rounds):
        value = sha(value + password)
    return value


def store(user, password):
    """Put a new user into the table, never with the password itself."""
    salt = secrets.token_hex(16)
    table[user] = {"salt": salt, "rounds": ROUNDS, "hash": slow_hash(password, salt, ROUNDS)}


def login(user, password):
    """True only if this is the password that was stored."""
    if user not in table:
        return False
    row = table[user]
    return secrets.compare_digest(slow_hash(password, row["salt"], row["rounds"]), row["hash"])


store("gate3", "harbour1")
store("m.novak", "harbour1")
for user, row in table.items():
    print(user, row["salt"][:8], row["hash"][:16])
`,
  debrief: 'Four of five passwords fell to twenty words, in less time than it takes to blink. Only the long phrase survived. In your new table, the same password looks different for each user, and every single guess costs thousands of calculations. You wrote it yourself so that you understand it. At work, take the finished function of a well-tested library instead: Argon2id first, and PBKDF2 where a rule demands it.',
};

export default lab;
