import { describe, expect, it } from 'vitest';
import { emptyData } from '../../../core/domain/types';
import type { LedgerRecord } from '../../../core/domain/types';
import { buildAchievements, splitTimeline } from './achievements';

const record = (day: number): LedgerRecord => {
  const date = `2026-07-${String(day).padStart(2, '0')}`;
  return {
    id: `r${day}`,
    type: 'expense',
    amount: 5,
    streamId: 's1',
    date,
    createdAt: `${date}T09:00:00.000Z`,
  };
};

const tenDays = Array.from({ length: 10 }, (_, i) => record(i + 1));

const byId = (records: LedgerRecord[], frozenDays: string[] = []) =>
  new Map(buildAchievements({ ...emptyData(), records, frozenDays }).map((a) => [a.id, a]));

describe('buildAchievements', () => {
  it('unlocks nothing on a fresh store, not even for the system stream', () => {
    expect(buildAchievements(emptyData()).filter((a) => a.unlocked)).toEqual([]);
  });

  it('dates a record tier by the record that completed it', () => {
    const all = byId(tenDays);
    expect(all.get('records-1')?.date).toBe('2026-07-01');
    expect(all.get('records-10')?.date).toBe('2026-07-10');
    expect(all.get('records-50')).toMatchObject({ unlocked: false, current: 10, target: 50 });
  });

  it('keeps a streak milestone after the run later breaks', () => {
    const all = byId([record(1), record(2), record(3), record(10)]);
    expect(all.get('streak-3')).toMatchObject({ unlocked: true, date: '2026-07-03' });
    expect(all.get('streak-7')).toMatchObject({ unlocked: false, current: 3 });
  });

  it('lets a frozen day bridge a streak', () => {
    const all = byId([record(1), record(3)], ['2026-07-02']);
    expect(all.get('streak-3')?.unlocked).toBe(true);
  });
});

describe('splitTimeline', () => {
  it('lists earned newest first and the nearest locked first', () => {
    const { earned, upcoming } = splitTimeline(
      buildAchievements({ ...emptyData(), records: tenDays }),
    );
    expect(earned[0].date! >= earned[earned.length - 1].date!).toBe(true);
    expect(upcoming[0].current / upcoming[0].target).toBeGreaterThanOrEqual(
      upcoming[1].current / upcoming[1].target,
    );
  });
});
