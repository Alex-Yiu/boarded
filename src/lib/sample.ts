// Demo boarding-pass barcodes (made-up passenger, valid BCBP layout) for trying the app without a real pass.
import { loadRoutes, randomRoute } from './routes';

const pad = (s: string, n: number) => s.padEnd(n, ' ').slice(0, n);

export function makeBcbp(o: { from: string; to: string; carrier: string; flight: string; julian: number; compartment: string; seat: string }) {
  return 'M1' + pad('DELA CRUZ/JUAN', 20) + 'E' + pad('XYZ123', 7) + o.from + o.to + pad(o.carrier, 3) +
    pad(o.flight.padStart(4, '0'), 5) + String(o.julian).padStart(3, '0') + o.compartment +
    o.seat.padStart(4, '0') + pad('0042', 5) + '1' + '00';
}

const SEATS = ['12A', '23F', '14C', '31B', '7D', '18A', '40K', '21E', '3A', '27H', '9C', '35F'];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** A sample pass on a real, currently flown route, anywhere in the world. */
export async function randomSampleBcbp(today = new Date()): Promise<string> {
  const { from, to, carrier } = randomRoute(await loadRoutes());
  const start = new Date(today.getFullYear(), 0, 0).getTime();
  const dayToday = Math.floor((today.getTime() - start) / 86400000);
  const julian = Math.max(1, dayToday - Math.floor(Math.random() * 90));
  const flight = String(Math.floor(Math.random() * (Math.random() < .5 ? 900 : 2900)) + 1);
  return makeBcbp({ from, to, carrier, flight, julian, compartment: Math.random() < 0.12 ? 'J' : 'Y', seat: pick(SEATS) });
}
