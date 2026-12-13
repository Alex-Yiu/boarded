// Builds src/data/airports.json from the OurAirports open dataset.
// Usage: node scripts/build-airports.mjs path/to/airports.csv path/to/countries.csv
// Data: https://github.com/davidmegginson/ourairports-data (public domain)
import { readFileSync, writeFileSync } from 'node:fs';

function parseCSV(text) {
  const rows = []; let row = []; let field = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

// Theme tags: which sticker set an airport suggests (untagged airports use Classic).
const THEMES = {
  tropical: 'ENI IAO MPH KLO PPS TAG CEB USU DGT DVO ILO BCD CYP TAC CGY GES ZAM RXS SJI OZC PAG SWL CRM VRC BSO DPL TUG IGN MBT RZP TDG DPS LOP HKT KBV USM MLE CXR PQC DAD LGK BKI PEN HNL OGG KOA LIH ITO CUN PVR NAN PPT GUM SPN ROR OKA ISG MMY CJU SYX CNS OOL MRU SEZ ZNZ PUJ MBJ NAS SJU AUA BGI',
  city: 'MNL CRK NRT HND KIX ITM NGO FUK ICN GMP PUS SIN HKG MFM TPE TSA KHH BKK DMK KUL SGN HAN CGK PEK PKX PVG SHA CAN SZX DXB DOH AUH JFK LGA EWR LAX SFO ORD LHR LGW STN CDG ORY AMS FRA MUC BER SYD MEL YVR YYZ SEA BOS IAD DCA MIA ATL DFW IAH LAS BCN MAD IST SAW DEL BOM BLR RUH JED KWI BAH MCT PER BNE AKL MAN DUB BRU CPH ARN MXP LIN LIS PRG WAW BUD VIE GRU EZE SCL MEX YUL CHI NYC',
  mountain: 'BAG KTM PKR LUA PBH ZQN LXA INN BZN JAC ASE EGE HDN SUN YLW CNX DLI SXR IXL CUZ LPB GVA SLC DEN BRX TMS',
  snow: 'CTS AKJ ZRH OSL HEL RVN KEF TOS ANC FAI YXY YZF LYR IVL HKD AOJ HRB KTT',
  historic: 'FCO CIA LAO ATH CAI SIP VCE FLR NAP KRK EDI SAH LXR AGR JAI VNS REP LPQ HUI XIY YIA JOG DBV MLA AQJ RAK FEZ ISP BHK SKD NYU HER',
};
const themeOf = {};
for (const [t, list] of Object.entries(THEMES)) for (const c of list.split(/\s+/)) themeOf[c] ??= t;

// Friendlier city names for airports named after a suburb.
const CITY = { NRT:'Tokyo', HND:'Tokyo', KIX:'Osaka', ITM:'Osaka', ICN:'Seoul', GMP:'Seoul', CEB:'Cebu', CGK:'Jakarta',
  BKK:'Bangkok', DMK:'Bangkok', MPH:'Boracay', KLO:'Kalibo', TAG:'Bohol', IAO:'Siargao', USU:'Coron', DPS:'Bali',
  PVG:'Shanghai', SHA:'Shanghai', PEK:'Beijing', PKX:'Beijing', TPE:'Taipei', CRK:'Clark', LGW:'London', LHR:'London',
  STN:'London', CDG:'Paris', ORY:'Paris', EWR:'New York', JFK:'New York', LGA:'New York', IAD:'Washington', DCA:'Washington',
  CTS:'Sapporo', ADB:'Izmir', NGO:'Nagoya', SIN:'Singapore', KUL:'Kuala Lumpur', HKT:'Phuket', MNL:'Manila' };
const [airportsPath, countriesPath] = process.argv.slice(2);
const countries = Object.fromEntries(parseCSV(readFileSync(countriesPath, 'utf8')).map(c => [c.code, c.name]));
const out = [];
for (const a of parseCSV(readFileSync(airportsPath, 'utf8'))) {
  if (a.scheduled_service !== 'yes' || !/^[A-Z]{3}$/.test(a.iata_code)) continue;
  if (!/airport/.test(a.type)) continue;
  let theme = themeOf[a.iata_code];
  // Philippines first: every scheduled PH airport not otherwise tagged is an island trip.
  if (!theme && a.iso_country === 'PH') theme = 'tropical';
  out.push([
    a.iata_code,
    a.name.replace(/ International Airport$/, ' Intl').replace(/ Airport$/, ''),
    CITY[a.iata_code] ?? (a.municipality.replace(/\s*\(.*\)$/, '') || a.name),
    a.iso_country,
    +(+a.latitude_deg).toFixed(4),
    +(+a.longitude_deg).toFixed(4),
    theme ?? '',
  ]);
}
out.sort((a, b) => a[0].localeCompare(b[0]));
// de-duplicate codes, prefer the larger airport (first after sort is arbitrary, so keep first seen)
const seen = new Set(); const rows = out.filter(r => !seen.has(r[0]) && seen.add(r[0]));
const usedCountries = Object.fromEntries([...new Set(rows.map(r => r[3]))].map(c => [c, countries[c] ?? c]));
writeFileSync(new URL('../src/data/airports.json', import.meta.url),
  JSON.stringify({ fields: ['code', 'name', 'city', 'country', 'lat', 'lon', 'theme'], countries: usedCountries, rows }));
console.log(`${rows.length} airports, ${Object.keys(usedCountries).length} countries, ${rows.filter(r => r[6]).length} tagged`);
