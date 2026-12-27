import { file, lookup } from '../../src/lib/engines/shell/fs.ts';
import type { World } from '../../src/lib/engines/shell/types.ts';
import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

export const auditScript = `#!/bin/bash
# lf-audit: eight checks for a Lanternfish web server.
# It only looks. It never changes anything.

passed=0
total=0
ssh=/etc/ssh/sshd_config

report() {
  total=$((total + 1))
  if [ "$1" = "yes" ]; then
    passed=$((passed + 1))
    echo "PASS  $2"
  else
    echo "FAIL  $2"
  fi
}

if [ "$EUID" -ne 0 ]; then
  echo "Please run this with sudo." >&2
  exit 1
fi

ok=no; grep -qE '^PermitRootLogin no' "$ssh" && ok=yes
report "$ok" "root cannot sign in over SSH"

ok=no; grep -qE '^PasswordAuthentication no' "$ssh" && ok=yes
report "$ok" "SSH accepts keys only, no passwords"

ok=no; ufw status | grep -q "Status: active" && ok=yes
report "$ok" "the firewall is on"

ok=no; ufw status | grep -E '^22' | grep -q 'Anywhere' || ok=yes
[ "$(ufw status | grep -cE '^22')" -gt 0 ] || ok=no
report "$ok" "SSH is open only for the office and the VPN"

ok=no; [ "$(apt list --upgradable 2>/dev/null | grep -c upgradable)" -eq 0 ] && ok=yes
report "$ok" "no security update is waiting"

ok=no; systemctl is-active telnetd > /dev/null 2>&1 || ok=yes
report "$ok" "no old, unencrypted remote access"

ok=no; [ -z "$(find /var/www -name '.env' -perm -004)" ] && ok=yes
report "$ok" "the website's passwords are not readable by everyone"

ok=no; [ "$(getent group sudo | cut -d: -f4)" = "t.zielinski,trainee" ] && ok=yes
report "$ok" "only approved administrators"

echo
echo "$passed of $total checks passed"
[ "$passed" -eq "$total" ]
`;

const conf = (w: World) => { const f = lookup({ ...w, user: 'root' }, '/etc/ssh/sshd_config'); return 'node' in f && f.node.type === 'file' ? f.node.content : ''; };
const ssh = (w: World) => w.services?.find((s) => s.name === 'ssh');

