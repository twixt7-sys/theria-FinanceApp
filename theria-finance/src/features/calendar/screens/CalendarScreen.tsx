import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from '@/shared/icons';
import { useData } from '../../../core/state/DataContext';
import { useCurrency } from '../../../core/state/CurrencyContext';
import type { LedgerRecord, Note, RecordType } from '../../../core/domain/types';
import { formatDayKey, localDayKey } from '../../../shared/lib/dayKeys';
import { accentVars } from '../../../shared/theme/moduleAccents';
import { cn } from '../../../shared/components/ui/utils';
import { NoteCard } from '../../notes/components/NoteCard';
import { NoteEditorModal } from '../../notes/components/NoteEditorModal';
import { monthGrid } from '../lib/monthGrid';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const RECORD_VISUALS: Record<
  RecordType,
  { icon: typeof TrendingUp; text: string; bg: string; dot: string; sign: string }
> = {
  income: { icon: TrendingUp, text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10', dot: 'bg-emerald-500', sign: '+' },
  expense: { icon: TrendingDown, text: 'text-destructive', bg: 'bg-destructive/10', dot: 'bg-destructive', sign: '-' },
  transfer: { icon: ArrowLeftRight, text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10', dot: 'bg-blue-500', sign: '' },
  alter: { icon: SlidersHorizontal, text: 'text-muted-foreground', bg: 'bg-muted/60', dot: 'bg-muted-foreground', sign: '' },
};

const NAV_BUTTON =
  'flex h-8 w-8 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';

const groupByDay = <T extends { date: string }>(items: readonly T[]): Map<string, T[]> => {
  const byDay = new Map<string, T[]>();
  for (const item of items) {
    const key = item.date.slice(0, 10);
    const bucket = byDay.get(key);
    if (bucket) bucket.push(item);
    else byDay.set(key, [item]);
  }
  return byDay;
};

/** A month of money and notes: dots mark busy days, tapping one lists it below. */
export const CalendarScreen: React.FC = () => {
  const { records, streams, notes } = useData();
  const { formatMoney } = useCurrency();
  const todayKey = localDayKey(new Date());

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [editing, setEditing] = useState<Note | null>(null);
  const [adding, setAdding] = useState(false);

  const recordsByDay = useMemo(() => groupByDay<LedgerRecord>(records), [records]);
  const notesByDay = useMemo(() => groupByDay<Note>(notes), [notes]);
  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);

  const showMonthOf = (date: Date) =>
    setCursor({ year: date.getFullYear(), month: date.getMonth() });

  /** Keeps the day list in step with the grid: today if it is in view, else the 1st. */
  const stepMonth = (step: number) => {
    const first = new Date(cursor.year, cursor.month + step, 1);
    showMonthOf(first);
    const hasToday = todayKey.slice(0, 7) === localDayKey(first).slice(0, 7);
    setSelectedKey(hasToday ? todayKey : localDayKey(first));
  };

  const goToToday = () => {
    showMonthOf(new Date());
    setSelectedKey(todayKey);
  };

  const selectDay = (key: string) => {
    setSelectedKey(key);
    const [year, month] = key.split('-').map(Number);
    if (year !== cursor.year || month - 1 !== cursor.month) {
      setCursor({ year, month: month - 1 });
    }
  };

  const dayRecords = recordsByDay.get(selectedKey) ?? [];
  const dayNotes = notesByDay.get(selectedKey) ?? [];
  const total = (type: RecordType) =>
    dayRecords.filter((r) => r.type === type).reduce((sum, r) => sum + r.amount, 0);

  const recordName = (record: LedgerRecord) => {
    if (record.type === 'transfer') return 'Transfer';
    if (record.type === 'alter') return 'Balance adjustment';
    return streams.find((s) => s.id === record.streamId)?.name || record.note || 'Record';
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4" style={accentVars('calendar')}>
      <div className="rounded-3xl border border-border/50 bg-card p-3 shadow-sm sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <button type="button" onClick={() => stepMonth(-1)} aria-label="Previous month" className={NAV_BUTTON}>
            <ChevronLeft size={15} />
          </button>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-foreground">
              {new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <button
              type="button"
              onClick={goToToday}
              className="module-accent-soft module-accent-text rounded-full px-2.5 py-1 text-[11px] font-semibold"
            >
              Today
            </button>
          </div>
          <button type="button" onClick={() => stepMonth(1)} aria-label="Next month" className={NAV_BUTTON}>
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((day) => (
            <span key={day} className="pb-1 text-[10px] font-semibold uppercase text-muted-foreground">
              {day}
            </span>
          ))}
          {cells.map((cell) => {
            const types = [...new Set((recordsByDay.get(cell.key) ?? []).map((r) => r.type))];
            const hasNote = notesByDay.has(cell.key);
            const selected = cell.key === selectedKey;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => selectDay(cell.key)}
                aria-label={formatDayKey(cell.key, { weekday: 'long', month: 'long', day: 'numeric' })}
                aria-pressed={selected}
                className={cn(
                  'flex h-11 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium tabular-nums transition-colors',
                  selected ? 'module-accent-solid' : 'hover:bg-muted/60',
                  !selected && cell.key === todayKey && 'module-accent-soft module-accent-text font-bold',
                  !selected && !cell.inMonth && 'text-muted-foreground/40',
                )}
              >
                <span>{cell.day}</span>
                <span className="flex h-1.5 items-center gap-0.5" aria-hidden>
                  {types.map((type) => (
                    <span
                      key={type}
                      className={cn('h-1.5 w-1.5 rounded-full', selected ? 'bg-current' : RECORD_VISUALS[type].dot)}
                    />
                  ))}
                  {hasNote && (
                    <span className={cn('h-1.5 w-1.5 rounded-sm', selected ? 'bg-current' : 'bg-yellow-400')} />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 px-1">
        <h3 className="text-sm font-bold text-foreground">
          {formatDayKey(selectedKey, { weekday: 'long', month: 'long', day: 'numeric' })}
        </h3>
        {dayRecords.length > 0 && (
          <p className="flex shrink-0 gap-2 text-xs font-semibold tabular-nums">
            <span className={RECORD_VISUALS.income.text}>+{formatMoney(total('income'))}</span>
            <span className={RECORD_VISUALS.expense.text}>-{formatMoney(total('expense'))}</span>
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-border/50 bg-card px-4 py-1 shadow-sm">
        {dayRecords.length === 0 ? (
          <p className="py-3 text-[13px] text-muted-foreground">No records on this day.</p>
        ) : (
          <ul className="divide-y divide-border/40">
            {dayRecords.map((record) => {
              const visuals = RECORD_VISUALS[record.type];
              const Icon = visuals.icon;
              return (
                <li key={record.id} className="flex items-center gap-3 py-2.5">
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', visuals.bg, visuals.text)}>
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
                    {recordName(record)}
                  </span>
                  <span className={cn('shrink-0 text-[13px] font-semibold tabular-nums', visuals.text)}>
                    {visuals.sign}
                    {formatMoney(record.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {dayNotes.map((note) => (
        <NoteCard key={note.id} note={note} onOpen={setEditing} />
      ))}
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border py-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
      >
        <Plus size={14} strokeWidth={2.5} />
        Add a note for this day
      </button>

      <NoteEditorModal
        isOpen={adding || editing !== null}
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        note={editing}
        initialDate={selectedKey}
      />
    </div>
  );
};
