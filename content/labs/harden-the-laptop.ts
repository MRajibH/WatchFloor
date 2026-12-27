import { windowsPc } from '../datasets/windows-pc.ts';
import { file, folder, itemAt, key } from '../../src/lib/engines/powershell/tree.ts';
import type { PsWorld } from '../../src/lib/engines/powershell/types.ts';
import type { PowerShellLab } from './types.ts';

/** A real PowerShell script. The practice computer runs it line by line. */
export const auditScript = `# lf-audit: eight checks for a Lanternfish laptop.
# It only looks. It never changes anything.

$script:passed = 0
$script:total = 0

function Report($ok, $text) {
  $script:total += 1
  if ($ok) {
    $script:passed += 1
    "PASS  $text"
  } else {
    "FAIL  $text"
  }
}

function Read-Setting($path, $name) {
  # Gives nothing back if the key or the value does not exist.
  (Get-ItemProperty $path -ErrorAction SilentlyContinue).$name
}

$profiles = Get-NetFirewallProfile
Report (@($profiles | Where-Object { -not $_.Enabled }).Count -eq 0) 'the firewall is on, in all three profiles'

Report (Get-MpComputerStatus).RealTimeProtectionEnabled 'Microsoft Defender checks files in real time'

Report (-not (Get-SmbServerConfiguration).EnableSMB1Protocol) 'the old file sharing, SMB 1, is off'

$llmnr = Read-Setting 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient' 'EnableMulticast'
Report ($llmnr -eq 0 -and $null -ne $llmnr) 'the laptop does not ask strangers for names (LLMNR)'

$lsa = Read-Setting 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa' 'RunAsPPL'
Report ($lsa -in 1, 2) 'the process that holds passwords is protected'

$log = Read-Setting 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging' 'EnableScriptBlockLogging'
Report ($log -eq 1) 'PowerShell writes down what it runs'

$allowed = @("$env:COMPUTERNAME\\lfadmin", "$env:COMPUTERNAME\\Administrator", 'LANTERNFISH\\Domain Admins')
$extra = @(Get-LocalGroupMember Administrators | Where-Object { $_.Name -notin $allowed })
Report ($extra.Count -eq 0) 'only approved local administrators'

$disk = Get-BitLockerVolume C:
Report ($disk.ProtectionStatus -eq 'On' -and $disk.KeyProtector -contains 'RecoveryPassword') 'the disk is encrypted, and there is a recovery key'

""
"$script:passed of $script:total checks passed"
`;

const text = (w: PsWorld, path: string) => itemAt(w, path)?.content ?? '';
const value = (w: PsWorld, path: string, name: string) => itemAt(w, path)?.values?.[name];

