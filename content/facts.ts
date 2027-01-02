/**
 * Every fact that can go out of date lives here, once.
 * Lessons show them with <Fact id="..."/> or {{id}}, so an update here
 * updates the whole course. The build warns when `reviewBy` has passed.
 */
export type Fact = {
  value: string;
  what: string;
  source: string;
  url: string;
  checked: string;
  reviewBy: string;
};

const from = (source: string, url: string, reviewBy = '2027-06-30', checked = '2026-12-26') => ({ source, url, checked, reviewBy });

const secplus = from('CompTIA, Security+ V8 page', 'https://www.comptia.org/en/certifications/security/v8/');
const aka = from('AKA Security, entry-level hiring study, October 2026', 'https://akasecurity.io/research/entry-level-security-hiring/paper/', '2027-10-31');
const isc2 = from('ISC2, 2026 Cybersecurity Workforce Study', 'https://www.isc2.org/insights/2026/12/2026-isc2-cybersecurity-workforce-study', '2027-12-31');
const dbir = from('Verizon, 2026 Data Breach Investigations Report news release', 'https://www.verizon.com/about/news/breach-industry-wide-dbir-finds', '2027-06-15');
const attack = from('MITRE ATT&CK, updates page', 'https://attack.mitre.org/resources/updates/', '2027-05-15');

const today = '2027-01-02';
const epss = from('FIRST, EPSS data interface, scores of 1 January 2027', 'https://api.first.org/data/v1/epss', '2027-07-01', today);
const kev = from('CISA, Known Exploited Vulnerabilities, catalogue file of 31 December 2026', 'https://github.com/cisagov/kev-data', '2027-07-01', today);
const ic3 = from('FBI, Internet Crime Report 2025', 'https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf', '2027-05-31', today);
const fido = from('FIDO Alliance, State of Passkeys 2026', 'https://fidoalliance.org/fido-alliance-reports-accelerating-global-passkey-adoption-on-world-passkey-day-2026/', '2027-06-15', today);
const bod = from('CISA, bulletin on BOD 26-04', 'https://content.govdelivery.com/accounts/USDHSCISA/bulletins/41b445a', '2027-12-31', today);

const nist = from('NIST, Cryptographic Algorithm Transition Timelines, 30 December 2026', 'https://csrc.nist.gov/projects/crypto-transitions/timelines', '2027-04-01', today);
const cab = from('CA/Browser Forum, Baseline Requirements, section 6.3.2', 'https://cabforum.org/working-groups/server/baseline-requirements/requirements/', '2027-03-15', today);
const le = from("Let's Encrypt, upcoming features", 'https://letsencrypt.org/upcoming-features/', '2027-02-10', today);
const owaspPw = from('OWASP, Password Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', '2027-12-31', today);

