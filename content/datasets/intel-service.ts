/**
 * A stand-in for the Python package "requests", together with a made-up service behind it.
 * Lab code is written exactly as for the real package, and nothing leaves the browser.
 */
export const intelKey = 'lfk_live_8Jq2Zt7Xw4Nc1Rb6';
export const fakeRequests = `"""A stand-in for the real package "requests". It knows one service, and uses no network.
Waiting takes no real time here: time.sleep only moves the clock of this service forward."""
import json as _json
import time as _time

_KNOWN = {
    "192.0.2.150": {"score": 92, "reports": 311, "about": "password spraying"},
    "192.0.2.91": {"score": 98, "reports": 54, "about": "command and control"},
    "198.51.100.77": {"score": 88, "reports": 1204, "about": "SSH guessing"},
    "198.51.100.66": {"score": 97, "reports": 76, "about": "command and control"},
    "203.0.113.77": {"score": 2, "reports": 0, "about": "hotel in Singapore"},
}
log = []  # every request that was made: address, timeout, and answer
_state = {"now": 0.0, "since_pause": 0, "free_at": 0.0, "refused": 0}


def _sleep(seconds):
    _state["now"] += float(seconds)


_time.sleep = _sleep


class RequestException(Exception):
    pass


class Timeout(RequestException):
    pass


class HTTPError(RequestException):
    pass


class Response:
    def __init__(self, status_code, body, headers=None):
        self.status_code = status_code
        self.headers = headers or {}
        self.text = _json.dumps(body)
        self.ok = status_code < 400

    def json(self):
        return _json.loads(self.text)

    def raise_for_status(self):
        if not self.ok:
            raise HTTPError(f"{self.status_code} for this request")


def get(url, headers=None, params=None, timeout=None):
    start = "https://intel.lanternfish.example/v1/ip/"
    if not url.startswith(start):
        raise RequestException("This practice computer can only reach " + start)
    address = url[len(start):]
    answer = _answer(address, headers or {})
    log.append({"address": address, "timeout": timeout, "status": answer.status_code})
    return answer


def _answer(address, headers):
    if headers.get("Authorization") != "Bearer ${intelKey}":
        return Response(401, {"error": "no valid key"})
    if _state["since_pause"] >= 3:
        _state["since_pause"] = 0
        _state["free_at"] = _state["now"] + 1
    if _state["now"] < _state["free_at"]:
        _state["refused"] += 1
        if _state["refused"] > 100:
            raise RequestException("You asked 100 times without waiting. The service has blocked your key.")
        return Response(429, {"error": "too many requests"}, {"Retry-After": "1"})
    _state["refused"] = 0
    _state["since_pause"] += 1
    if address not in _KNOWN:
        return Response(404, {"error": "never seen"})
    return Response(200, {"address": address, **_KNOWN[address]})
`;
