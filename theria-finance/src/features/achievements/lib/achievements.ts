/**
 * The achievement timeline, derived entirely from data the user already has —
 * nothing is stored, so it can never drift from the ledger and it follows the
 * account across devices for free.
 */
import { UNACCOUNTED_STREAM_ID } from '../../../core/domain/types';
import type {
  Account,
  Budget,
  LedgerRecord,
  Note,
  Savings,
  Stream,
} from '../../../core/domain/types';
import { MILESTONES, shiftKey } from '../../streaks/lib/streakEngine';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  /** `YYYY-MM-DD` it was earned; undefined when locked or when the data keeps no date. */
  date?: string;
  /** How far along, for the locked ones. `current` never exceeds `target`. */
  current: number;
  target: number;
}

export interface AchievementInput {
  accounts: readonly Account[];
  streams: readonly Stream[];
  records: readonly LedgerRecord[];
  budgets: readonly Budget[];
  savings: readonly Savings[];
  notes: readonly Note[];
  /** Days protected by a streak freeze; they keep a run alive. */
  frozenDays?: Iterable<string>;
}

const RECORD_TIERS = [
  { count: 1, title: 'First entry', description: 'Log your first record.' },
  { count: 10, title: 'Getting the habit', description: 'Log 10 records.' },
  { count: 50, title: 'Bookkeeper', description: 'Log 50 records.' },
  { count: 100, title: 'Century of entries', description: 'Log 100 records.' },
  { count: 500, title: 'Ledger master', description: 'Log 500 records.' },
] as const;

const createdDays = (items: readonly { createdAt: string }[]): string[] =>
  items.map((item) => item.createdAt.slice(0, 10)).sort();

/** "Reach `target` of these", dated by when the target-th one was created. */
const counted = (
  id: string,
  title: string,
  description: string,
  days: readonly string[],
  target: number,
): Achievement => {
  const unlocked = days.length >= target;
  return {
    id,
    title,
    description,
    unlocked,
    date: unlocked ? days[target - 1] : undefined,
    current: Math.min(days.length, target),
    target,
  };
};

/** The first day each streak length was reached, plus the best run so far. */
const streakHistory = (days: ReadonlySet<string>, targets: readonly number[]) => {
  const reachedOn = new Map<number, string>();
  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of [...days].sort()) {
    run = previous !== null && shiftKey(previous, 1) === day ? run + 1 : 1;
    previous = day;
    longest = Math.max(longest, run);
    if (targets.includes(run) && !reachedOn.has(run)) reachedOn.set(run, day);
  }
  return { reachedOn, longest };
};

export const buildAchievements = ({
  accounts,
  streams,
  records,
  budgets,
  savings,
  notes,
  frozenDays = [],
}: AchievementInput): Achievement[] => {
  const recordDays = createdDays(records);

  const heldDays = new Set(records.map((r) => r.date.slice(0, 10)));
  for (const day of frozenDays) heldDays.add(day.slice(0, 10));
  const streak = streakHistory(
    heldDays,
    MILESTONES.map((m) => m.days),
  );

  const reachedGoals = savings.filter((s) => s.target > 0 && s.current >= s.target).length;

  return [
    counted('account', 'Open for business', 'Add your first account.', createdDays(accounts), 1),
    counted(
      'stream',
      'Money has a name',
      'Create your first stream.',
      createdDays(streams.filter((s) => s.id !== UNACCOUNTED_STREAM_ID)),
      1,
    ),
    ...RECORD_TIERS.map((tier) =>
      counted(`records-${tier.count}`, tier.title, tier.description, recordDays, tier.count),
    ),
    counted('budget', 'Drawing the line', 'Set your first budget.', createdDays(budgets), 1),
    counted('savings', 'Eyes on a prize', 'Start your first savings goal.', createdDays(savings), 1),
    {
      id: 'goal-reached',
      title: 'Goal reached',
      description: 'Fill a savings goal to its target.',
      unlocked: reachedGoals > 0,
      current: Math.min(reachedGoals, 1),
      target: 1,
    },
    counted('note', 'Dear diary', 'Write your first note.', createdDays(notes), 1),
    ...MILESTONES.map((milestone) => ({
      id: `streak-${milestone.days}`,
      title: `${milestone.label} streak`,
      description: `Log records ${milestone.days} days in a row.`,
      unlocked: streak.longest >= milestone.days,
      date: streak.reachedOn.get(milestone.days),
      current: Math.min(streak.longest, milestone.days),
      target: milestone.days,
    })),
  ];
};

/** Earned ones newest first (undated last); locked ones closest to done first. */
export const splitTimeline = (achievements: readonly Achievement[]) => ({
  earned: achievements
    .filter((a) => a.unlocked)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')),
  upcoming: achievements
    .filter((a) => !a.unlocked)
    .sort((a, b) => b.current / b.target - a.current / a.target),
});
