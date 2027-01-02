import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'the-doorkeeper', engine: 'python', title: 'Write the doorkeeper', minutes: 50,
  summary: 'Every request to an application arrives at one place, and a few lines of Python decide: allow, ask for more, or block. You write these lines.',
  intro: 'It is Tuesday 23 February. Each request is a dictionary. Your function `decide` gets one request and returns one of three words: `"allow"`, `"ask"` (the person must sign in again, in a stronger way), or `"block"`. At the moment it allows everything that comes from the office. That is the old castle, and it is your starting point.',
  files: () => ({}),
  goals: [
    { id: 'group', text: 'Block everybody who is not in a group that may use the application', hints: ['`apps[request["app"]]["groups"]` is the list of groups that may use this application.', 'Use `not in`. An application that is not in `apps` at all must be blocked as well.', 'At the top of the function: if request["app"] not in apps or request["group"] not in apps[request["app"]]["groups"]: return "block"'] },
    { id: 'device', text: 'Block sensitive applications on devices that the company does not manage', hints: ['Two things must be true at the same time.', '`apps[request["app"]]["sensitive"]` and `request["managed"]` are both True or False.', 'if apps[request["app"]]["sensitive"] and not request["managed"]: return "block"'] },
    { id: 'strong', text: 'For sensitive applications, ask for more if the person did not sign in with a passkey', hints: ['Here the answer is “ask”, and not “block”: the person may still prove who they are.', 'The field is `request["method"]`.', 'if apps[request["app"]]["sensitive"] and request["method"] != "passkey": return "ask"'] },
    { id: 'signals', text: 'Ask for more if the device is out of date, or the country is unusual for this person', hints: ['One of the two is enough, so you need `or`.', '`request["updated"]` is False for an old device. `request["usual_country"]` is False for an unusual place.', 'if not request["updated"] or not request["usual_country"]: return "ask"'] },
    { id: 'office', text: 'Give no advantage to the office network', hints: ['The first lines of the old function trust a place, and not a person or a device.', 'Nothing in your function should read request["network"].', 'Delete the old test for "office", and end the function with return "allow". If you got as far as that line, every check was passed.'] },
  ],
  starter: `apps = {
    "intranet": {"groups": ["office", "warehouse", "finance", "it"], "sensitive": False},
    "labels": {"groups": ["warehouse", "it"], "sensitive": False},
    "payroll": {"groups": ["finance"], "sensitive": True},
    "admin": {"groups": ["it"], "sensitive": True},
}

requests = [
    {"user": "a.okafor", "group": "finance", "app": "payroll", "method": "passkey", "managed": True, "updated": True, "usual_country": True, "network": "home"},
    {"user": "a.okafor", "group": "finance", "app": "payroll", "method": "app code", "managed": True, "updated": True, "usual_country": True, "network": "office"},
    {"user": "d.reyes", "group": "warehouse", "app": "payroll", "method": "passkey", "managed": True, "updated": True, "usual_country": True, "network": "office"},
    {"user": "g.lind", "group": "warehouse", "app": "labels", "method": "app code", "managed": True, "updated": False, "usual_country": True, "network": "office"},
    {"user": "t.zielinski", "group": "it", "app": "admin", "method": "passkey", "managed": False, "updated": True, "usual_country": True, "network": "home"},
    {"user": "l.moreau", "group": "office", "app": "intranet", "method": "app code", "managed": True, "updated": True, "usual_country": False, "network": "hotel"},
    {"user": "n.haddad", "group": "office", "app": "intranet", "method": "app code", "managed": True, "updated": True, "usual_country": True, "network": "home"},
]


def decide(request):
    # The castle: whoever is inside may do everything.
    if request["network"] == "office":
        return "allow"
    return "block"


for r in requests:
    print(f'{r["user"]:<12} {r["app"]:<9} {decide(r)}')
`,
  check: `
_base = {"user": "x", "group": "office", "app": "intranet", "method": "app code", "managed": True, "updated": True, "usual_country": True, "network": "home"}
def _is(want, **change):
    try:
        return all(decide({**_base, **change, "network": n}) == want for n in ("home", "office", "hotel"))
    except Exception:
        return False
_pay = {"app": "payroll", "group": "finance", "method": "passkey"}
_normal = _is("allow") and _is("allow", **_pay)
{
    "group": _normal and _is("block", app="labels") and _is("block", app="payroll", method="passkey") and _is("block", app="unknown"),
    "device": _normal and _is("block", **{**_pay, "managed": False}) and _is("allow", managed=False),
    "strong": _normal and _is("ask", **{**_pay, "method": "app code"}) and _is("ask", **{**_pay, "method": "text message"}) and _is("allow", method="text message"),
    "signals": _normal and _is("ask", updated=False) and _is("ask", usual_country=False) and _is("ask", **{**_pay, "updated": False}),
    "office": _normal and [decide(r) for r in requests] == ["allow", "ask", "block", "ask", "block", "ask", "allow"],
}
`,
  solution: `apps = {
    "intranet": {"groups": ["office", "warehouse", "finance", "it"], "sensitive": False},
    "labels": {"groups": ["warehouse", "it"], "sensitive": False},
    "payroll": {"groups": ["finance"], "sensitive": True},
    "admin": {"groups": ["it"], "sensitive": True},
}

requests = [
    {"user": "a.okafor", "group": "finance", "app": "payroll", "method": "passkey", "managed": True, "updated": True, "usual_country": True, "network": "home"},
    {"user": "a.okafor", "group": "finance", "app": "payroll", "method": "app code", "managed": True, "updated": True, "usual_country": True, "network": "office"},
    {"user": "d.reyes", "group": "warehouse", "app": "payroll", "method": "passkey", "managed": True, "updated": True, "usual_country": True, "network": "office"},
    {"user": "g.lind", "group": "warehouse", "app": "labels", "method": "app code", "managed": True, "updated": False, "usual_country": True, "network": "office"},
    {"user": "t.zielinski", "group": "it", "app": "admin", "method": "passkey", "managed": False, "updated": True, "usual_country": True, "network": "home"},
    {"user": "l.moreau", "group": "office", "app": "intranet", "method": "app code", "managed": True, "updated": True, "usual_country": False, "network": "hotel"},
    {"user": "n.haddad", "group": "office", "app": "intranet", "method": "app code", "managed": True, "updated": True, "usual_country": True, "network": "home"},
]


def decide(request):
    app = apps.get(request["app"])
    if app is None or request["group"] not in app["groups"]:
        return "block"
    if app["sensitive"] and not request["managed"]:
        return "block"
    if app["sensitive"] and request["method"] != "passkey":
        return "ask"
    if not request["updated"] or not request["usual_country"]:
        return "ask"
    return "allow"


for r in requests:
    print(f'{r["user"]:<12} {r["app"]:<9} {decide(r)}')
`,
  debrief: 'You have built the heart of zero trust, the policy engine, in about ten lines. Look at two results. Amara works from home and gets in, because person, device, and sign-in are right. The request from inside the office with a code is asked for more. The place no longer matters. In real products you click these rules together, under names such as conditional access. But now you know what happens behind the buttons.',
};

export default lab;
