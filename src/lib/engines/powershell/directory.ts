import { restart } from './computer.ts';
import { parse } from './parse.ts';
import type { Cmd, Ctx } from './run.ts';
import { itemAt, key, parentOf, put, resolve } from './tree.ts';
import { type AdObject, Block, type Domain, type Gpo, Obj, PsError, type PsWorld, type Value } from './types.ts';
import { at, listOf, member, num, shown, text, toDate, truthy } from './values.ts';

/** Active Directory and Group Policy: the parts an analyst meets every week. */
const SID = 'S-1-5-21-3114123713-1067509961-1646476345';
const fixedRid: Record<string, number> = { Administrator: 500, Guest: 501, krbtgt: 502, 'Domain Admins': 512, 'Domain Users': 513, 'Domain Guests': 514, 'Domain Computers': 515, 'Domain Controllers': 516, 'Enterprise Admins': 519 };
export const sidOf = (d: Domain, o: AdObject) => `${SID}-${Object.hasOwn(fixedRid, o.sam) ? fixedRid[o.sam] : 1103 + d.objects.indexOf(o)}`;
export const dnOf = (o: AdObject) => `${o.kind === 'organizationalUnit' ? 'OU' : 'CN'}=${o.name},${o.ou}`;
const kerb = (n: number) => [n & 4 ? 'RC4' : '', n & 8 ? 'AES128' : '', n & 16 ? 'AES256' : ''].filter(Boolean);
const need = (c: Ctx): Domain => { if (!c.w.ad) throw new PsError(c.w.settings.features['RSAT-AD-PowerShell'] ? 'Unable to find a default server with Active Directory Web Services running. There is no domain yet.' : 'The Active Directory module is not installed on this computer.'); return c.w.ad; };

/** All groups an account is in, also through other groups. */
export function groupsOf(d: Domain, sam: string, deep = false): AdObject[] {
  const direct = d.objects.filter((g) => g.kind === 'group' && members(d, g).some((m) => m.sam === sam));
  if (!deep) return direct;
  const seen = new Set<AdObject>(direct);
  for (const g of seen) for (const up of d.objects) if (up.kind === 'group' && up.members?.includes(g.sam)) seen.add(up);
  return [...seen];
}
export function members(d: Domain, g: AdObject, deep = false): AdObject[] {
  if (g.sam === 'Domain Users') return d.objects.filter((o) => o.kind === 'user' && o.sam !== 'Guest');
  if (g.sam === 'Domain Computers') return d.objects.filter((o) => o.kind === 'computer' && !o.ou.includes('Domain Controllers'));
  const seen = new Set<AdObject>();
  const walk = (x: AdObject, top: Set<string>) => { for (const sam of x.members ?? []) { const m = d.objects.find((o) => o.sam === sam); if (!m || top.has(sam)) continue; if (deep && m.kind === 'group') walk(m, new Set([...top, sam])); else seen.add(m); } };
  walk(g, new Set([g.sam]));
  return [...seen];
}

