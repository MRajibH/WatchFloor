/**
 * The Security+ objectives, as summarised on CompTIA's public exam page.
 * Lessons point at these ids. `modules` shows where each one is taught.
 * This is a study map, not CompTIA material, and it holds no exam questions.
 */
export type Objective = { id: string; text: string; modules: string[] };
export type Domain = { number: number; title: string; weight: number; objectives: Objective[] };

const o = (id: string, text: string, ...modules: string[]): Objective => ({ id, text, modules });

export const secplusDomains: Domain[] = [
  {
    number: 1, title: 'General security concepts', weight: 16,
    objectives: [
      o('1.controls', 'Compare types of security controls', 'm06'),
      o('1.change', 'Show how change management affects security', 'm06'),
      o('1.crypto', 'Explain why the right cryptography matters', 'm07'),
    ],
  },
  {
    number: 2, title: 'Threats, vulnerabilities, and attacks', weight: 24,
    objectives: [
      o('2.actors', 'Compare threat actors and their motives', 'm00', 'm06'),
      o('2.vectors', 'Explain how attackers get in', 'm00', 'm02', 'm06'),
      o('2.indicators', 'Analyse signs of malicious activity', 'm00', 'm01', 'm02', 'm10'),
      o('2.vulnerabilities', 'Examine common vulnerabilities', 'm06', 'm08', 'm09'),
      o('2.ai', 'Explain the security risks of AI', 'm14'),
    ],
  },
  {
    number: 3, title: 'Security architecture', weight: 19,
    objectives: [
      o('3.models', 'Compare the security of different architectures', 'm01', 'm13'),
      o('3.infrastructure', 'Secure a company network', 'm02', 'm06'),
      o('3.data', 'Protect data', 'm06', 'm07'),
      o('3.resilience', 'Plan for resilience and recovery', 'm06', 'm12'),
    ],
  },
  {
    number: 4, title: 'Security operations', weight: 27,
    objectives: [
      o('4.hardening', 'Apply common security techniques to computers', 'm01', 'm03', 'm04'),
      o('4.assets', 'Manage hardware, software, and data assets', 'm01', 'm06'),
      o('4.vulnerability', 'Find vulnerabilities and reduce them', 'm06', 'm09'),
      o('4.monitoring', 'Describe monitoring and alerting', 'm00', 'm02', 'm10'),
      o('4.identity', 'Manage identity and access', 'm00', 'm01', 'm04', 'm06'),
      o('4.automation', 'Explain automation in security operations', 'm05', 'm11'),
      o('4.incident', 'Carry out incident response', 'm00', 'm12'),
      o('4.investigation', 'Use data sources in an investigation', 'm02', 'm05', 'm10', 'm12'),
    ],
  },
  {
    number: 5, title: 'Security program management and oversight', weight: 14,
    objectives: [
      o('5.governance', 'Define good security governance', 'm15'),
      o('5.risk', 'Manage risk', 'm15'),
      o('5.suppliers', 'Explain third-party risk', 'm15'),
      o('5.compliance', 'Support compliance and privacy', 'm00', 'm15'),
      o('5.audits', 'Compare audits and assessments', 'm15'),
      o('5.awareness', 'Promote security awareness', 'm00', 'm06'),
    ],
  },
];

export const objectiveIds = secplusDomains.flatMap((d) => d.objectives.map((x) => x.id));
