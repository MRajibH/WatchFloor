import { caseNotes } from '../datasets/case-notes.ts';
import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'pull-out-the-indicators', engine: 'python', title: 'Pull the traces out of the notes', minutes: 50,
  summary: 'Two weeks of handwritten case notes. Your patterns will find every address, every file, and every website in them, and make them safe to send.',
  intro: 'The notes are in the file case-notes.txt. Open it with the button and read it first. Then fill in the four functions. Each gets a text and gives back a list, without doubles, in the order in which things appear.',
  files: () => ({ 'case-notes.txt': caseNotes }),
  goals: [
    { id: 'addresses', text: '`find_addresses(text)` finds IPv4 addresses, and only real ones: no part may be above 255', hints: ['An address is four groups of one to three digits with dots between them. A dot needs a backslash.', 'The pattern r"\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b" finds the shape. It also finds 999.1.1.1, so check each hit afterwards.', 'Keep a hit only if all(int(part) <= 255 for part in hit.split("."))'] },
    { id: 'hashes', text: '`find_hashes(text)` finds SHA-256 fingerprints, and gives them in small letters', hints: ['A SHA-256 fingerprint has exactly 64 signs, each of them 0 to 9 or a to f.', 'The notes use capital and small letters. Allow both, and use .lower() on each hit.', 're.findall(r"\\b[0-9a-fA-F]{64}\\b", text)'] },
    { id: 'sites', text: '`find_sites(text)` finds the names of the websites in all links, such as `talent-portfolio.example`', hints: ['A link begins with http:// or https://. The name goes on until the next / or blank.', 'Round brackets keep only a part of the hit. [^/\\s]+ means: as many signs as possible that are no slash and no blank.', 're.findall(r"https?://([^/\\s]+)", text)'] },
    { id: 'defang', text: '`defang(text)` makes a link or an address harmless: `http` becomes `hxxp`, and every dot becomes `[.]`', hints: ['Nobody should be able to click on it by accident. Two replacements are enough.', 'Text has the method replace(old, new). You can put one behind the other.', 'return text.replace("http", "hxxp").replace(".", "[.]")'] },
  ],
  starter: `import re


def unique(items):
    """Remove doubles and keep the order."""
    return list(dict.fromkeys(items))


def find_addresses(text):
    hits = re.findall(r"\\d+", text)  # not yet: this finds every number
    return unique(hits)


def find_hashes(text):
    return []


def find_sites(text):
    return []


def defang(text):
    return text


with open("case-notes.txt") as file:
    notes = file.read()

print("Addresses:", find_addresses(notes))
print("Files:", find_hashes(notes))
print("Websites:", find_sites(notes))
print()
for thing in find_addresses(notes) + find_sites(notes):
    print(defang(thing))
`,
  check: `
def _try(f):
    try:
        return bool(f())
    except Exception:
        return False
_h = "ab" * 32
_t = f"seen 10.0.0.1, then 10.0.0.1 and 256.1.1.1; 1.2.3.4. HASH {_h.upper()} and {'c' * 63} or {'d' * 65} http://a-b.example/x?y=1.2 https://c.example"
_n = open("case-notes.txt").read()
{
    "addresses": _try(lambda: list(find_addresses(_n)) == ["192.0.2.91", "198.51.100.77", "198.51.100.66"] and list(find_addresses(_t)) == ["10.0.0.1", "1.2.3.4"]),
    "hashes": _try(lambda: len(find_hashes(_n)) == 2 and list(find_hashes(_t)) == [_h]),
    "sites": _try(lambda: list(find_sites(_n)) == ["talent-portfolio.example", "cdn-sync.example"] and list(find_sites(_t)) == ["a-b.example", "c.example"]),
    "defang": _try(lambda: defang("https://talent-portfolio.example/v") == "hxxps://talent-portfolio[.]example/v" and defang("192.0.2.91") == "192[.]0[.]2[.]91"),
}
`,
  solution: `import re


def unique(items):
    """Remove doubles and keep the order."""
    return list(dict.fromkeys(items))


def find_addresses(text):
    hits = re.findall(r"\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b", text)
    return unique(hit for hit in hits if all(int(part) <= 255 for part in hit.split(".")))


def find_hashes(text):
    return unique(hit.lower() for hit in re.findall(r"\\b[0-9a-fA-F]{64}\\b", text))


def find_sites(text):
    return unique(re.findall(r"https?://([^/\\s]+)", text))


def defang(text):
    return text.replace("http", "hxxp").replace(".", "[.]")


with open("case-notes.txt") as file:
    notes = file.read()

print("Addresses:", find_addresses(notes))
print("Files:", find_hashes(notes))
print("Websites:", find_sites(notes))
print()
for thing in find_addresses(notes) + find_sites(notes):
    print(defang(thing))
`,
  debrief: 'Three addresses, two files, and two websites, out of a page of notes, in a second. Look at what your pattern did not take: the typing mistake, the phone number, and the case number. A pattern is only as good as the things it refuses. The list is now safe to send, because nobody can click on hxxps.',
};

export default lab;
