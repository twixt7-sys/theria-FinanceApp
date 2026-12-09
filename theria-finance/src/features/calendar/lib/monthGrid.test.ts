import { describe, expect, it } from 'vitest';
import { monthGrid } from './monthGrid';

describe('monthGrid', () => {
  it('pads the month out to whole Sunday-first weeks', () => {
    // July 2026 starts on a Wednesday and ends on a Friday.
    const cells = monthGrid(2026, 6);
    expect(cells).toHaveLength(35);
    expect(cells[0]).toEqual({ key: '2026-06-28', day: 28, inMonth: false });
    expect(cells[3]).toEqual({ key: '2026-07-01', day: 1, inMonth: true });
    expect(cells.at(-1)).toEqual({ key: '2026-08-01', day: 1, inMonth: false });
  });

  it('holds every day of the month exactly once at the end of a year', () => {
    const inMonth = monthGrid(2026, 11).filter((cell) => cell.inMonth);
    expect(inMonth).toHaveLength(31);
    expect(new Set(inMonth.map((cell) => cell.key)).size).toBe(31);
  });

  it('needs no padding for a February that fills four weeks', () => {
    expect(monthGrid(2026, 1)).toHaveLength(28);
  });
});