const lab: TerminalLab = {
  id: 'harden-the-server', engine: 'terminal', title: 'From one pass to eight', minutes: 60,
  summary: 'LF-WEB-01 is clean again. Now close the doors that were open that night. An audit script tells you where you stand, before and after.',
  intro: 'Run sudo lf-audit first. It is a normal Bash script, so you can read it with cat /usr/local/bin/lf-audit. Fix one point at a time, and run it again as often as you like.',
  world: () => webWorld({
    date: 'Mon Jan 25 10:15:40 2027',
    services: [{ name: 'telnetd', about: 'Telnet server for old equipment', active: true, enabled: true, since: 'Mon 2027-01-11 08:01:12 UTC', unit: '/usr/lib/systemd/system/telnetd.service', pkg: 'telnetd', procs: [{ pid: 688, ppid: 1, user: 'root', cpu: 0, mem: 0.1, start: 'Jan11', command: '/usr/sbin/telnetd -F' }], sockets: [{ proto: 'tcp', state: 'LISTEN', local: '0.0.0.0:23', peer: '0.0.0.0:*', process: 'users:(("telnetd",pid=688))' }] }],
    tune: (w) => {
      const root = { ...w, user: 'root' };
      const at = lookup(root, '/usr/local/bin');
      if ('node' in at && at.node.type === 'dir') at.node.children['lf-audit'] = file(auditScript, { mode: 0o755, time: 'Jan 25 09:00' });
      const group = lookup(root, '/etc/group');
      if ('node' in group && group.node.type === 'file') group.node.content = group.node.content.replace(/^sudo:.*$/m, 'sudo:x:27:t.zielinski,trainee');
      w.packages!.telnetd = { version: '0.17+2.5-3', about: 'old, unencrypted remote access' };
      // The night's guest has been removed.
      const guest = w.services!.find((s) => s.name === 'telemetry-helper')!;
      w.procs = w.procs.filter((p) => p.pid !== guest.procs[0]!.pid);
      w.services = w.services!.filter((s) => s !== guest);
    },
  }),
  goals: [
    { id: 'before', text: 'Run the audit and save the result as `before.txt`', hints: ['It needs administrator rights, and > saves the output.', 'The command is lf-audit, with sudo in front.', 'Type `sudo lf-audit > before.txt` and then `cat before.txt`.'] },
    { id: 'config', text: 'Change the SSH settings: `PermitRootLogin no` and `PasswordAuthentication no`', hints: ['sed -i changes a file in place: s/old/new/. The file belongs to root.', 'The file is /etc/ssh/sshd_config. Keep a copy before you change it.', "Type `sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak`, then `sudo sed -i 's/^PermitRootLogin .*/PermitRootLogin no/' /etc/ssh/sshd_config`, then `sudo sed -i 's/^PasswordAuthentication .*/PasswordAuthentication no/' /etc/ssh/sshd_config`."] },
    { id: 'apply', text: 'Test the new settings, and then make SSH use them', hints: ['A mistake in this file can lock you out, so test first.', 'sshd -t tests, and systemctl restart applies.', 'Type `sudo sshd -t` and then `sudo systemctl restart ssh`.'] },
    { id: 'firewall', text: 'Switch on the firewall: web for everyone, SSH only from `10.20.0.0/16`', hints: ['Add the rules first, and switch it on afterwards. Otherwise you lock yourself out.', 'Rules look like: ufw allow 443/tcp, or: ufw allow from NETWORK to any port 22.', 'Type `sudo ufw allow 80/tcp`, `sudo ufw allow 443/tcp`, `sudo ufw allow from 10.20.0.0/16 to any port 22`, and then `sudo ufw enable`.'] },
    { id: 'updates', text: 'Install all waiting updates', hints: ['Two steps: fetch the list, then install.', 'The tool is apt, and it needs sudo.', 'Type `sudo apt update` and then `sudo apt upgrade -y`.'] },
    { id: 'telnet', text: 'Remove the old remote access that sends passwords in plain text', hints: ['Look at the services, or at port 23.', 'Software you do not need is best removed, not only stopped.', 'Type `sudo apt remove telnetd`.'] },
    { id: 'env', text: 'Close the file with the website’s database password to everyone but its owner', hints: ['Find it: sudo find /var/www -name ".env"', 'Only the owner should read and write: 600.', 'Type `sudo chmod 600 /var/www/portal/.env`.'] },
    { id: 'after', text: 'Run the audit again, save it as `after.txt`, and compare the two', hints: ['diff shows the lines in which two files differ.', 'If something still says FAIL, read its line and go back.', 'Type `sudo lf-audit > after.txt` and then `diff before.txt after.txt`.'] },
  ],
  checks: {
    before: (r) => { const f = lookup(r.world, `${r.world.home}/before.txt`); return 'node' in f && f.node.type === 'file' && /1 of 8 checks passed/.test(f.node.content); },
    config: (r) => /^PermitRootLogin no$/m.test(conf(r.world)) && /^PasswordAuthentication no$/m.test(conf(r.world)),
    apply: (r) => /^PermitRootLogin no$/m.test(ssh(r.world)?.loaded ?? '') && /^PasswordAuthentication no$/m.test(ssh(r.world)?.loaded ?? ''),
    firewall: (r) => { const f = r.world.firewall; return Boolean(f?.on) && f!.rules.some((x) => x.to.startsWith('443')) && f!.rules.some((x) => x.to.startsWith('22') && x.from === '10.20.0.0/16') && !f!.rules.some((x) => x.to.startsWith('22') && x.from === 'Anywhere'); },
    updates: (r) => Object.values(r.world.packages ?? {}).every((p) => !p.next),
    telnet: (r) => !r.world.sockets.some((s) => s.local.endsWith(':23')) && !r.world.packages?.telnetd,
    env: (r) => { const f = lookup({ ...r.world, user: 'root' }, '/var/www/portal/.env'); return 'node' in f && (f.node.mode & 0o077) === 0; },
    after: (r) => r.argv[0] === 'diff' && /> 8 of 8 checks passed/.test(r.out),
  },
  debrief: 'From 1 to 8. The attack of 22 January would now fail at the first step: the firewall does not even answer strangers on port 22, and a guessed password is useless without a key. Save the two audit results and your commands. Together they are the portfolio piece for this module.',
};

export default lab;
