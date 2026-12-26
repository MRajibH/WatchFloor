/**
 * The whole course outline: 7 parts, 18 modules, 5 specialist tracks, 192 lessons.
 * A lesson is "ready" when its .mdx file exists. The rest show as planned.
 */

export type LessonPlan = { slug: string; title: string };

export type ModulePlan = {
  id: string;
  slug: string;
  number: number | null;
  part: number;
  title: string;
  /** What the learner can do afterwards. */
  outcome: string;
  hours: number;
  /** The piece of the company this module brings under protection. */
  asset: string;
  portfolio: { title: string; brief: string };
  lessons: LessonPlan[];
};

export type PartPlan = { number: number; title: string; summary: string };

export const parts: PartPlan[] = [
  { number: 1, title: 'Foundations', summary: 'Computers, networks, Linux, Windows, and Python, from zero.' },
  { number: 2, title: 'Security core', summary: 'The ideas every security job shares, and how cryptography works.' },
  { number: 3, title: 'Attack to understand', summary: 'Legal, contained attacks, each paired with how to spot and fix it.' },
  { number: 4, title: 'Defend: the SOC job', summary: 'Alerts, searches, detections, and incidents. The heart of the course.' },
  { number: 5, title: 'Modern systems', summary: 'Cloud, containers, AI, and the business side of risk.' },
  { number: 6, title: 'Get hired', summary: 'Your portfolio, interviews, and one full investigation.' },
  { number: 7, title: 'Go pro', summary: 'Pick a specialist track and go deeper.' },
];

const l = (slug: string, title: string): LessonPlan => ({ slug, title });

