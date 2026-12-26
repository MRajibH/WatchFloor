/** The pretend driver portal: its data, the unsafe query, and the repaired one. */
export const seedSql = `
create table drivers (id integer primary key, username text, password text, role text);
insert into drivers values (1,'admin','k9!vTz-not-guessable','administrator'),(2,'l.moreau','Pd7#x-also-long','coordinator'),(3,'s.ito','wQ4-something-else','driver');`;

export const unsafeQuery = (user: string, pass: string): string =>
  `SELECT username, role FROM drivers WHERE username = '${user}' AND password = '${pass}'`;

export const safeQuery = 'SELECT username, role FROM drivers WHERE username = ? AND password = ?';
