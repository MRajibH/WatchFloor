/**
 * Lanternfish Logistics: the made-up company every lesson takes place in.
 * Addresses use ranges reserved for documentation, so nothing here points at
 * a real person, network, or website.
 */
export const company = {
  name: 'Lanternfish Logistics',
  short: 'Lanternfish',
  domain: 'lanternfish.example',
  staff: 140,
  publicRange: '203.0.113.0/24',
  networks: {
    office: '10.20.10.0/24',
    servers: '10.20.20.0/24',
    warehouse: '10.20.30.0/24',
    guest: '10.20.90.0/24',
    vpn: '10.20.99.0/24',
  },
} as const;

export const people = {
  priya: { name: 'Priya Raman', role: 'Security lead', user: 'p.raman' },
  tomasz: { name: 'Tomasz Zielinski', role: 'IT manager', user: 't.zielinski' },
  amara: { name: 'Amara Okafor', role: 'Accounts payable', user: 'a.okafor' },
  daniel: { name: 'Daniel Reyes', role: 'Warehouse supervisor', user: 'd.reyes' },
  farhan: { name: 'Farhan Karim', role: 'Software developer', user: 'f.karim' },
  ingrid: { name: 'Ingrid Solberg', role: 'Operations director', user: 'i.solberg' },
  noor: { name: 'Noor Haddad', role: 'Human resources', user: 'n.haddad' },
  lucas: { name: 'Lucas Moreau', role: 'Driver coordinator', user: 'l.moreau' },
} as const;

export const hosts = {
  dc: { name: 'LF-DC-01', ip: '10.20.20.10', what: 'Domain controller' },
  files: { name: 'LF-FILE-01', ip: '10.20.20.20', what: 'File server' },
  web: { name: 'LF-WEB-01', ip: '10.20.20.30', what: 'Customer portal' },
  log: { name: 'LF-LOG-01', ip: '10.20.20.40', what: 'Log server' },
  dns: { name: 'LF-DNS-01', ip: '10.20.20.53', what: 'Internal DNS server' },
  amara: { name: 'LF-WS-014', ip: '10.20.10.14', what: "Amara's laptop" },
  farhan: { name: 'LF-WS-027', ip: '10.20.10.27', what: "Farhan's workstation" },
  daniel: { name: 'LF-WH-003', ip: '10.20.30.3', what: 'Warehouse terminal' },
  gateway: { name: 'LF-FW-01', ip: '10.20.10.1', what: 'Firewall and router' },
} as const;