const day = (t: string | null | undefined) => (t ? at(t) : null);
function full(d: Domain, o: AdObject): Record<string, Value> {
  const base: Record<string, Value> = { DistinguishedName: dnOf(o), Name: o.name, ObjectClass: o.kind, SamAccountName: o.sam || null, SID: o.kind === 'organizationalUnit' ? null : sidOf(d, o), Description: o.about ?? null, Created: day(o.created), whenCreated: day(o.created), MemberOf: o.kind === 'organizationalUnit' ? [] : d.objects.filter((g) => g.kind === 'group' && g.members?.includes(o.sam)).map(dnOf) };
  if (o.kind === 'group') return { ...base, GroupCategory: 'Security', GroupScope: o.scope ?? 'Global', Members: (o.members ?? []).map((m) => d.objects.find((x) => x.sam === m)).filter((x) => x !== undefined).map(dnOf) };
  if (o.kind === 'organizationalUnit') return { ...base, LinkedGroupPolicyObjects: d.gpos.filter((g) => g.links.includes(dnOf(o))).map((g) => g.name) };
  const account = { Enabled: o.enabled, LastLogonDate: day(o.lastLogon), PasswordLastSet: day(o.passwordSet), PasswordNeverExpires: o.neverExpires ?? false, LockedOut: o.locked ?? false, ServicePrincipalNames: o.spn ?? [], ServicePrincipalName: o.spn ?? [], 'msDS-SupportedEncryptionTypes': o.encryption ?? null, KerberosEncryptionType: o.encryption ? kerb(o.encryption) : [] };
  if (o.kind === 'computer') return { ...base, ...account, SamAccountName: `${o.name}$`, DNSHostName: `${o.name.toLowerCase()}.${d.dns}`, OperatingSystem: o.os ?? null, IPv4Address: o.ip ?? null };
  return { ...base, ...account, GivenName: o.given ?? null, Surname: o.surname ?? null, DisplayName: o.name, Title: o.title ?? null, Department: o.department ?? null, UserPrincipalName: o.given ? `${o.sam}@${d.dns.replace(/^corp\./, '')}` : null, PasswordExpired: false };
}
const usual: Record<AdObject['kind'], string[]> = {
  user: ['DistinguishedName', 'Enabled', 'GivenName', 'Name', 'ObjectClass', 'SamAccountName', 'SID', 'Surname', 'UserPrincipalName'], group: ['DistinguishedName', 'GroupCategory', 'GroupScope', 'Name', 'ObjectClass', 'SamAccountName', 'SID'],
  computer: ['DistinguishedName', 'DNSHostName', 'Enabled', 'Name', 'ObjectClass', 'SamAccountName', 'SID'], organizationalUnit: ['DistinguishedName', 'Name', 'ObjectClass', 'LinkedGroupPolicyObjects'],
};
const types: Record<AdObject['kind'], string> = { user: 'ADUser', group: 'ADGroup', computer: 'ADComputer', organizationalUnit: 'ADOrganizationalUnit' };
function shownAs(d: Domain, o: AdObject, more: string[]): Obj {
  const all = full(d, o);
  const names = Object.keys(all).filter((k) => usual[o.kind].includes(k) || more.some((m) => m === '*' || m.toLowerCase() === k.toLowerCase()));
  return new Obj(`Microsoft.ActiveDirectory.Management.${types[o.kind]}`, Object.fromEntries(names.sort((a, b) => a.localeCompare(b, 'en')).map((k) => [k, all[k]!])), dnOf(o), o);
}
/** The filter language of the AD commands looks like PowerShell, but names have no $_. in front. */
function filterOf(c: Ctx, d: Domain): (o: AdObject) => boolean {
  const raw = c.raw('Filter');
  const src = (raw instanceof Block ? raw.source : text(raw)).trim();
  if (src === '*') return () => true;
  let hits = 0;
  const code = src.replace(/([A-Za-z][\w-]*)\s+-(eq|ne|like|notlike|gt|ge|lt|le)\s+("[^"]*"|'[^']*'|\$[\w:.]+|[\w.*]+)/gi, (_, prop: string, op: string, v: string) => {
    hits++;
    const right = /^["']?(true|false)["']?$/i.test(v) ? `$${v.replace(/["']/g, '')}` : /^[$"']|^\d+$/.test(v) ? v : `'${v}'`;
    const left = `$_.'${prop}'`;
    return /^not|^ne$/i.test(op) ? `(${left} -${op} ${right})` : `(${left} -ne $null -and ${left} -${op} ${right})`;
  });
  if (!hits) throw new PsError(`Error parsing query: '${src}'. Write a filter such as 'Enabled -eq $true' or 'Name -like "*print*"'.`);
  const body = parse(code).body;
  return (o) => { const r = c.call(new Block(body, [], code), new Obj('AD', Object.fromEntries(Object.entries(full(d, o)).map(([k, v]) => [k, Array.isArray(v) ? (v.length ? v.join(' ') : null) : v])))); return truthy(r[0] ?? null); };
}
function find(c: Ctx, kind: AdObject['kind'] | 'any', typed: Value): AdObject {
  const d = need(c);
  if (typed instanceof Obj && d.objects.includes(typed.from as AdObject)) return typed.from as AdObject;
  const n = text(typed instanceof Obj ? (member(typed, 'SamAccountName') ?? member(typed, 'DistinguishedName') ?? typed) : typed).replace(/^.*\\/, '').replace(/\$$/, '').toLowerCase();
  const hit = d.objects.find((o) => (kind === 'any' || o.kind === kind) && (o.sam.toLowerCase() === n || dnOf(o).toLowerCase() === n || sidOf(d, o).toLowerCase() === n || (kind !== 'user' && o.name.toLowerCase() === n)));
  if (!hit) throw new PsError(`Cannot find an object with identity: '${text(typed)}' under: '${d.dn}'.`);
  return hit;
}
const given = (c: Ctx, name = 'Identity'): Value[] => (c.has(name) ? listOf(c.raw(name)) : c.input);
const search = (kind: AdObject['kind']) => (c: Ctx) => {
  const d = need(c);
  const more = c.strs('Properties');
  if (c.has('Identity') || (c.input.length && !c.has('Filter'))) return given(c).map((v) => shownAs(d, find(c, kind, v), more));
  if (!c.has('Filter')) throw new PsError('Say whom you want: -Identity with a name, or -Filter *.');
  const test = filterOf(c, d);
  const base = c.str('SearchBase').toLowerCase();
  return d.objects.filter((o) => o.kind === kind && (!base || dnOf(o).toLowerCase().endsWith(base)) && test(o)).map((o) => shownAs(d, o, more));
};
const container = (d: Domain, typed: string, other: string) => { if (!typed) return other; const t = typed.replace(/,\s+/g, ','); if (t.toLowerCase() === d.dn.toLowerCase()) return d.dn; const ou = d.objects.find((o) => o.kind === 'organizationalUnit' && dnOf(o).toLowerCase() === t.toLowerCase()); if (!ou && !new RegExp(`^CN=(Users|Computers),${d.dn}$`, 'i').test(t)) throw new PsError(`Directory object not found: '${typed}'. Check that the OU exists, and that you wrote the whole path, for example "OU=Staff,${d.dn}".`); return ou ? dnOf(ou) : t; };
const samOf = (c: Ctx, name: string) => { const s = c.str('SamAccountName') || name; if (need(c).objects.some((o) => o.sam.toLowerCase() === s.toLowerCase())) throw new PsError('The specified account already exists.'); return s; };
const secret = (c: Ctx, n: string) => { const v = c.raw(n); if (v !== null && !(v instanceof Obj && v.type === 'System.Security.SecureString')) throw new PsError(`Cannot bind parameter '${n}'. Cannot convert the value to type "System.Security.SecureString". Use Read-Host -AsSecureString.`); return v !== null; };
const gpo = (c: Ctx, typed: string): Gpo => { const g = need(c).gpos.find((x) => x.name.toLowerCase() === typed.toLowerCase()); if (!g) throw new PsError(`The Group Policy Object (GPO) "${typed}" was not found in the ${need(c).dns} domain.`); return g; };
const gpoObj = (d: Domain, g: Gpo) => new Obj('Microsoft.GroupPolicy.Gpo', { DisplayName: g.name, DomainName: d.dns, Owner: `${d.netbios}\\Domain Admins`, Id: g.id, GpoStatus: g.status, CreationTime: at(g.created), ModificationTime: at(g.modified) }, g.name, g);
const AD = 'ActiveDirectory';
const GP = 'GroupPolicy';

export const directoryCommands: Record<string, Cmd> = {
  'Get-ADDomain': { params: '', help: 'Describes the domain', module: AD, run: (c) => { const d = need(c); return new Obj('Microsoft.ActiveDirectory.Management.ADDomain', { DistinguishedName: d.dn, DNSRoot: d.dns, DomainMode: d.mode, DomainSID: SID, Name: d.dns.split('.')[0]!, NetBIOSName: d.netbios, PDCEmulator: `${d.dc}.${d.dns}`, UsersContainer: `CN=Users,${d.dn}` }, d.dn); } },
  'Get-ADUser': { params: 'Identity:0 Filter Properties SearchBase', help: 'Finds people and other accounts in the directory', example: "Get-ADUser -Filter 'Enabled -eq $true' -Properties LastLogonDate", module: AD, run: search('user') },
  'Get-ADGroup': { params: 'Identity:0 Filter Properties SearchBase', help: 'Finds groups in the directory', module: AD, run: search('group') },
  'Get-ADComputer': { params: 'Identity:0 Filter Properties SearchBase', help: 'Finds computers in the directory', module: AD, run: search('computer') },
  'Get-ADOrganizationalUnit': { params: 'Identity:0 Filter Properties SearchBase', help: 'Lists the folders of the directory', module: AD, run: search('organizationalUnit') },
  'Get-ADGroupMember': { params: 'Identity:0 Recursive?', help: 'Lists who is in a group. -Recursive also looks into groups inside the group', example: "Get-ADGroupMember 'Domain Admins' -Recursive", module: AD, run: (c) => { const d = need(c); return given(c).flatMap((v) => members(d, find(c, 'group', v), c.has('Recursive')).map((o) => new Obj('Microsoft.ActiveDirectory.Management.ADPrincipal', { distinguishedName: dnOf(o), name: o.name, objectClass: o.kind, SamAccountName: o.sam, SID: sidOf(d, o) }, dnOf(o), o))); } },
  'Get-ADPrincipalGroupMembership': { params: 'Identity:0', help: 'Lists the groups an account is in', module: AD, run: (c) => { const d = need(c); return given(c).flatMap((v) => groupsOf(d, find(c, 'any', v).sam).map((g) => shownAs(d, g, []))); } },
  'Search-ADAccount': {
    params: 'AccountInactive? AccountDisabled? LockedOut? PasswordNeverExpires? TimeSpan DateTime UsersOnly? ComputersOnly?', help: 'Finds accounts that are unused, disabled, or locked', example: 'Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly', module: AD,
    run: (c) => {
      const d = need(c);
      let limit = at(c.w.now).getTime() - 15 * 864e5;
      if (c.has('DateTime')) limit = toDate(c.raw('DateTime')).getTime();
      if (c.has('TimeSpan')) { const v = c.raw('TimeSpan'); const m = /^(\d+)(?:\.\d\d?:\d\d:\d\d)$/.exec(text(v)); const ms = v instanceof Obj ? Number(v.from) : m ? Number(m[1]) * 864e5 : null; if (ms === null) throw new PsError('Write the time as days.hours:minutes:seconds. 90 days is 90.00:00:00.'); limit = at(c.w.now).getTime() - ms; }
      const test = (o: AdObject) => (c.has('AccountInactive') ? !o.lastLogon || at(o.lastLogon).getTime() < limit : c.has('AccountDisabled') ? !o.enabled : c.has('LockedOut') ? Boolean(o.locked) : c.has('PasswordNeverExpires') ? Boolean(o.neverExpires) : false);
      if (!['AccountInactive', 'AccountDisabled', 'LockedOut', 'PasswordNeverExpires'].some(c.has)) throw new PsError('Say what you are looking for: -AccountInactive, -AccountDisabled, -LockedOut, or -PasswordNeverExpires.');
      return d.objects.filter((o) => (o.kind === 'user' || o.kind === 'computer') && (!c.has('UsersOnly') || o.kind === 'user') && (!c.has('ComputersOnly') || o.kind === 'computer') && test(o)).map((o) => { const f = full(d, o); return new Obj('Microsoft.ActiveDirectory.Management.ADAccount', Object.fromEntries(['DistinguishedName', 'Enabled', 'LastLogonDate', 'LockedOut', 'Name', 'ObjectClass', 'PasswordNeverExpires', 'SamAccountName', 'SID'].map((k) => [k, f[k] ?? null])), dnOf(o), o); });
    },
  },
  'Disable-ADAccount': { params: 'Identity:0 PassThru?', help: 'Closes an account without deleting it', module: AD, run: (c) => { for (const v of given(c)) { const o = find(c, 'any', v); if (c.should('Set', dnOf(o))) o.enabled = false; } } },
  'Enable-ADAccount': { params: 'Identity:0 PassThru?', help: 'Opens an account again', module: AD, run: (c) => { for (const v of given(c)) find(c, 'any', v).enabled = true; } },
  'Unlock-ADAccount': { params: 'Identity:0', help: 'Unlocks an account after too many wrong passwords', module: AD, run: (c) => { for (const v of given(c)) find(c, 'any', v).locked = false; } },
  'Set-ADAccountPassword': { params: 'Identity:0 Reset? NewPassword OldPassword', help: 'Sets a new password', example: "Set-ADAccountPassword n.haddad -Reset -NewPassword (Read-Host 'New password' -AsSecureString)", module: AD, run: (c) => { if (!secret(c, 'NewPassword')) throw new PsError("Give the new password with -NewPassword (Read-Host 'New password' -AsSecureString)."); for (const v of given(c)) { const o = find(c, 'any', v); if (c.should('Set-ADAccountPassword', dnOf(o))) o.passwordSet = c.w.now.slice(0, 16); } } },
  'Set-ADUser': {
    params: 'Identity:0 Description Title Department PasswordNeverExpires KerberosEncryptionType ChangePasswordAtLogon Clear Enabled ServicePrincipalNames', help: 'Changes an account', example: "Set-ADUser svc-labels -KerberosEncryptionType AES256", module: AD,
    run: (c) => { for (const v of given(c)) { const o = find(c, 'user', v); if (!c.should('Set', dnOf(o))) continue; if (c.has('Description')) o.about = c.str('Description'); if (c.has('Title')) o.title = c.str('Title'); if (c.has('Department')) o.department = c.str('Department'); if (c.raw('PasswordNeverExpires') !== null) o.neverExpires = truthy(c.raw('PasswordNeverExpires')); if (c.raw('Enabled') !== null) o.enabled = truthy(c.raw('Enabled')); if (c.has('Clear')) for (const k of c.strs('Clear')) if (/^description$/i.test(k)) delete o.about; if (c.has('KerberosEncryptionType')) { const bits: Record<string, number> = { rc4: 4, aes128: 8, aes256: 16 }; o.encryption = c.strs('KerberosEncryptionType').flatMap((x) => x.split(',')).reduce((n, x) => { const b = bits[x.trim().toLowerCase()]; if (!b) throw new PsError(`Cannot bind parameter 'KerberosEncryptionType'. The possible values are RC4, AES128, AES256.`); return n | b; }, 0); } } },
  },
  'Move-ADObject': { params: 'Identity:0 TargetPath:1', help: 'Moves an account to another folder of the directory', module: AD, run: (c) => { const d = need(c); for (const v of given(c)) { const o = find(c, 'any', v); if (c.should('Move', dnOf(o))) o.ou = container(d, c.str('TargetPath'), o.ou); } } },
  'Add-ADGroupMember': { params: 'Identity:0 Members:1', help: 'Puts accounts into a group', module: AD, run: (c) => { const g = find(c, 'group', c.raw('Identity')); for (const v of listOf(c.raw('Members'))) { const o = find(c, 'any', v); if (g.members?.includes(o.sam)) throw new PsError(`The specified account name is already a member of the group.`); if (c.should('Set', dnOf(g))) (g.members ??= []).push(o.sam); } } },
  'Remove-ADGroupMember': { params: 'Identity:0 Members:1', help: 'Takes accounts out of a group', example: "Remove-ADGroupMember 'Domain Admins' -Members svc-labels -Confirm:$false", module: AD, run: (c) => { const g = find(c, 'group', c.raw('Identity')); for (const v of listOf(c.raw('Members'))) { const o = find(c, 'any', v); if (!g.members?.includes(o.sam)) throw new PsError(`The specified account name is not a member of the group.`); if (c.should('Set', dnOf(g))) g.members = g.members.filter((m) => m !== o.sam); } } },
  'New-ADOrganizationalUnit': { params: 'Name:0 Path Description ProtectedFromAccidentalDeletion', help: 'Makes a folder in the directory', example: "New-ADOrganizationalUnit Staff", module: AD, run: (c) => { const d = need(c); const name = c.str('Name'); const ou = container(d, c.str('Path'), d.dn); if (!name) throw new PsError('The OU needs a name.'); if (d.objects.some((o) => o.kind === 'organizationalUnit' && dnOf(o).toLowerCase() === `ou=${name},${ou}`.toLowerCase())) throw new PsError('An attempt was made to add an object to the directory with a name that is already in use.'); d.objects.push({ kind: 'organizationalUnit', name, sam: '', ou, enabled: true, created: c.w.now.slice(0, 16), ...(c.has('Description') ? { about: c.str('Description') } : {}) }); } },
  'New-ADUser': {
    params: 'Name:0 GivenName Surname SamAccountName UserPrincipalName DisplayName Path AccountPassword Enabled ChangePasswordAtLogon Title Department Description PasswordNeverExpires', help: 'Makes an account', example: "New-ADUser 'Amara Okafor' -SamAccountName a.okafor -Path 'OU=Staff,DC=lab,DC=internal'", module: AD,
    run: (c) => { const d = need(c); const name = c.str('Name'); if (!name) throw new PsError('The account needs a name.'); const sam = samOf(c, name); if (sam.length > 20) throw new PsError('The name for signing in, SamAccountName, may have 20 letters at most.'); const pw = secret(c, 'AccountPassword'); const on = truthy(c.raw('Enabled')); d.objects.push({ kind: 'user', name, sam, ou: container(d, c.str('Path'), `CN=Users,${d.dn}`), enabled: on && pw, created: c.w.now.slice(0, 16), given: c.str('GivenName') || name.split(' ')[0]!, surname: c.str('Surname') || name.split(' ').slice(1).join(' '), lastLogon: null, passwordSet: pw ? c.w.now.slice(0, 16) : null, ...(c.has('Title') ? { title: c.str('Title') } : {}), ...(c.has('Department') ? { department: c.str('Department') } : {}), ...(c.has('Description') ? { about: c.str('Description') } : {}) }); if (on && !pw) throw new PsError('The password does not meet the length, complexity, or history requirement of the domain. The account was made, but it is disabled, because it has no password.'); },
  },
  'New-ADGroup': { params: 'Name:0 GroupScope:1 GroupCategory SamAccountName Path Description', help: 'Makes a group', example: "New-ADGroup HR-Payroll Global", module: AD, run: (c) => { const d = need(c); const name = c.str('Name'); const scope = (['Global', 'DomainLocal', 'Universal'] as const).find((s) => s.toLowerCase() === c.str('GroupScope').toLowerCase()); if (!name) throw new PsError('The group needs a name.'); if (!scope) throw new PsError('Say what kind of group: -GroupScope Global is right for groups of people.'); d.objects.push({ kind: 'group', name, sam: samOf(c, name), ou: container(d, c.str('Path'), `CN=Users,${d.dn}`), enabled: true, created: c.w.now.slice(0, 16), scope, members: [], ...(c.has('Description') ? { about: c.str('Description') } : {}) }); } },
  'Get-ADDefaultDomainPasswordPolicy': { params: '', help: 'Shows the password rules of the domain', module: AD, run: (c) => { const p = need(c).policy; return new Obj('Microsoft.ActiveDirectory.Management.ADDefaultDomainPasswordPolicy', { ComplexityEnabled: p.complex, LockoutDuration: `00:${String(p.window).padStart(2, '0')}:00`, LockoutObservationWindow: `00:${String(p.window).padStart(2, '0')}:00`, LockoutThreshold: p.lockout, MaxPasswordAge: `${p.maxAge}.00:00:00`, MinPasswordLength: p.minLength, PasswordHistoryCount: p.history }); } },
  'Set-ADDefaultDomainPasswordPolicy': { params: 'Identity:0 MinPasswordLength LockoutThreshold MaxPasswordAge ComplexityEnabled PasswordHistoryCount LockoutDuration LockoutObservationWindow', help: 'Changes the password rules of the domain', example: 'Set-ADDefaultDomainPasswordPolicy lab.internal -MinPasswordLength 14 -LockoutThreshold 10', module: AD, run: (c) => { const d = need(c); if (!c.has('Identity')) throw new PsError('Say which domain, for example -Identity ' + d.dns + '.'); if (![d.dns, d.netbios, d.dn].some((x) => x.toLowerCase() === c.str('Identity').toLowerCase())) throw new PsError(`Cannot find an object with identity: '${c.str('Identity')}'.`); if (c.has('MinPasswordLength')) { const n = c.num('MinPasswordLength'); if (n < 0 || n > 14) throw new PsError('The minimum password length can be 0 to 14 here. For longer ones, use a fine-grained password policy.'); d.policy.minLength = n; } if (c.has('LockoutThreshold')) d.policy.lockout = c.num('LockoutThreshold'); if (c.has('PasswordHistoryCount')) d.policy.history = c.num('PasswordHistoryCount'); if (c.raw('ComplexityEnabled') !== null) d.policy.complex = truthy(c.raw('ComplexityEnabled')); if (c.has('MaxPasswordAge')) d.policy.maxAge = parseInt(c.str('MaxPasswordAge')) || 0; } },
  'Get-GPO': { params: 'Name:0 All?', help: 'Lists Group Policy objects', example: 'Get-GPO -All', module: GP, run: (c) => { const d = need(c); if (!c.has('All') && !c.has('Name')) throw new PsError('Say which one: -Name, or -All.'); return (c.has('Name') ? [gpo(c, c.str('Name'))] : [...d.gpos].sort((a, b) => a.name.localeCompare(b.name, 'en'))).map((g) => gpoObj(d, g)); } },
  'New-GPO': { params: 'Name:0 Comment', help: 'Makes an empty Group Policy object', example: "New-GPO 'Record PowerShell'", module: GP, run: (c) => { const d = need(c); const name = c.str('Name'); if (!name) throw new PsError('The policy needs a name.'); if (d.gpos.some((g) => g.name.toLowerCase() === name.toLowerCase())) throw new PsError(`The command cannot be completed because a GPO already exists with the same name in the domain.`); const g: Gpo = { name, id: `7c1d9e${String(40 + d.gpos.length)}-52b8-4f0e-9a37-b1c60d2f84a5`, created: c.w.now.slice(0, 16), modified: c.w.now.slice(0, 16), status: 'AllSettingsEnabled', links: [], settings: [] }; d.gpos.push(g); return gpoObj(d, g); } },
  'New-GPLink': { params: 'Name:0 Target:1 LinkEnabled Enforced Order', help: 'Connects a policy to a folder of the directory. Without a link it does nothing', example: "New-GPLink 'Record PowerShell' -Target 'OU=Computers,DC=lab,DC=internal'", module: GP, run: (c) => { const d = need(c); const g = gpo(c, c.has('Name') ? c.str('Name') : text(c.input[0])); const to = container(d, c.str('Target'), ''); if (!to) throw new PsError(`Say where: -Target "${d.dn}", or the path of an OU.`); if (/^CN=/i.test(to)) throw new PsError('A policy can be linked to the domain or to an OU, but not to the containers Users and Computers.'); if (g.links.includes(to)) throw new PsError(`The GPO "${g.name}" is already linked to that place.`); g.links.push(to); return new Obj('Microsoft.GroupPolicy.GpoLink', { GpoId: g.id, DisplayName: g.name, Enabled: true, Enforced: false, Target: to, Order: d.gpos.filter((x) => x.links.includes(to)).length }); } },
  'Set-GPRegistryValue': { params: 'Name:0 Key ValueName Type Value', help: 'Puts a registry setting into a policy', example: "Set-GPRegistryValue 'Record PowerShell' -Key 'HKLM\\Software\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging' -ValueName EnableScriptBlockLogging -Type DWord -Value 1", module: GP, run: (c) => { const g = gpo(c, c.has('Name') ? c.str('Name') : text(c.input[0])); if (!/^HK(LM|CU)\\/i.test(c.str('Key'))) throw new PsError('The key must start with HKLM\\ or HKCU\\.'); for (const n of ['ValueName', 'Type', 'Value']) if (c.raw(n) === null) throw new PsError(`The parameter ${n} is missing.`); const [k, v] = [c.str('Key'), c.str('ValueName')]; g.settings = [...g.settings.filter((s) => s.key.toLowerCase() !== k.toLowerCase() || s.value.toLowerCase() !== v.toLowerCase()), { key: k, value: v, data: /word$/i.test(c.str('Type')) ? num(c.raw('Value')) : c.str('Value') }]; g.modified = c.w.now.slice(0, 16); return gpoObj(need(c), g); } },
  'Get-GPRegistryValue': { params: 'Name:0 Key ValueName', help: 'Shows registry settings of a policy', module: GP, run: (c) => { const g = gpo(c, c.str('Name')); const hits = g.settings.filter((s) => (!c.has('Key') || s.key.toLowerCase() === c.str('Key').toLowerCase()) && (!c.has('ValueName') || s.value.toLowerCase() === c.str('ValueName').toLowerCase())); if (!hits.length) throw new PsError(`The following GPO does not have such a setting: "${g.name}".`); return hits.map((s) => new Obj('Microsoft.GroupPolicy.PolicyRegistrySetting', { FullKeyPath: s.key.replace(/^HKLM/i, 'HKEY_LOCAL_MACHINE').replace(/^HKCU/i, 'HKEY_CURRENT_USER'), ValueName: s.value, Value: s.data, Type: typeof s.data === 'number' ? 'DWord' : 'String' })); } },
  'Get-GPInheritance': {
    params: 'Target:0', help: 'Shows which policies reach a folder of the directory, and in which order', example: "Get-GPInheritance 'OU=Staff,DC=lab,DC=internal'", module: GP,
    run: (c) => { const d = need(c); const to = container(d, c.str('Target'), d.dn); const chain = [to]; while (chain.at(-1)!.toLowerCase() !== d.dn.toLowerCase()) chain.push(chain.at(-1)!.split(',').slice(1).join(',')); return new Obj('Microsoft.GroupPolicy.Som', { Name: to.split(',')[0]!.split('=')[1]!, ContainerType: to === d.dn ? 'Domain' : 'OU', Path: to, GpoInheritanceBlocked: 'No', GpoLinks: d.gpos.filter((g) => g.links.includes(to)).map((g) => g.name), InheritedGpoLinks: chain.flatMap((x) => d.gpos.filter((g) => g.links.includes(x)).map((g) => g.name)) }); },
  },
  'Install-ADDSForest': {
    params: 'DomainName:0 DomainNetbiosName InstallDns SafeModeAdministratorPassword NoRebootOnCompletion? Force? DomainMode ForestMode', help: 'Turns this server into the first domain controller of a new domain', example: "Install-ADDSForest -DomainName lab.internal", module: 'ADDSDeployment',
    run: (c) => {
      c.admin();
      const w = c.w;
      const name = c.str('DomainName').toLowerCase();
      if (!w.settings.features['AD-Domain-Services']) throw new PsError("The role AD-Domain-Services is not installed. Add it first with Install-WindowsFeature.");
      if (w.ad) throw new PsError('This server is already a domain controller.');
      if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(name)) throw new PsError(`Verification of prerequisites failed. "${name}" is not a usable domain name. Use two parts, for example lab.internal.`);
      if (w.settings.address.dhcp) throw new PsError('Verification of prerequisites failed. This computer still gets its address by DHCP. A domain controller needs a fixed address. Set one with New-NetIPAddress.');
      if (w.nextName) throw new PsError('Verification of prerequisites failed. The new computer name waits for a restart. Restart first.');
      if (!c.has('SafeModeAdministratorPassword')) c.print('SafeModeAdministratorPassword: ************\nConfirm SafeModeAdministratorPassword: ************'); else secret(c, 'SafeModeAdministratorPassword');
      const dn = name.split('.').map((x) => `DC=${x}`).join(',');
      const netbios = (c.str('DomainNetbiosName') || name.split('.')[0]!).toUpperCase().slice(0, 15);
      const now = w.now.slice(0, 16);
      const account = (sam: string, enabled: boolean, about: string): AdObject => ({ kind: 'user', name: sam, sam, ou: `CN=Users,${dn}`, enabled, about, created: now, lastLogon: sam === 'Administrator' ? now : null, passwordSet: enabled ? now : null });
      const group = (sam: string, list: string[], about: string): AdObject => ({ kind: 'group', name: sam, sam, ou: `CN=Users,${dn}`, enabled: true, about, created: now, scope: sam === 'Enterprise Admins' ? 'Universal' : 'Global', members: list });
      w.ad = {
        dns: name, netbios, dn, dc: w.host, mode: 'Windows2025Domain',
        objects: [account('Administrator', true, 'Built-in account for administering the computer/domain'), account('Guest', false, 'Built-in account for guest access to the computer/domain'), account('krbtgt', false, 'Key Distribution Center Service Account'), group('Domain Admins', ['Administrator'], 'Designated administrators of the domain'), group('Enterprise Admins', ['Administrator'], 'Designated administrators of the enterprise'), group('Domain Users', [], 'All domain users'), group('Domain Computers', [], 'All workstations and servers joined to the domain'), group('Protected Users', [], 'Members of this group are afforded additional protections against authentication security threats'),
          { kind: 'organizationalUnit', name: 'Domain Controllers', sam: '', ou: dn, enabled: true, created: now }, { kind: 'computer', name: w.host, sam: `${w.host}$`, ou: `OU=Domain Controllers,${dn}`, enabled: true, created: now, lastLogon: now, os: w.os, ip: w.settings.address.ip }],
        gpos: [{ name: 'Default Domain Policy', id: '31b2f340-016d-11d2-945f-00c04fb984f9', created: now, modified: now, status: 'AllSettingsEnabled', links: [dn], settings: [] }, { name: 'Default Domain Controllers Policy', id: '6ac1786c-016f-11d2-945f-00c04fb984f9', created: now, modified: now, status: 'AllSettingsEnabled', links: [`OU=Domain Controllers,${dn}`], settings: [] }],
        policy: { minLength: 7, history: 24, maxAge: 42, lockout: 0, window: 10, complex: true },
      };
      w.settings.features.DNS = true;
      w.settings.features.GPMC = true;
      w.settings.features['RSAT-AD-PowerShell'] = true;
      w.domain = netbios;
      w.user = `${netbios}\\Administrator`;
      restart(w);
      return new Obj('PSCustomObject', { Message: 'Operation completed successfully', Context: 'DCPromo.General.1', RebootRequired: true, Status: 'Success' });
    },
  },
  gpupdate: { params: '', help: 'Fetches the policies now, and does not wait for 90 minutes', example: 'gpupdate /force', run: (c) => { const w = c.w; if (w.domain === w.host || !w.ad) throw new PsError('This computer is not in a domain.'); const me = w.ad.objects.find((o) => o.kind === 'computer' && o.name === w.host); if (me) { const place = me.ou.toLowerCase(); for (const g of w.ad.gpos) if (g.links.some((l) => place.endsWith(l.toLowerCase()))) for (const s of g.settings) if (/^HKLM/i.test(s.key)) apply(w, s.key, s.value, s.data); } return 'Updating policy...\n\nComputer Policy update has completed successfully.\nUser Policy update has completed successfully.'; } },
  gpresult: {
    params: '', help: 'Shows which policies have reached this computer. Use gpresult /r', example: 'gpresult /r',
    run: (c) => { const w = c.w; const d = need(c); const me = d.objects.find((o) => o.kind === 'computer' && o.name === w.host); const place = me?.ou ?? `CN=Computers,${d.dn}`; const hits = d.gpos.filter((g) => g.links.some((l) => place.toLowerCase().endsWith(l.toLowerCase()))); return `\nRSOP data for ${w.user} on ${w.host} : Logging Mode\n\nCOMPUTER SETTINGS\n------------------\n    CN=${w.host},${place}\n    Group Policy was applied from:      ${d.dc}.${d.dns}\n\n    Applied Group Policy Objects\n    -----------------------------\n${hits.map((g) => `        ${g.name}`).join('\n')}`; },
  },
  klist: {
    params: '', help: 'Shows the Kerberos tickets you hold. klist purge throws them away',
    run: (c) => {
      if (/purge/i.test(text(c.raw('rest')))) { c.w.tickets = []; return '\nCurrent LogonId is 0:0x4a7c1\n        Deleting all tickets:\n        Ticket(s) purged!'; }
      return `\nCurrent LogonId is 0:0x4a7c1\n\nCached Tickets: (${c.w.tickets.length})${c.w.tickets.map((t, i) => `\n\n#${i}>     Client: ${t.client}\n        Server: ${t.server}\n        KerbTicket Encryption Type: ${t.enc}\n        Start Time: ${shown(at(t.start))} (local)\n        End Time:   ${shown(at(t.end))} (local)`).join('')}`;
    },
  },
};
function apply(w: PsWorld, path: string, name: string, data: string | number) {
  const abs = resolve(w, path.replace(/^(HK\w\w)\\/i, '$1:\\'));
  const make = (p: string) => { if (!itemAt(w, p)) { make(parentOf(p)); put(w, p, key()); } };
  make(abs);
  (itemAt(w, abs)!.values ??= {})[name] = data;
}
