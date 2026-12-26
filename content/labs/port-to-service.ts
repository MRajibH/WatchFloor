import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'port-to-service', engine: 'sort', mode: 'groups', title: 'Should this door face the internet?', minutes: 8,
  summary: 'A scan of the Lanternfish firewall lists ten open ports. Decide which may stay open to the whole world.',
  prompt: 'The question is not whether the service is useful. It is whether strangers need to reach it.',
  groups: [{ id: 'ok', label: 'May face the internet' }, { id: 'no', label: 'Keep it inside' }],
  passMark: 9,
  goals: [
    { id: 'all', text: 'Decide about all ten ports', hints: ['Think about who uses the service.', 'Customers need the website. Do they need the file server?', 'Choose a button for each port until the counter reaches 10.'] },
    { id: 'good', text: 'Get at least 9 right the first time', hints: ['Only four services here are made for strangers.', 'Remote control, files, databases, and directories stay inside.', 'Open: 443, 80, 25 on the mail server, and the VPN.'] },
  ],
  debrief: 'Every open port is a door that somebody has to guard. Closing one costs nothing, and removes a whole class of attacks. This is called reducing the attack surface.',
  items: [
    { id: 'a', text: 'Port 443, HTTPS, on the customer portal', answer: 'ok', why: 'Customers have to reach it. That is what it is for.' },
    { id: 'b', text: 'Port 80, HTTP, which only forwards visitors to HTTPS', answer: 'ok', why: 'Fine, as long as it does nothing else.' },
    { id: 'c', text: 'Port 3389, Remote Desktop, on a Windows server', answer: 'no', why: 'One of the most attacked services of all. Put it behind the VPN.' },
    { id: 'd', text: 'Port 445, SMB file sharing', answer: 'no', why: 'Made for the local network. On the internet it has been the way in for several global outbreaks.' },
    { id: 'e', text: 'Port 25, SMTP, on the mail server', answer: 'ok', why: 'Other mail servers have to deliver mail to you.' },
    { id: 'f', text: 'Port 3306, MySQL, the database behind the portal', answer: 'no', why: 'Only the web server needs to reach it.' },
    { id: 'g', text: 'Port 22, SSH, on every Linux server', answer: 'no', why: 'Secure when set up well, but nobody outside needs it. Reach it through the VPN.' },
    { id: 'h', text: 'Port 23, Telnet, on an old label printer', answer: 'no', why: 'It sends passwords in plain text. Switch it off, inside as well.' },
    { id: 'i', text: 'The VPN service that staff use from home', answer: 'ok', why: 'It must be reachable from anywhere. So keep it updated and protect it with MFA.' },
    { id: 'j', text: 'Port 389, LDAP, on the domain controller', answer: 'no', why: 'It answers questions about every user in the company. Strangers should not be able to ask.' },
  ],
};

export default lab;