const lab: PowerShellLab = {
  id: 'harden-the-laptop', engine: 'powershell', title: 'From one pass to eight, on Windows', minutes: 60,
  summary: 'Tomasz has copied the same laptop image for years. Close its open doors before the next colleague gets one, and prove it with an audit.',
  intro: 'It is Friday 29 January, 10:00. LF-WS-050 is a test laptop with the old image. The audit is a normal script: read it with Get-Content C:\\Tools\\lf-audit.ps1, and run it as often as you like.',
  world: () => {
    const w = windowsPc({
      host: 'LF-WS-050', user: 'LF-WS-050\\lfadmin', homeName: 'lfadmin', now: '2027-01-29 10:00:12',
      root: { Tools: folder({ 'lf-audit.ps1': file(auditScript, { time: '2027-01-29 08:30' }) }) },
      groups: { Administrators: ['LF-WS-050\\Administrator', 'LF-WS-050\\lfadmin', 'LANTERNFISH\\Domain Admins', 'LANTERNFISH\\Domain Users'], 'Backup Operators': [], 'Remote Desktop Users': [], Users: ['LANTERNFISH\\Domain Users'] },
      settings: { firewall: { Domain: false, Private: true, Public: true }, realtime: true, smb1: true, smbSigning: false, bitlocker: { on: false, percent: 0, protectors: [] }, address: { ip: '10.20.10.50', prefix: 24, gateway: '10.20.10.1', dns: '10.20.20.10', dhcp: true, mac: '02-42-0A-14-0A-32' } },
    });
    const lsa = itemAt(w, 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa')!;
    lsa.values = { LimitBlankPasswordUse: 1, NoLMHash: 1, RunAsPPL: 0 };
    itemAt(w, 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows')!.children = { WindowsUpdate: Object.assign(key({ DeferQualityUpdates: 0 }), { name: 'WindowsUpdate' }) };
    return w;
  },
  goals: [
    { id: 'before', text: 'Run the audit, and save the result as `C:\\Tools\\before.txt`', hints: ['A script is started with its path. A > sends the output into a file.', 'The script is C:\\Tools\\lf-audit.ps1.', 'Type `C:\\Tools\\lf-audit.ps1 > C:\\Tools\\before.txt` and then `Get-Content C:\\Tools\\before.txt`.'] },
    { id: 'firewall', text: 'Switch on the firewall in every profile', hints: ['Get-NetFirewallProfile shows the three profiles, and one of them is off.', 'Set-NetFirewallProfile changes them. It wants to know which, and -Enabled True.', 'Type `Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True`.'] },
    { id: 'old', text: 'Switch off two old habits: SMB 1, and asking everyone nearby for names (LLMNR)', hints: ['For SMB 1 there is Set-SmbServerConfiguration. LLMNR is a value in the registry: EnableMulticast, set to 0.', 'The registry key is HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient. It does not exist yet, so make it first with New-Item.', "Type `Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force`, then `New-Item 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient' -Force`, then `Set-ItemProperty 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient' EnableMulticast 0`."] },
    { id: 'lsa', text: 'Protect the process that holds passwords, LSASS, and make the change active', hints: ['The value is called RunAsPPL, in the key HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa.', 'Windows reads this value only when it starts.', 'Type `Set-ItemProperty HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa RunAsPPL 1` and then `Restart-Computer`.'] },
    { id: 'logging', text: 'Let PowerShell write down what it runs', hints: ['On Tuesday, event 4104 told you the whole story. On this image it would not exist.', 'The value is EnableScriptBlockLogging, set to 1, in HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging. New-Item -Force also makes the keys in between.', 'Type `New-Item HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging -Force` and then `Set-ItemProperty HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging EnableScriptBlockLogging 1`.'] },
    { id: 'admins', text: 'Take administrator rights away from everyone who should not have them', hints: ['Look who is in the local group Administrators.', 'Domain Users means every person in the company.', "Type `Get-LocalGroupMember Administrators` and then `Remove-LocalGroupMember Administrators -Member 'LANTERNFISH\\Domain Users'`."] },
    { id: 'disk', text: 'Encrypt the disk, with a recovery key', hints: ['The tool is BitLocker. The commands are Add-BitLockerKeyProtector and Enable-BitLocker.', 'First make the recovery password and write it down. Then switch the encryption on, opened by the chip in the laptop: -TpmProtector.', 'Type `Add-BitLockerKeyProtector C: -RecoveryPasswordProtector` and then `Enable-BitLocker C: -EncryptionMethod XtsAes256 -UsedSpaceOnly -TpmProtector -SkipHardwareTest`.'] },
    { id: 'after', text: 'Run the audit again, save it as `C:\\Tools\\after.txt`, and compare the two files', hints: ['If a line still says FAIL, go back to it.', 'Compare-Object shows the lines in which two texts differ.', 'Type `C:\\Tools\\lf-audit.ps1 > C:\\Tools\\after.txt` and then `Compare-Object (Get-Content C:\\Tools\\before.txt) (Get-Content C:\\Tools\\after.txt)`.'] },
  ],
  checks: {
    before: (r) => /\b1 of 8 checks passed/.test(text(r.world, 'C:\\Tools\\before.txt')),
    firewall: (r) => Object.values(r.world.settings.firewall).every(Boolean),
    old: (r) => !r.world.settings.smb1 && value(r.world, 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient', 'EnableMulticast') === 0,
    lsa: (r) => [1, 2].includes(Number(value(r.world, 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa', 'RunAsPPL'))) && !r.world.settings.pending.includes('lsa'),
    logging: (r) => value(r.world, 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging', 'EnableScriptBlockLogging') === 1,
    admins: (r) => !r.world.groups.Administrators!.includes('LANTERNFISH\\Domain Users') && r.world.groups.Administrators!.includes('LF-WS-050\\lfadmin'),
    disk: (r) => r.world.settings.bitlocker.on && r.world.settings.bitlocker.protectors.includes('RecoveryPassword') && r.world.settings.bitlocker.protectors.includes('Tpm'),
    after: (r) => /\b8 of 8 checks passed/.test(text(r.world, 'C:\\Tools\\after.txt')) && r.used.includes('Compare-Object') && /8 of 8/.test(r.out),
  },
  debrief: 'From 1 to 8. Now think of Tuesday again: without administrator rights, the pasted line could not have made a new account or wiped the log, and the passwords in memory would have been out of reach. Tomasz will put these settings into Group Policy, so that they reach every laptop within two hours, and not only this one.',
};

export default lab;