export const facts = {
  'secplus.code': { value: 'SY0-801', what: 'Current Security+ exam', ...secplus },
  'secplus.launched': { value: '17 November 2026', what: 'Launch date of the current Security+ exam', ...secplus },
  'secplus.questions': { value: '90', what: 'Maximum number of questions in Security+', ...secplus },
  'secplus.minutes': { value: '90 minutes', what: 'Length of the Security+ exam', ...secplus },
  'secplus.pass': { value: '750 out of 900', what: 'Security+ passing score, on a scale that starts at 100', ...secplus },
  'secplus.old': {
    value: 'SY0-701', what: 'Previous Security+ exam',
    ...from('Decryption Digest, citing CompTIA', 'https://www.decryptiondigest.com/blog/security-plus-sy0-701-retirement-june-11-2027-what-holders-need-to-know', '2027-06-11'),
  },
  'secplus.oldEnds': {
    value: '11 June 2027', what: 'Last day of the previous Security+ exam in English',
    ...from('Decryption Digest, citing CompTIA', 'https://www.decryptiondigest.com/blog/security-plus-sy0-701-retirement-june-11-2027-what-holders-need-to-know', '2027-06-11'),
  },
  'ccna.v2': {
    value: '3 February 2027', what: 'Start date of CCNA v2.0',
    ...from('Cisco, CCNA page', 'https://www.cisco.com/go/ccna', '2027-08-31'),
  },
  'cc.closed': {
    value: 'May 2026', what: 'When ISC2 closed its free entry-certificate programme to new people',
    ...from('ISC2, One Million Certified in Cybersecurity', 'https://www.isc2.org/Insights/2026/04/one-million-certified-cyber-conclusion', '2027-12-31'),
  },
  'attack.version': { value: 'v20.2', what: 'Current version of MITRE ATT&CK', ...attack },
  'attack.tactics': {
    value: '15', what: 'Number of Enterprise tactics in ATT&CK',
    ...from('MITRE ATT&CK, Enterprise tactics', 'https://attack.mitre.org/tactics/enterprise/', '2027-05-15'),
  },
  'attack.techniques': { value: '227', what: 'Number of Enterprise techniques in ATT&CK, without the sub-techniques', ...from('MITRE ATT&CK, updates of October 2026', 'https://attack.mitre.org/resources/updates/updates-october-2026/', '2027-05-15', today) },
  'epss.all': { value: 'about 437,000', what: 'Number of published flaws that have an EPSS score', ...epss },
  'epss.half': { value: 'about 1%', what: 'Share of these flaws with an EPSS score above 50%', ...epss },
  'kev.all': { value: '1,883', what: 'Number of flaws on the KEV list', ...kev },
  'kev.year': { value: '399', what: 'Number of flaws added to the KEV list in 2026', ...kev },
  'kev.ransom': { value: '366', what: 'Number of flaws on the KEV list that are known to be used for ransomware', ...kev },
  'bod.name': { value: 'BOD 26-04', what: 'US directive on which security updates come first, since June 2026', ...bod },
  'bod.now': { value: '1%', what: 'Share of findings that fell into the 3-day group at one large US agency', ...from('Tenable, questions and answers on BOD 26-04', 'https://www.tenable.com/blog/cisa-bod-26-04-FAQ-vulnerability-remediation-impact', '2027-12-31', today) },
  'bod.wait': { value: 'over 60%', what: 'Share of findings that could wait for the next upgrade at the same agency', ...from('Tenable, questions and answers on BOD 26-04', 'https://www.tenable.com/blog/cisa-bod-26-04-FAQ-vulnerability-remediation-impact', '2027-12-31', today) },
  'dbir.days': { value: '43 days', what: 'Median time in 2025 until a known exploited flaw was completely fixed', ...from('Tenable, citing the Verizon 2026 Data Breach Investigations Report', 'https://www.tenable.com/blog/cisa-bod-26-04-FAQ-vulnerability-remediation-impact', '2027-06-15', today) },
  'nvd.growth': { value: '263%', what: 'Growth in the number of reported flaws between 2020 and 2025', ...from('NIST, NVD operations update of April 2026', 'https://www.nist.gov/news-events/news/2026/04/nist-updates-nvd-operations-address-record-cve-growth', '2027-06-30', today) },
  'ic3.total': { value: '20.9 billion dollars', what: 'Losses through internet crime reported to the FBI for 2025', ...ic3 },
  'ic3.bec': { value: '3 billion dollars', what: 'Part of these losses that came from business email compromise', ...ic3 },
  'pqc.date': { value: '30 December 2026', what: 'Date of the NIST schedule for replacing older public-key methods', ...nist },
  'pqc.small': { value: 'the end of 2027', what: 'Until when NIST allows new use of elliptic curves below 384 bits, such as P-256 and Ed25519', ...nist },
  'pqc.large': { value: 'the end of 2028', what: 'Until when RSA from 2048 bits, P-384, and P-521 are acceptable to NIST without remark', ...nist },
  'pqc.end': { value: 'the end of 2032', what: 'Planned end of all older public-key methods at NIST', ...nist },
  'pqc.traffic': { value: '73%', what: 'Share of connections from people to Cloudflare that used a post-quantum key exchange at the end of 2026', ...from('Cloudflare, Radar Year in Review 2026', 'https://blog.cloudflare.com/radar-2026-year-in-review/', '2027-12-15', today) },
  'chrome.p256': { value: '15 March 2027', what: 'Day on which Chrome stops trusting issuing authorities with a P-256 key', ...from('Google, Keeping HTTPS connections safe in Chrome', 'https://blog.google/security/keeping-https-connections-safe-in-chrome/', '2027-03-15', today) },
  'windows.p256': { value: '23 February 2027', what: 'Day on which Windows removes its trust in P-256 root certificates', ...from('Microsoft Trusted Root Program, announcements', 'https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md', '2027-03-15', today) },
  'cert.before': { value: '200 days', what: 'Longest life of a public web certificate issued from 15 March 2026 on', ...cab },
  'cert.next': { value: '100 days', what: 'Longest life of a public web certificate issued from 15 March 2027 on', ...cab },
  'cert.nextDate': { value: '15 March 2027', what: 'Start of the limit of 100 days for web certificates', ...cab },
  'cert.last': { value: '47 days', what: 'Longest life of a public web certificate issued from 15 March 2029 on', ...cab },
  'le.next': { value: '64 days', what: "Life of a Let's Encrypt certificate from 10 February 2027 on, instead of 90 days", ...le },
  'hash.rounds': { value: '600,000', what: 'Smallest number of rounds that OWASP recommends for PBKDF2 with SHA-256', ...owaspPw },
  'hash.memory': { value: '19 MiB', what: 'Smallest amount of memory that OWASP recommends for one Argon2id calculation', ...owaspPw },
  'tls.rfc': { value: 'RFC 9846', what: 'The current text of the TLS 1.3 standard, from July 2026', ...from('RFC Editor', 'https://www.rfc-editor.org/info/rfc9846', '2028-06-30', today) },
  'ssh.key': { value: 'ECDSA with P-384', what: 'Kind of key that ssh-keygen makes by default since OpenSSH 10.7', ...from('OpenSSH release notes, 28 December 2026', 'https://www.openssh.com/releasenotes.html', '2027-06-30', today) },
  'passkeys.used': { value: '5 billion', what: 'Estimated number of passkeys in use worldwide, by the industry group behind them', ...fido },
  'ransom.restore': { value: 'about two thirds', what: 'Share of large companies with encrypted data that used backups to restore it', ...from('Help Net Security on the Sophos study of large companies, December 2026', 'https://helpnetsecurity.com/2026/12/03/sophos-enterprise-ransomware-recovery-report', '2027-12-31', today) },
  'owasp.web': {
    value: 'OWASP Top 10:2025', what: 'Current OWASP list of web application risks',
    ...from('OWASP Top 10:2025', 'https://top10.owasp.org/2025/0x00_2025-Introduction', '2027-12-31'),
  },
  'dbir.exploit': { value: '31%', what: 'Share of breaches that start with an exploited software flaw', ...dbir },
  'dbir.supplier': { value: '48%', what: 'Share of breaches that involve a third party', ...dbir },
  'dbir.mobile': { value: '40%', what: 'How much more often phone and text tricks succeed than email phishing', ...dbir },
  'dbir.shadowai': { value: '45%', what: 'Share of employees who often use AI tools', ...dbir },
  'jobs.python': { value: '46.6%', what: 'US entry-level security job posts that mention Python in 2026', ...aka },
  'jobs.python2024': { value: '22.7%', what: 'US entry-level security job posts that mentioned Python in 2024', ...aka },
  'jobs.ai': { value: '20.4%', what: 'US entry-level security job posts that expect you to use AI tools', ...aka },
  'jobs.siem': { value: '23.2%', what: 'US entry-level security job posts that mention SIEM', ...aka },
  'jobs.cloud': { value: '29.5%', what: 'US entry-level security job posts that mention cloud platforms', ...aka },
  'jobs.projects': { value: '8.4%', what: 'US entry-level security job posts that mention home labs, CTFs, or personal projects', ...aka },
  'jobs.degree': { value: '36.2%', what: 'US entry-level security job posts that firmly require a degree', ...aka },
  'jobs.secplus': { value: '14.6%', what: 'US entry-level security job posts that mention Security+', ...aka },
  'jobs.junior': { value: '13.6%', what: 'US security job posts stating years of experience that accept 0 to 2 years', ...aka },
  'jobs.socAll': { value: '14%', what: 'Security operations share of all US security job posts', ...aka },
  'jobs.socEntry': { value: '26%', what: 'Security operations share of entry-level US security job posts', ...aka },
  'work.advanced': { value: '69%', what: 'Professionals who say entry-level roles now need more advanced skills', ...isc2 },
  'work.newjobs': { value: '51%', what: 'Professionals who say AI has created entry-level jobs that did not exist before', ...isc2 },
  'work.lostlearning': { value: '51%', what: 'Professionals who say AI is removing on-the-job learning for newcomers', ...isc2 },
  'work.cuts': { value: '32%', what: 'Professionals who expect cuts to budgets, hiring, promotions, or raises within 12 months', ...isc2 },
  'work.shortage': { value: '63%', what: 'Professionals who report a staff shortage on their security team', ...isc2 },
  'nice.version': {
    value: 'v2.2.0', what: 'Current NICE Framework components (US standard names for security work roles)',
    ...from('NIST, NICE Framework v2.2.0', 'https://www.nist.gov/news-events/news/2026/04/nice-releases-nice-framework-components-v220', '2027-06-30'),
  },
  'win.rc4': {
    value: 'July 2026', what: 'Since these updates, domain controllers use the old RC4 only for accounts that ask for it by name',
    ...from('Microsoft, KB5073381', 'https://support.microsoft.com/en-us/kb/5073381', '2027-06-30', '2026-12-28'),
  },
  'win.ntlm': {
    value: 'the next major version of Windows Server', what: 'When Microsoft plans to switch NTLM off by default',
    ...from('Microsoft, Disabling NTLM by default', 'https://techcommunity.microsoft.com/blog/windows-itpro-blog/advancing-windows-security-disabling-ntlm-by-default/4489526', '2027-06-30', '2026-12-28'),
  },
  'win.pwsh': {
    value: 'PowerShell 7.6', what: 'Current long-term version of PowerShell',
    ...from('Microsoft, PowerShell support lifecycle', 'https://learn.microsoft.com/en-us/powershell/scripting/install/powershell-support-lifecycle', '2027-11-30', '2026-12-28'),
  },
  'win.evalServer': {
    value: '180 days', what: 'How long the free trial of Windows Server 2025 runs',
    ...from('Microsoft Evaluation Center', 'https://www.microsoft.com/en-us/evalcenter/evaluate-windows-server-2025', '2027-06-30', '2026-12-28'),
  },
  'win.evalClient': {
    value: '90 days', what: 'How long the free trial of Windows 11 Enterprise runs',
    ...from('Microsoft Evaluation Center', 'https://www.microsoft.com/en-us/evalcenter/evaluate-windows-11-enterprise', '2027-06-30', '2026-12-28'),
  },
  'win.baseline': {
    value: 'Windows 11, version 26H2', what: 'Newest Windows version with a published Microsoft security baseline',
    ...from('Microsoft Security Baselines blog', 'https://techcommunity.microsoft.com/blog/microsoft-security-baselines/windows-11-version-26h2-security-baseline/4560382', '2027-10-31', '2026-12-28'),
  },
  'py.version': {
    value: 'Python 3.15', what: 'Current version of Python',
    ...from('Python, downloads page', 'https://www.python.org/downloads/', '2027-10-31', '2027-01-02'),
  },
  'ai.codeflaws': {
    value: '44%', what: 'Share of code-writing tasks in which AI models produced a known security flaw, in tests of 2026',
    ...from('Veracode, 2026 GenAI Code Security Report', 'https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk', '2027-08-31', '2027-01-02'),
  },
  'ai.packages': {
    value: '5%', what: 'About how many of the packages that commercial AI models suggested did not exist, in a large study. For open models it was over 21%',
    ...from('Spracklen and others, We Have a Package for You!', 'https://arxiv.org/abs/2406.10279', '2027-12-31', '2027-01-02'),
  },
} satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
