import React, { useMemo } from 'react';
import { Award, Lock } from '@/shared/icons';
import { motion } from 'motion/react';
import { useData } from '../../../core/state/DataContext';
import { formatDayKey } from '../../../shared/lib/dayKeys';
import { accentVars } from '../../../shared/theme/moduleAccents';
import { cn } from '../../../shared/components/ui/utils';
import { readFreezeState } from '../../streaks/lib/streakStorage';
import { buildAchievements, splitTimeline, type Achievement } from '../lib/achievements';

const TimelineItem: React.FC<{ achievement: Achievement; isLast: boolean }> = ({
  achievement,
  isLast,
}) => {
  const { unlocked, current, target, date } = achievement;
  const Icon = unlocked ? Award : Lock;

  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
            unlocked ? 'module-accent-solid shadow-sm' : 'bg-muted text-muted-foreground',
          )}
        >
          <Icon size={16} strokeWidth={2.25} />
        </span>
        {!isLast && <span aria-hidden className="w-0.5 flex-1 bg-muted-foreground/20" />}
      </div>

      <div className="mb-3 min-w-0 flex-1 rounded-2xl border border-border/50 bg-card px-4 py-3 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">{achievement.title}</p>
          {date && (
            <p className="module-accent-text shrink-0 text-[11px] font-semibold">
              {formatDayKey(date, { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          )}
        </div>
        <p className="text-[13px] text-muted-foreground">{achievement.description}</p>
        {!unlocked && target > 1 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="module-accent-solid h-full rounded-full"
                style={{ width: `${(current / target) * 100}%` }}
              />
            </div>
            <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
              {current}/{target}
            </span>
          </div>
        )}
      </div>
    </li>
  );
};

const Section: React.FC<{ title: string; items: Achievement[] }> = ({ title, items }) =>
  items.length === 0 ? null : (
    <section>
      <h2 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      <ul>
        {items.map((achievement, index) => (
          <TimelineItem
            key={achievement.id}
            achievement={achievement}
            isLast={index === items.length - 1}
          />
        ))}
      </ul>
    </section>
  );

export const AchievementsScreen: React.FC = () => {
  const { accounts, streams, records, budgets, savings, notes } = useData();

  const achievements = useMemo(
    () =>
      buildAchievements({
        accounts,
        streams,
        records,
        budgets,
        savings,
        notes,
        frozenDays: readFreezeState().frozenDays,
      }),
    [accounts, streams, records, budgets, savings, notes],
  );
  const { earned, upcoming } = splitTimeline(achievements);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={accentVars('achievements')}
      className="mx-auto max-w-2xl space-y-4"
    >
      <div className="module-accent-soft rounded-3xl p-4 text-center">
        <p className="module-accent-text text-2xl font-bold tabular-nums">
          {earned.length} / {achievements.length}
        </p>
        <p className="text-xs font-medium text-muted-foreground">achievements earned</p>
      </div>

      <Section title="Your timeline" items={earned} />
      <Section title="Up next" items={upcoming} />
    </motion.div>
  );
};