export const modules: ModulePlan[] = [
  {
    id: 'm00', slug: 'start-here', number: 0, part: 1, title: 'Start here', hours: 5, asset: 'Front desk',
    outcome: 'Handle a simple alert, know what is legal, and have a study plan that fits your life.',
    portfolio: { title: 'Study plan and ethics pledge', brief: 'Your start date, weekly hours, target role, and the rules you agree to work by.' },
    lessons: [
      l('first-alert', 'Your first alert'),
      l('the-people', 'What security people do all day'),
      l('one-breach', 'One breach, start to finish'),
      l('permission', 'Permission, the law, and you'),
      l('jobs-2027', 'Security jobs in 2027, honestly'),
      l('protect-yourself', 'Protect yourself, then plan your study'),
    ],
  },
  {
    id: 'm01', slug: 'computers', number: 1, part: 1, title: 'How computers work', hours: 12, asset: 'Staff laptops',
    outcome: 'Explain what happens inside a computer, spot an odd process, and lock down a file.',
    portfolio: { title: 'Safe lab build notes', brief: 'A diagram of your practice lab, how it is isolated, and what you would do differently next time.' },
    lessons: [
      l('power-button', 'From the power button to an app'),
      l('bits-and-text', 'Bits, hex, and hidden text'),
      l('operating-system', 'What an operating system does'),
      l('processes', 'Processes, memory, and services'),
      l('files-permissions', 'Files, folders, and permissions'),
      l('software-updates', 'How software is built and updated'),
      l('virtual-machines', 'Virtual machines and containers'),
      l('build-your-lab', 'Build your safe lab'),
    ],
  },
  {
    id: 'm02', slug: 'networks', number: 2, part: 1, title: 'Networks', hours: 20, asset: 'Core network',
    outcome: 'Follow a packet across a network and find suspicious traffic in a real-style capture.',
    portfolio: { title: 'Packet investigation', brief: 'A short report on one capture: what happened, how you know, and what should be done.' },
    lessons: [
      l('packet-journey', 'How a packet finds its way'),
      l('layers', 'Layers and envelopes'),
      l('addresses', 'MAC, IPv4, and IPv6 addresses'),
      l('subnetting', 'Subnetting without fear'),
      l('switches-arp', 'Switches, ARP, and VLANs'),
      l('routers-nat', 'Routers and NAT'),
      l('tcp-udp', 'TCP, UDP, and ports'),
      l('dns', "DNS, the internet's directory"),
      l('office-services', 'DHCP and the services in every office'),
      l('web-and-tls', 'What happens when you open a website'),
      l('wifi-vpn', 'Wi-Fi, VPNs, and working from anywhere'),
      l('reading-traffic', 'Reading real traffic'),
    ],
  },
  {
    id: 'm03', slug: 'linux', number: 3, part: 1, title: 'Linux', hours: 16, asset: 'Linux servers',
    outcome: 'Work confidently in a terminal, read server logs, and harden a Linux machine.',
    portfolio: { title: 'Hardening script', brief: 'A script that locks down a Linux server, with a before and after report.' },
    lessons: [
      l('shell', 'Meet the shell'),
      l('finding-things', 'Files and finding things'),
      l('text-tools', 'Text tools and pipes'),
      l('users-sudo', 'Users, groups, and sudo'),
      l('services', 'Processes and services'),
      l('network-commands', 'Networking from the command line'),
      l('logs', 'Logs, and what normal looks like'),
      l('bash', 'Bash scripts that save you time'),
      l('hardening', 'Harden a Linux server'),
    ],
  },
  {
    id: 'm04', slug: 'windows', number: 4, part: 1, title: 'Windows and Active Directory', hours: 16, asset: 'Domain controller',
    outcome: 'Read Windows event logs, explain how sign-in works, and run a small domain at home.',
    portfolio: { title: 'Home domain build notes', brief: 'How you built a small Windows domain, and the policies you set to protect it.' },
    lessons: [
      l('inside-windows', 'Windows from the inside'),
      l('powershell', 'PowerShell essentials'),
      l('accounts-permissions', 'Accounts and permissions'),
      l('event-logs', 'The event logs that matter'),
      l('active-directory', 'Active Directory and Group Policy'),
      l('kerberos-ntlm', 'Kerberos and NTLM, step by step'),
      l('entra-id', 'Entra ID and hybrid sign-in'),
      l('hardening-windows', 'Harden Windows'),
      l('home-domain', 'Build a small domain at home'),
    ],
  },
  {
    id: 'm05', slug: 'python', number: 5, part: 1, title: 'Python for security', hours: 22, asset: 'Automation box',
    outcome: 'Write small tools that read logs and find attacks, and check code that an AI wrote.',
    portfolio: { title: 'Log analyser on GitHub', brief: 'A tested Python tool that reads a sign-in log and reports likely password attacks.' },
    lessons: [
      l('first-program', 'Your first program'),
      l('decisions-loops', 'Decisions and loops'),
      l('data-types', 'Lists, dictionaries, and sets'),
      l('functions', 'Functions, modules, and errors'),
      l('reading-logs', 'Reading log files with Python'),
      l('regex', 'Finding patterns with regex'),
      l('apis', 'Talking to web APIs'),
      l('log-analyser', 'Project: a log analyser'),
      l('git-github', 'Git and GitHub'),
      l('checking-ai-code', 'Checking code an AI wrote'),
    ],
  },
  {
    id: 'm06', slug: 'security-core', number: 6, part: 2, title: 'Security fundamentals', hours: 18, asset: 'Security office',
    outcome: 'Describe threats and controls the way professionals do, and decide what to patch first.',
    portfolio: { title: 'Vulnerability priority memo', brief: 'One page that ranks a list of real-style vulnerabilities and defends the order.' },
    lessons: [
      l('risk-and-controls', 'Risk, threats, and controls'),
      l('threat-actors', 'Who attacks, and why'),
      l('social-engineering', 'Phishing, phone calls, and fake voices'),
      l('malware-behaviour', 'How malware behaves'),
      l('vulnerabilities', 'CVE, CVSS, EPSS, and KEV'),
      l('identity', 'Identity, MFA, and passkeys'),
      l('zero-trust', 'Zero trust and layered defence'),
      l('data-and-backups', 'Protecting data and backups'),
      l('physical-and-change', 'Physical security and change control'),
      l('attack-framework', 'MITRE ATT&CK, a shared language'),
    ],
  },
  {
    id: 'm07', slug: 'cryptography', number: 7, part: 2, title: 'Cryptography in practice', hours: 12, asset: 'Key vault',
    outcome: 'Choose the right cryptographic tool, read a certificate, and plan for quantum computers.',
    portfolio: { title: 'TLS audit', brief: 'A review of one server you own: its certificate, its settings, and what to fix.' },
    lessons: [
      l('symmetric', 'One shared key'),
      l('hashing', 'Hashing and storing passwords'),
      l('public-keys', 'Two keys: public and private'),
      l('certificates', 'Signatures and certificates'),
      l('tls-13', 'TLS 1.3, message by message'),
      l('how-crypto-fails', 'How cryptography fails in real life'),
      l('post-quantum', 'Getting ready for quantum computers'),
    ],
  },
  {
    id: 'm08', slug: 'web-security', number: 8, part: 3, title: 'Web security', hours: 24, asset: 'Customer portal',
    outcome: 'Find, explain, fix, and retest the most common web application flaws.',
    portfolio: { title: 'Web test report', brief: 'A professional report on a practice web application, with evidence and fixes.' },
    lessons: [
      l('how-web-apps-work', 'How web applications work'),
      l('intercepting', 'Watching and changing requests'),
      l('access-control', 'Broken access control'),
      l('misconfiguration', 'Security misconfiguration'),
      l('supply-chain', 'Software supply chain failures'),
      l('crypto-and-integrity', 'Cryptographic and integrity failures'),
      l('sql-injection', 'SQL injection'),
      l('xss-and-commands', 'Cross-site scripting and command injection'),
      l('insecure-design', 'Insecure design and threat modelling'),
      l('authentication', 'Authentication failures'),
      l('logging-and-errors', 'Logging, alerting, and error handling'),
      l('api-security', 'API security'),
    ],
  },
  {
    id: 'm09', slug: 'system-attacks', number: 9, part: 3, title: 'Network and system attacks', hours: 20, asset: 'Internet edge',
    outcome: 'Run a small, permitted penetration test from the scope agreement to the final report.',
    portfolio: { title: 'Penetration test report', brief: 'A full report on your own practice range, written for managers and engineers.' },
    lessons: [
      l('scope-and-rules', 'Scope and rules of engagement'),
      l('recon', 'Finding out what is exposed'),
      l('scanning', 'Scanning and listing services'),
      l('vulnerability-checks', 'Checking for vulnerabilities'),
      l('exploitation', 'Exploitation in a safe range'),
      l('passwords', 'Password attacks and how to stop them'),
      l('privilege-escalation', 'From normal user to administrator'),
      l('ad-attack-paths', 'Active Directory attack paths'),
      l('pentest-report', 'Writing the report'),
    ],
  },
  {
    id: 'm10', slug: 'soc', number: 10, part: 4, title: 'The SOC and SIEM', hours: 22, asset: 'Watch floor',
    outcome: 'Work an alert queue: search the logs, decide what is real, and hand over clearly.',
    portfolio: { title: 'Five triage write-ups', brief: 'Five alerts, each with your evidence, your decision, and your reasoning.' },
    lessons: [
      l('inside-a-soc', 'Inside a SOC'),
      l('log-sources', 'What each log can and cannot see'),
      l('how-a-siem-works', 'How a SIEM works'),
      l('kql-basics', 'KQL: asking logs a question'),
      l('kql-counting', 'KQL: counting, joining, and time'),
      l('spl-and-esql', 'The same search in Splunk and Elastic'),
      l('edr', 'EDR and process trees'),
      l('triage-method', 'A triage method that holds up'),
      l('phishing-analysis', 'Phishing analysis, end to end'),
      l('tickets', 'Tickets, handovers, and escalation'),
    ],
  },
  {
    id: 'm11', slug: 'detection', number: 11, part: 4, title: 'Detection and hunting', hours: 18, asset: 'Sensors',
    outcome: 'Turn attacker behaviour into tested detection rules, and hunt for what the rules miss.',
    portfolio: { title: 'Detection repository', brief: 'Eight tested detection rules, mapped to ATT&CK and checked automatically.' },
    lessons: [
      l('behaviour-to-detection', 'From behaviour to detection'),
      l('sigma', 'Writing Sigma rules'),
      l('tuning', 'Tuning out the noise'),
      l('detection-as-code', 'Detection as code'),
      l('threat-intel', 'Using threat intelligence'),
      l('hunting', 'Threat hunting with a question'),
      l('zeek-suricata', 'Network detection with Zeek and Suricata'),
      l('automation-and-ai', 'Automation, AI agents, and checking both'),
    ],
  },
  {
    id: 'm12', slug: 'incident-response', number: 12, part: 4, title: 'Incident response and forensics', hours: 20, asset: 'Evidence room',
    outcome: 'Lead the first hour of an incident, protect the evidence, and explain what happened.',
    portfolio: { title: 'Incident report', brief: 'A complete report: timeline, cause, impact, and what must change.' },
    lessons: [
      l('ir-lifecycle', 'The incident response lifecycle'),
      l('first-hour', 'The first hour'),
      l('evidence', 'Evidence you can trust'),
      l('windows-traces', 'Traces on Windows'),
      l('linux-cloud-traces', 'Traces on Linux and in the cloud'),
      l('memory', 'What memory remembers'),
      l('malware-triage', 'Safe malware triage'),
      l('ransomware', 'Ransomware, hour by hour'),
      l('incident-report', 'Writing the incident report'),
    ],
  },
  {
    id: 'm13', slug: 'cloud', number: 13, part: 5, title: 'Cloud, containers, and secure delivery', hours: 22, asset: 'Cloud account',
    outcome: 'Find risky cloud access, protect containers, and add security checks to a build pipeline.',
    portfolio: { title: 'Secured pipeline', brief: 'A repository whose build stops when it finds a leaked secret or a risky setting.' },
    lessons: [
      l('shared-responsibility', 'Who protects what in the cloud'),
      l('cloud-access', 'Cloud access control'),
      l('exposure', 'Accidental exposure'),
      l('cloud-logs', 'Reading cloud logs'),
      l('cloud-attack-paths', 'Cloud attack paths'),
      l('containers', 'Container security'),
      l('kubernetes', 'Kubernetes security'),
      l('infrastructure-as-code', 'Infrastructure as code'),
      l('secure-pipelines', 'Secure build pipelines'),
      l('secrets', 'Secrets and machine identities'),
    ],
  },
  {
    id: 'm14', slug: 'ai-security', number: 14, part: 5, title: 'AI security', hours: 16, asset: 'AI assistant',
    outcome: 'Test and protect AI applications, and use AI at work without trusting it blindly.',
    portfolio: { title: 'AI application test report', brief: 'What you tried against a practice AI agent, what worked, and how to limit the damage.' },
    lessons: [
      l('how-ai-works', 'How language models and agents work'),
      l('prompt-injection', 'Prompt injection'),
      l('data-leaks', 'Data leaks and shadow AI'),
      l('agent-permissions', 'Agents with too much power'),
      l('ai-supply-chain', 'Models, plugins, and MCP servers'),
      l('ai-powered-attacks', 'Attacks that use AI'),
      l('ai-at-work', 'Using AI safely in security work'),
      l('testing-governance', 'Testing and governing AI'),
    ],
  },
  {
    id: 'm15', slug: 'governance', number: 15, part: 5, title: 'Governance, risk, and compliance', hours: 14, asset: 'Board room',
    outcome: 'Measure risk, prepare for an audit, and explain security to people who run the business.',
    portfolio: { title: 'Risk register and board brief', brief: 'A small risk register and a one-page brief a director could act on.' },
    lessons: [
      l('risk-language', 'The language of risk'),
      l('risk-assessment', 'Assessing a risk'),
      l('frameworks', 'Frameworks: CSF, ISO 27001, and CIS'),
      l('policies', 'Policies people can follow'),
      l('laws', 'Laws and rules that shape the work'),
      l('suppliers', 'Supplier risk'),
      l('audits', 'Audits and evidence'),
      l('explaining-risk', 'Explaining risk to managers'),
    ],
  },
  {
    id: 'm16', slug: 'career', number: 16, part: 6, title: 'Career launch', hours: 14, asset: 'Staff badge',
    outcome: 'Apply with a portfolio, a clear CV, and practised answers.',
    portfolio: { title: 'CV and finished portfolio', brief: 'A one-page CV that links to evidence for every claim.' },
    lessons: [
      l('job-posts', 'Reading a job post'),
      l('certificates', 'Certificates worth paying for'),
      l('cv', 'A CV that shows evidence'),
      l('github-portfolio', 'Your GitHub portfolio'),
      l('community', 'LinkedIn and community'),
      l('experience', 'Getting experience without a job'),
      l('technical-interviews', 'Technical interviews'),
      l('behavioural-interviews', 'Behavioural interviews'),
      l('ninety-days', 'Your 90-day search plan'),
    ],
  },
  {
    id: 'm17', slug: 'capstone', number: 17, part: 6, title: 'Capstone: the Lanternfish intrusion', hours: 20, asset: 'Whole company',
    outcome: 'Investigate a full attack on the company alone, from first alert to final report.',
    portfolio: { title: 'Complete case file', brief: 'Alerts, evidence, timeline, containment decisions, and a report for the board.' },
    lessons: [
      l('detect', 'Stage 1: detect'),
      l('investigate', 'Stage 2: investigate'),
      l('contain', 'Stage 3: contain'),
      l('recover', 'Stage 4: recover'),
      l('report', 'Stage 5: report'),
      l('improve', 'Stage 6: improve'),
    ],
  },
  {
    id: 't01', slug: 'track-soc', number: null, part: 7, title: 'Track: SOC and detection', hours: 24, asset: 'Detection team',
    outcome: 'Handle hard cases alone and improve how a SOC works.',
    portfolio: { title: 'Purple team exercise', brief: 'One attack technique, tested, detected, tuned, and written up.' },
    lessons: [
      l('advanced-kql', 'Advanced KQL and correlation'),
      l('endpoint-investigation', 'Deep endpoint investigation'),
      l('network-forensics', 'Network forensics'),
      l('identity-attacks', 'Identity attacks in the cloud'),
      l('malware-analysis', 'Reading what malware does'),
      l('hunt-programme', 'Building a hunting programme'),
      l('purple-teaming', 'Purple teaming'),
      l('running-a-shift', 'Running a shift'),
    ],
  },
  {
    id: 't02', slug: 'track-pentest', number: null, part: 7, title: 'Track: penetration testing', hours: 20, asset: 'Red team',
    outcome: 'Test larger permitted targets and prepare for practical exams.',
    portfolio: { title: 'Chained attack report', brief: 'Several small flaws joined into one serious finding, in your own lab.' },
    lessons: [
      l('method', 'A method for bigger targets'),
      l('advanced-web', 'Advanced web testing'),
      l('advanced-api', 'Testing APIs in depth'),
      l('ad-in-depth', 'Active Directory in depth'),
      l('cloud-testing', 'Testing cloud environments'),
      l('retesting', 'Retesting and working with developers'),
      l('practical-exams', 'Preparing for practical exams'),
    ],
  },
  {
    id: 't03', slug: 'track-cloud', number: null, part: 7, title: 'Track: cloud security', hours: 20, asset: 'Cloud team',
    outcome: 'Design and check secure cloud environments.',
    portfolio: { title: 'Secure landing zone', brief: 'A small cloud environment as code, with guardrails and logging.' },
    lessons: [
      l('landing-zones', 'Secure landing zones'),
      l('identity-design', 'Designing cloud identity'),
      l('network-design', 'Private networks in the cloud'),
      l('cloud-detection', 'Detection in the cloud'),
      l('container-platforms', 'Securing container platforms'),
      l('guardrails', 'Policy as code'),
      l('cloud-incidents', 'Cloud incident response'),
    ],
  },
  {
    id: 't04', slug: 'track-grc', number: null, part: 7, title: 'Track: governance and risk', hours: 12, asset: 'Risk team',
    outcome: 'Run a risk programme and guide a company through an audit.',
    portfolio: { title: 'Audit-ready evidence pack', brief: 'Controls, owners, and evidence for a small company.' },
    lessons: [
      l('risk-programme', 'Running a risk programme'),
      l('iso-27001', 'ISO 27001 in practice'),
      l('measuring-risk', 'Putting numbers on risk'),
      l('supplier-programme', 'A supplier security programme'),
      l('board-reporting', 'Reporting to a board'),
    ],
  },
  {
    id: 't05', slug: 'track-ai', number: null, part: 7, title: 'Track: AI security', hours: 14, asset: 'AI safety team',
    outcome: 'Test AI systems in depth and design safer agents.',
    portfolio: { title: 'AI red team exercise', brief: 'A structured test of an AI agent, with measured results.' },
    lessons: [
      l('ai-red-teaming', 'Red teaming AI systems'),
      l('safer-agents', 'Designing safer agents'),
      l('measuring-ai', 'Measuring AI behaviour'),
      l('ai-in-the-soc', 'Running AI in a SOC'),
      l('ai-governance', 'AI governance in depth'),
    ],
  },
];

/** Parts 1 to 6 plus the SOC track. */
export const jobReadyModuleIds = [...modules.filter((m) => m.part <= 6).map((m) => m.id), 't01'];
