import { windowsPc } from '../datasets/windows-pc.ts';
import { dnOf, groupsOf } from '../../src/lib/engines/powershell/directory.ts';
import type { PsWorld } from '../../src/lib/engines/powershell/types.ts';
import type { PowerShellLab } from './types.ts';

const users = (w: PsWorld) => (w.ad?.objects ?? []).filter((o) => o.kind === 'user' && !['Administrator', 'Guest', 'krbtgt'].includes(o.sam));
const isAdmin = (w: PsWorld, sam: string) => groupsOf(w.ad!, sam, true).some((g) => g.sam === 'Domain Admins');
const ous = (w: PsWorld) => (w.ad?.objects ?? []).filter((o) => o.kind === 'organizationalUnit').map((o) => dnOf(o).toLowerCase());
const path = 'HKLM\\Software\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging';

const lab: PowerShellLab = {
  id: 'build-the-domain', engine: 'powershell', title: 'Build a domain from nothing', minutes: 60,
  summary: 'An empty Windows Server, and your keyboard. Build a small, well-ordered domain in the practice computer first, so that you can do it again on your own machine.',
  intro: 'This is a freshly installed Windows Server 2025, not connected to anything. Every command here is the one you would type on a real server. Restarts take no time, and nothing can break.',
  world: () => windowsPc({
    host: 'WIN-7Q2K4L9PRDM', user: 'WIN-7Q2K4L9PRDM\\Administrator', domain: 'WIN-7Q2K4L9PRDM', homeName: 'Administrator', now: '2027-01-30 14:00:00', os: 'Microsoft Windows Server 2025 Standard Evaluation', tasks: [], tickets: [],
    connections: [{ local: '0.0.0.0', lport: 135, remote: '0.0.0.0', rport: 0, state: 'Listen', pid: 1012 }, { local: '0.0.0.0', lport: 445, remote: '0.0.0.0', rport: 0, state: 'Listen', pid: 4 }],
    users: [{ name: 'Administrator', enabled: true, about: 'Built-in account for administering the computer/domain', lastLogon: '2027-01-30 13:58', passwordSet: '2027-01-30 13:50' }, { name: 'Guest', enabled: false, about: 'Built-in account for guest access to the computer/domain', lastLogon: null, passwordSet: null }],
    groups: { Administrators: ['WIN-7Q2K4L9PRDM\\Administrator'], 'Remote Desktop Users': [], Users: [] },
    settings: { bitlocker: { on: false, percent: 0, protectors: [] }, address: { ip: '169.254.18.77', prefix: 16, gateway: '', dns: '', dhcp: true, mac: '08-00-27-4E-1B-90' } },
  }),
  goals: [
    { id: 'name', text: 'Give the server the name `LAB-DC-01`, and restart it', hints: ['A domain controller should get its name before it becomes one.', 'The command is Rename-Computer. The switch -Restart does the second step.', 'Type `Rename-Computer LAB-DC-01 -Restart`.'] },
    { id: 'address', text: 'Give it the fixed address `10.0.50.10/24`, and let it ask itself for names', hints: ['Everyone in the domain must always find this server, so its address may not change.', 'New-NetIPAddress needs the network card, the address, and -PrefixLength. DNS is set with Set-DnsClientServerAddress, and 127.0.0.1 means “myself”.', "Type `New-NetIPAddress -InterfaceAlias Ethernet -IPAddress 10.0.50.10 -PrefixLength 24` and then `Set-DnsClientServerAddress Ethernet 127.0.0.1`."] },
    { id: 'role', text: 'Install the role for Active Directory', hints: ['Roles of Windows Server are installed with Install-WindowsFeature.', 'The role is called AD-Domain-Services. Ask for the tools as well.', 'Type `Install-WindowsFeature AD-Domain-Services -IncludeManagementTools`.'] },
    { id: 'forest', text: 'Make the first domain, `lab.internal`', hints: ['A new domain is the first tree in a new forest.', 'The command is Install-ADDSForest.', 'Type `Install-ADDSForest -DomainName lab.internal` and then `Get-ADDomain`.'] },
    { id: 'folders', text: 'Make two folders in the directory: `Staff` and `Workstations`', hints: ['These folders are called organizational units, or OUs.', 'The command is New-ADOrganizationalUnit, once for each.', 'Type `New-ADOrganizationalUnit Staff` and then `New-ADOrganizationalUnit Workstations`.'] },
    { id: 'people', text: 'Make two normal accounts in the OU `Staff`, open and with a password', hints: ['New-ADUser makes an account. Without a password, it stays closed.', 'Store a password in a variable first: $pw = Read-Host "Password" -AsSecureString', "Type `$pw = Read-Host 'Password' -AsSecureString`, then `New-ADUser 'Amara Okafor' -SamAccountName a.okafor -Path 'OU=Staff,DC=lab,DC=internal' -AccountPassword $pw -Enabled $true`, then `New-ADUser 'Daniel Reyes' -SamAccountName d.reyes -Path 'OU=Staff,DC=lab,DC=internal' -AccountPassword $pw -Enabled $true`."] },
    { id: 'admin', text: 'Make a separate account for administration, whose name ends in `.adm`, and make it a domain administrator', hints: ['You read mail with one account, and change the domain with another.', 'First New-ADUser, and then Add-ADGroupMember with the group Domain Admins.', "Type `New-ADUser 'Lab Admin' -SamAccountName lab.adm -AccountPassword $pw -Enabled $true` and then `Add-ADGroupMember 'Domain Admins' -Members lab.adm`."] },
    { id: 'rules', text: 'Set the password rules: at least 14 characters, and a lock after 10 wrong attempts', hints: ['Look at the present rules with Get-ADDefaultDomainPasswordPolicy.', 'The command to change them begins with Set-. It needs the name of the domain.', 'Type `Set-ADDefaultDomainPasswordPolicy lab.internal -MinPasswordLength 14 -LockoutThreshold 10`.'] },
    { id: 'policy', text: 'Make a policy that lets PowerShell write down what it runs, and link it to `Workstations`', hints: ['Three steps: New-GPO, Set-GPRegistryValue, New-GPLink. Without the link, nothing happens.', 'The key is HKLM\\Software\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging, and the value is EnableScriptBlockLogging.', `Type \`New-GPO 'Record PowerShell'\`, then \`Set-GPRegistryValue 'Record PowerShell' -Key '${path}' -ValueName EnableScriptBlockLogging -Type DWord -Value 1\`, then \`New-GPLink 'Record PowerShell' -Target 'OU=Workstations,DC=lab,DC=internal'\`.`] },
  ],
  checks: {
    name: (r) => r.world.host === 'LAB-DC-01',
    address: (r) => { const a = r.world.settings.address; return a.ip === '10.0.50.10' && a.prefix === 24 && !a.dhcp && /^(127\.0\.0\.1|10\.0\.50\.10)$/.test(a.dns); },
    role: (r) => Boolean(r.world.settings.features['AD-Domain-Services']),
    forest: (r) => r.world.ad?.dns === 'lab.internal',
    folders: (r) => ['staff', 'workstations'].every((n) => ous(r.world).includes(`ou=${n},dc=lab,dc=internal`)),
    people: (r) => users(r.world).filter((u) => u.enabled && u.passwordSet && /^OU=Staff,/i.test(u.ou) && !isAdmin(r.world, u.sam)).length >= 2,
    admin: (r) => users(r.world).some((u) => u.enabled && /\.adm$/i.test(u.sam) && isAdmin(r.world, u.sam)),
    rules: (r) => Boolean(r.world.ad && r.world.ad.policy.minLength >= 14 && r.world.ad.policy.lockout === 10),
    policy: (r) => Boolean(r.world.ad?.gpos.some((g) => g.links.some((l) => /^OU=Workstations,/i.test(l)) && g.settings.some((s) => s.key.toLowerCase() === path.toLowerCase() && /^EnableScriptBlockLogging$/i.test(s.value) && s.data === 1))),
  },
  debrief: 'In about twenty lines you have built what most companies in the world run on. Now do it on your own computer, with the steps in the lesson. It will take an evening, something will go wrong, and the notes about what went wrong are the best part of your portfolio.',
};

export default lab;
