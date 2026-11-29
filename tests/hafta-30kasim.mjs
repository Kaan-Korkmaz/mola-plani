// 30 Kasım – 6 Aralık 2026 gerçek vardiya deseni (isimsiz) ile kural kontrolü.
import { generateDay, toMin, fmt } from '../js/scheduler.js';
import { DEFAULT_SETTINGS as S } from '../js/defaults.js';

const W = (s) => s.split(' ').map((x) => (x === 'X' ? 'OFF' : x));
export const PEOPLE = [
  ['b2b1', 'B2B', false, 'O O O O O X X'], // plana dahil değil
  ['b2b2', 'B2B', true, 'O O X O O O X'],
  ['c1', 'B2C', true, 'A A A X A A A'],
  ['c2', 'B2C', true, 'O O O O S X O'],
  ['c3', 'B2C', true, 'S S S S X S S'],
  ['c4', 'B2C', true, 'O O X A A O X'],
  ['c5', 'B2C', true, 'O O O X S O X'],
  ['c6', 'B2C', true, 'S S S S X S S'],
  ['c7', 'B2C', true, 'S S S S S X O'],
  ['c8', 'B2C', true, 'A A A A X X A'],
  ['c9', 'B2C', true, 'A A A A A A X'],
  ['c10', 'B2C', true, 'O O O O O X X'],
  ['m1', 'Mail', true, 'O A O A X X S'],
  ['m2', 'Mail', true, 'S S S S S S X'],
  ['m3', 'Mail', true, 'A X A X A A A'],
  ['c11', 'B2C', true, 'O O O O O O X'],
  ['s1', 'Satış', false, 'O O O O O X X'], // plana dahil değil
];
const people = PEOPLE.map(([id, group, included]) => ({ id, label: id, group, included }));
const shifts = (d) => Object.fromEntries(PEOPLE.map(([id, , , w]) => [id, W(w)[d]]));

let bad = 0;
for (let d = 0; d < 7; d++) {
  const plan = generateDay({ people, shifts: shifts(d), settings: S, dayIndex: d });
  const errs = plan.issues;
  console.log(`\n=== Gün ${d} — ${plan.rows.length} kişi`);
  for (const r of [...plan.rows].sort((a, b) => a.pool - b.pool || a.shiftStart - b.shiftStart)) {
    const evs = [...(r.lunch ? [{ ...r.lunch, n: 'Y' }] : []), ...r.breaks.map((b) => ({ ...b, n: 'M' }))].sort((a, b) => a.start - b.start);
    const seq = evs.map((e) => e.n).join('');
    if (!(r.shift === 'S' ? ['MYMM'] : r.shift === 'A' ? ['MMYM'] : ['MYMM','MMYM']).includes(seq)) bad++;
    console.log(`  ${r.pool} ${r.label.padEnd(5)} ${r.shift}  ${seq}  ${evs.map((e) => `${e.n}${fmt(e.start)}`).join(' ')}`);
  }
  errs.forEach((i) => console.log(`  [${i.level}] ${i.text}`));
  bad += errs.length;
}
console.log(`\nToplam sorun: ${bad}`);
