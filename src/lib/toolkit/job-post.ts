/** Finds the skills in a job post and says how firmly each is asked for. Everything happens in the browser. */
export type Skill = { id: string; name: string; words: RegExp; modules: string[] };
const s = (id: string, name: string, words: RegExp, ...modules: string[]): Skill => ({ id, name, words, modules });

export const skills: Skill[] = [
  s('triage', 'Alert triage and monitoring', /\b(alerts?|triag\w+|monitor(ing)?|soc|security operations)\b/i, 'm00', 'm10'),
  s('siem', 'SIEM and log searches', /\b(siem|splunk|sentinel|elastic(search)?|qradar|kql|spl|log analysis|logs)\b/i, 'm10'),
  s('edr', 'EDR and endpoint tools', /\b(edr|xdr|crowdstrike|defender|sentinelone|endpoint)\b/i, 'm10', 'm01'),
  s('network', 'Networking', /\b(tcp\/?ip|networks?|networking|dns|https?|firewalls?|vpn|routing|wireshark|packet)\b/i, 'm02'),
  s('linux', 'Linux', /\b(linux|unix|bash|ubuntu|red ?hat)\b/i, 'm03'),
  s('windows', 'Windows and Active Directory', /\b(windows|active directory|powershell|entra|azure ad|group policy)\b/i, 'm04'),
  s('python', 'Python and scripting', /\b(python|script(s|ing)?|automation|automate)\b/i, 'm05'),
  s('vuln', 'Vulnerability management', /\b(vulnerabilit(y|ies)|nessus|qualys|cve|patch(ing)?)\b/i, 'm06', 'm09'),
  s('identity', 'Identity and access', /\b(iam|identity|mfa|sso|access (control|management))\b/i, 'm06'),
  s('web', 'Web application security', /\b(owasp|burp|web app(lication)?s?|xss|sql injection|api security)\b/i, 'm08'),
  s('pentest', 'Penetration testing', /\b(penetration test(ing|er)?|pen ?test(ing)?|red team|ethical hacking|metasploit)\b/i, 'm09', 't02'),
  s('detection', 'Detection and threat hunting', /\b(detections?|sigma|yara|threat hunting|threat intelligence|mitre|att&ck)\b/i, 'm11'),
  s('ir', 'Incident response and forensics', /\b(incident (response|handling)|incidents?|forensics?|dfir|containment|malware)\b/i, 'm12'),
  s('cloud', 'Cloud security', /\b(cloud|aws|azure|gcp|google cloud|kubernetes|containers?|docker|terraform)\b/i, 'm13', 't03'),
  s('ai', 'AI tools and AI security', /\b(ai|artificial intelligence|llms?|machine learning|copilot|generative)\b/i, 'm14', 't05'),
  s('grc', 'Risk and compliance', /\b(grc|risk|compliance|iso ?27001|nist|audits?|policies|gdpr|soc ?2|pci)\b/i, 'm15', 't04'),
  s('writing', 'Clear writing and teamwork', /\b(written|writing|communicat\w+|report(s|ing)?|document(ation|ing)?|team ?work|collaborat\w+)\b/i, 'm12', 'm16'),
  s('cert', 'Certificates', /\b(security\+|cysa\+|ceh|oscp|gsec|ccna|network\+|certifications?|certificates?|cissp)/i, 'm16'),
];

export type Found = Skill & { level: 'must' | 'plus'; quote: string };
const plus = /\b(plus|preferred|nice to have|bonus|desirable|advantage|ideally|optional|or willingness)\b/i;

export function readPost(text: string): { found: Found[]; years: number | null; degree: 'must' | 'plus' | null } {
  let optionalPart = false;
  const lines = text.split(/\n|(?<=[.;•])\s+/).map((l) => l.replace(/^[\s•*\-–·]+/, '').trim()).filter(Boolean).map((line) => {
    // A short line such as "Nice to have:" sets the tone for everything below it.
    const heading = line.length < 60 && /:$/.test(line);
    if (heading) optionalPart = plus.test(line);
    return { line, optional: optionalPart || plus.test(line), heading };
  });
  const best = (words: RegExp) => { const hits = lines.filter((l) => !l.heading && words.test(l.line)); return hits.find((h) => !h.optional) ?? hits[0]; };
  const found = skills.flatMap((k): Found[] => { const hit = best(k.words); return hit ? [{ ...k, level: hit.optional ? 'plus' : 'must', quote: hit.line.length > 160 ? `${hit.line.slice(0, 157)}…` : hit.line }] : []; });
  const degree = best(/\b(bachelor'?s?|master'?s?|degree)\b/i);
  const years = [...text.matchAll(/(\d{1,2})\s*(?:\+|-|–|to)?\s*(?:\d{1,2})?\s*\+?\s*years?/gi)].map((m) => Number(m[1])).filter((n) => n <= 20);
  return { found, years: years.length ? Math.max(...years) : null, degree: degree ? (degree.optional || /or equivalent/i.test(degree.line) ? 'plus' : 'must') : null };
}
