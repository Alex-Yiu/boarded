// Builds src/data/routes.json: every current direct passenger route, with the airlines flying it.
// Source: https://github.com/Jonty/airline-route-data (updated weekly).
// Usage: node scripts/build-routes.mjs [path-or-url-to-airline_routes.json]
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = process.argv[2] ?? 'https://raw.githubusercontent.com/Jonty/airline-route-data/main/airline_routes.json';
const raw = SRC.startsWith('http') ? await (await fetch(SRC)).text() : readFileSync(SRC, 'utf8');
const data = JSON.parse(raw);

// Only airports the app knows (scheduled service, IATA code).
const known = new Set(JSON.parse(readFileSync(new URL('../src/data/airports.json', import.meta.url), 'utf8')).rows.map(r => r[0]));

const carriers = {};
const routes = {};
let count = 0;
for (const [from, a] of Object.entries(data)) {
  if (!known.has(from) || !Array.isArray(a.routes)) continue;
  const list = [];
  for (const r of a.routes) {
    if (!known.has(r.iata) || r.iata === from) continue;
    const codes = [...new Set((r.carriers ?? []).map(c => c.iata).filter(c => /^[A-Z0-9]{2}$/.test(c)))];
    for (const c of r.carriers ?? []) if (/^[A-Z0-9]{2}$/.test(c.iata)) carriers[c.iata] ??= c.name;
    list.push(`${r.iata}:${codes.join('.')}`);
    count++;
  }
  if (list.length) routes[from] = list.sort().join('|');
}

const out = { updated: new Date().toISOString().slice(0, 10), source: 'github.com/Jonty/airline-route-data', carriers, routes };
writeFileSync(new URL('../src/data/routes.json', import.meta.url), JSON.stringify(out));
console.log(`${count} routes from ${Object.keys(routes).length} airports, ${Object.keys(carriers).length} airlines`);
