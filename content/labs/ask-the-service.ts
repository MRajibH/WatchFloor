import { fakeRequests, intelKey } from '../datasets/intel-service.ts';
import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'ask-the-service', engine: 'python', title: 'Ask a service about seven addresses', minutes: 50,
  summary: 'A service knows which addresses have attacked others. Write a polite client: it keeps its key secret, waits when asked, and never sends what should stay inside.',
  intro: 'The package requests in this lab is a stand-in, so nothing leaves your browser, and waiting takes no time. Your code is the same as for the real one. The service answers only three questions in a row, and then asks you to wait.',
  files: () => ({ 'requests.py': fakeRequests }),
  env: { INTEL_KEY: intelKey },
  goals: [
    { id: 'key', text: 'Take the key out of the code, and read it from the environment variable `INTEL_KEY`', hints: ['A key in the code goes wherever the code goes: to colleagues, and to GitHub.', 'os.environ is a dictionary with the environment variables of this computer.', 'KEY = os.environ["INTEL_KEY"]'] },
    { id: 'known', text: '`look_up(address)` gives the answer of the service as a dictionary, and never waits longer than 10 seconds for it', hints: ['requests.get sends the question. The key goes into the headers.', 'answer.json() turns the answer into a dictionary. timeout=10 is one more parameter of requests.get.', 'answer = requests.get(URL + address, headers={"Authorization": "Bearer " + KEY}, timeout=10) and then return answer.json()'] },
    { id: 'unknown', text: 'If the service has never seen an address (404), `look_up` gives `None`', hints: ['Look at answer.status_code before you use the content.', '404 means: not found. That is an answer, and not a breakdown.', 'if answer.status_code == 404: return None'] },
    { id: 'wait', text: 'If the service says “too many requests” (429), wait as long as it asks, and try again', hints: ['The header Retry-After tells you how many seconds to wait. It is text.', 'Put the request into a loop. After time.sleep(…), continue starts the next round.', 'while True: answer = requests.get(…); if answer.status_code == 429: time.sleep(int(answer.headers["Retry-After"])); continue'] },
    { id: 'scores', text: 'Fill the dictionary `scores` with address and score for all known addresses outside, and do not send a single internal one', hints: ['Your own addresses are nobody else’s business. Skip everything in 10.20.0.0/16 before you ask.', 'ipaddress.ip_address(address) in OUR_NETWORK tells you whether it is one of ours.', 'for address in addresses: if it is ours: continue; info = look_up(address); if info: scores[address] = info["score"]'] },
  ],
  starter: `import ipaddress
import os
import time

import requests

OUR_NETWORK = ipaddress.ip_network("10.20.0.0/16")
URL = "https://intel.lanternfish.example/v1/ip/"
KEY = "${intelKey}"  # Step 1: this must not stand here

addresses = ["192.0.2.150", "10.20.10.27", "203.0.113.77", "198.51.100.201", "192.0.2.91", "198.51.100.77", "10.20.10.14"]


def look_up(address):
    """Ask the service about one address. Give None if it has never seen it."""
    # Step 2: ask, with a timeout. Step 3: 404. Step 4: 429.
    return {}


scores = {}
# Step 5: ask about every address that is not ours


for address, score in scores.items():
    print(address, score)
`,
  check: `
def _try(f):
    try:
        return bool(f())
    except Exception:
        return False
_mine = list(requests.log)
_sent = [x["address"] for x in _mine]
def _calm():
    requests._state.update(since_pause=0, free_at=0.0, refused=0)
    requests.log.clear()
def _known():
    _calm()
    got = look_up("198.51.100.66")
    return got["score"] == 97 and got["about"] == "command and control" and all(x["timeout"] and x["timeout"] <= 10 for x in requests.log)
def _unknown():
    _calm()
    return look_up("198.51.100.201") is None
def _wait():
    _calm()
    got = [look_up("192.0.2.91") for _ in range(4)]
    codes = [x["status"] for x in requests.log]
    return all(g and g["score"] == 98 for g in got) and codes.count(429) == 1
{
    "key": "lfk_live_" not in _code and _try(lambda: KEY == "${intelKey}"),
    "known": _try(_known),
    "unknown": _try(_unknown),
    "wait": _try(_known) and _try(_wait),
    "scores": dict(globals().get("scores") or {}) == {"192.0.2.150": 92, "203.0.113.77": 2, "192.0.2.91": 98, "198.51.100.77": 88} and not any(a.startswith("10.20.") for a in _sent),
}
`,
  solution: `import ipaddress
import os
import time

import requests

OUR_NETWORK = ipaddress.ip_network("10.20.0.0/16")
URL = "https://intel.lanternfish.example/v1/ip/"
KEY = os.environ["INTEL_KEY"]

addresses = ["192.0.2.150", "10.20.10.27", "203.0.113.77", "198.51.100.201", "192.0.2.91", "198.51.100.77", "10.20.10.14"]


def look_up(address):
    """Ask the service about one address. Give None if it has never seen it."""
    while True:
        answer = requests.get(URL + address, headers={"Authorization": "Bearer " + KEY}, timeout=10)
        if answer.status_code == 429:
            time.sleep(int(answer.headers["Retry-After"]))
            continue
        if answer.status_code == 404:
            return None
        answer.raise_for_status()
        return answer.json()


scores = {}
for address in addresses:
    if ipaddress.ip_address(address) in OUR_NETWORK:
        continue
    info = look_up(address)
    if info:
        scores[address] = info["score"]

for address, score in scores.items():
    print(address, score)
`,
  debrief: 'Four answers, one address nobody has seen, and two that you did not ask about, on purpose. A question to an outside service is also a message to it: it tells them what you are looking at. Look at 203.0.113.77, too. A score of 2 does not mean that somebody is harmless, only that nobody has complained yet. It was Ingrid, in a hotel.',
};

export default lab;
