// Demo boarding-pass barcodes (made-up passenger, valid BCBP layout) for trying the app without a real pass.
const pad = (s: string, n: number) => s.padEnd(n, ' ').slice(0, n);

export function makeBcbp(o: { from: string; to: string; carrier: string; flight: string; julian: number; compartment: string; seat: string }) {
  return 'M1' + pad('DELA CRUZ/JUAN', 20) + 'E' + pad('XYZ123', 7) + o.from + o.to + pad(o.carrier, 3) +
    pad(o.flight.padStart(4, '0'), 5) + String(o.julian).padStart(3, '0') + o.compartment +
    o.seat.padStart(4, '0') + pad('0042', 5) + '1' + '00';
}

const ROUTES = [
  ['MNL', 'ENI', 'PR', '2524'], ['BXU', 'MNL', '5J', '788'], ['MNL', 'NRT', 'PR', '428'], ['CEB', 'IAO', 'PR', '2367'],
  ['MNL', 'KTM', 'PR', '536'], ['MNL', 'SIN', '5J', '803'], ['MNL', 'MPH', '5J', '895'], ['MNL', 'ICN', 'PR', '468'],
  ['MNL', 'TAG', 'PR', '2775'], ['MNL', 'DPS', 'PR', '535'], ['MNL', 'ZQN', 'NZ', '7'], ['MNL', 'PPS', 'Z2', '423'],
];
const SEATS = ['12A', '23F', '14C', '31B', '7D', '18A', '40K', '21E'];

export function randomSampleBcbp(today = new Date()): string {
  const [from, to, carrier, flight] = ROUTES[Math.floor(Math.random() * ROUTES.length)];
  const start = new Date(today.getFullYear(), 0, 0).getTime();
  const dayToday = Math.floor((today.getTime() - start) / 86400000);
  const julian = Math.max(1, dayToday - Math.floor(Math.random() * 60));
  return makeBcbp({ from, to, carrier, flight, julian, compartment: Math.random() < 0.15 ? 'J' : 'Y', seat: SEATS[Math.floor(Math.random() * SEATS.length)] });
}
