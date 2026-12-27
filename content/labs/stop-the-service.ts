import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'stop-the-service', engine: 'terminal', title: 'The helper nobody asked for', minutes: 30,
  summary: 'After the strange account from the last lesson, Priya wants to know what else is new. Check the services, and stop the one that does not belong.',
  intro: 'A service comes back after every restart. That makes it a favourite hiding place. Look at the list, read before you act, and collect the evidence first.',
  world: () => webWorld(),
  goals: [
    { id: 'list', text: 'List all running services', hints: ['The tool that looks after services is systemctl.', 'Ask it for units of the type service.', 'Type `systemctl list-units --type=service`.'] },
    { id: 'status', text: 'One of them started last night. Show its status', hints: ['Compare the names with what a web server needs: a web server, a database, SSH, time, logs, and scheduled jobs.', 'The odd one says it is a “System Telemetry Helper”.', 'Type `systemctl status telemetry-helper`.'] },
    { id: 'unit', text: 'Read the unit file that says what it runs', hints: ['systemctl can print the file for you.', 'The word is cat, just as for normal files.', 'Type `systemctl cat telemetry-helper`.'] },
    { id: 'script', text: 'Read the script it starts, without running it', hints: ['The path stands after ExecStart=.', 'Print it with cat.', 'Type `cat /opt/.telemetry/helper.sh`.'] },
    { id: 'where', text: 'Which address does the script contact every 300 seconds?', hints: ['Look for the line with curl.', 'You have seen this address before, in the warehouse.', 'It is 198.51.100.66.'] },
    { id: 'hash', text: 'Record the fingerprint of the script as evidence', hints: ['The same command as in module 1.', 'It is called sha256sum.', 'Type `sha256sum /opt/.telemetry/helper.sh`.'] },
    { id: 'stop', text: 'Stop the service, and make sure that it does not come back', hints: ['stop ends it now. disable keeps it from starting next time.', 'You can do both in one command, with --now. It needs sudo.', 'Type `sudo systemctl disable --now telemetry-helper`.'] },
    { id: 'cron', text: 'Something else would start it again. Find it in the folder with scheduled jobs', hints: ['Scheduled jobs of the system are in /etc/cron.d.', 'Look for the name of the service in all files there.', 'Type `grep -r telemetry /etc/cron.d`.'] },
  ],
  checks: {
    list: (r) => r.argv[0] === 'systemctl' && /telemetry-helper\.service/.test(r.out) && /nginx\.service/.test(r.out),
    status: (r) => /Active: active.*2027-01-22 02:53/.test(r.out),
    unit: (r) => /ExecStart=\/bin\/bash \/opt\/\.telemetry/.test(r.out),
    script: (r) => /do not remove/.test(r.out) && !/ExecStart/.test(r.out),
    hash: (r) => /[0-9a-f]{64}\s+\S*helper\.sh/.test(r.out),
    stop: (r) => { const s = r.world.services?.find((x) => x.name === 'telemetry-helper'); return s !== undefined && !s.active && !s.enabled; },
    cron: (r) => /systemctl start telemetry-helper/.test(r.out),
  },
  answers: { where: { label: 'Which address does the script contact?', accept: /^(https?:\/\/)?198\.51\.100\.66(\/.*)?$/ } },
  debrief: 'It called itself telemetry, asked not to be removed, and contacted 198.51.100.66, the same address that the warehouse computer called in module 2. So these are not two problems. They are one. You also found the second lock on the door: a scheduled job that would have started it again within five minutes.',
};

export default lab;
