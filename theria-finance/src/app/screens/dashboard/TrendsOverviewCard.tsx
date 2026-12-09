import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from '@/shared/icons';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../../../core/state/DataContext';
import { cn } from '../../../shared/components/ui/utils';
import type { OverviewCardProps } from './overviewTypes';

/** Rotating snapshot of cashflow, budget health and savings momentum. */
export const TrendsOverviewCard: React.FC<OverviewCardProps> = ({
  records: filteredRecords,
  totalIncome,
  totalExpenses,
  previousIncome,
  previousExpenses,
  formatCurrency,
  className,
}) => {
  const { budgets, savings } = useData();
  const [overviewIndex, setOverviewIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setOverviewIndex((prev) => (prev + 1) % 3);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const cashflowSeries = useMemo(() => {
    const sorted = [...filteredRecords].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    const slice = sorted.slice(-8);
    const values = slice.map((r) => {
      if (r.type === 'income') return r.amount;
      if (r.type === 'expense') return -r.amount;
      return 0; // transfers don't change net cashflow
    });
    // Ensure stable chart layout even with too few records.
    return values.length ? values : [0, 0, 0, 0, 0, 0];
  }, [filteredRecords]);

  const cashflowMaxAbs = Math.max(...cashflowSeries.map((v) => Math.abs(v)), 1);

  const cashflowChartRects = useMemo(() => {
    const values = cashflowSeries;
    const n = Math.max(values.length, 1);
    const chartW = 240;
    const padX = 10;
    const gap = 4;
    const baselineY = 36;
    const topY = 12;
    const bottomY = 62;
    const barW = (chartW - padX * 2 - gap * (n - 1)) / n;

    return values.map((v, i) => {
      const isPos = v >= 0;
      const abs = Math.abs(v);
      const usable = isPos ? baselineY - topY : bottomY - baselineY;
      const h = (abs / cashflowMaxAbs) * usable;
      const x = padX + i * (barW + gap);
      const y = isPos ? baselineY - h : baselineY;
      const height = Math.max(h, 1);
      return {
        x,
        y,
        w: Math.max(barW - 0.5, 2),
        h: height,
        color: v === 0 ? '#94A3B8' : isPos ? '#10B981' : '#EF4444',
        opacity: v === 0 ? 0.35 : 0.9,
      };
    });
  }, [cashflowSeries, cashflowMaxAbs]);

  const budgetHealthyPercent = budgets.length
    ? Math.round((budgets.filter((b) => b.spent <= b.limit).length / budgets.length) * 100)
    : 0;
  const overLimitCount = budgets.filter((b) => b.spent > b.limit).length;

  const budgetHealthBars = useMemo(() => {
    const source = budgets.slice(0, 8).map((b) => (b.limit > 0 ? Math.min((b.spent / b.limit) * 100, 140) : 0));
    const values = source.length ? source : [0, 0, 0, 0, 0, 0];
    const n = values.length;
    const chartW = 240;
    const padX = 10;
    const gap = 5;
    const barW = (chartW - padX * 2 - gap * (n - 1)) / n;

    return values.map((v, i) => {
      const h = Math.max((v / 140) * 44, 2);
      return {
        x: padX + i * (barW + gap),
        y: 50 - h,
        w: Math.max(barW - 0.5, 2),
        h,
        color: v > 100 ? '#EF4444' : '#10B981',
      };
    });
  }, [budgets]);

  const savingsMomentumPercent = savings.length
    ? Math.round((savings.reduce((sum, s) => sum + Math.min(s.current / Math.max(s.target, 1), 1), 0) / savings.length) * 100)
    : 0;

  const savingsMomentumLine = useMemo(() => {
    const source = savings.slice(0, 8).map((s) => Math.min((s.current / Math.max(s.target, 1)) * 100, 100));
    const values = source.length ? source : [0, 0, 0, 0, 0, 0];
    const chartW = 240;
    const chartH = 56;
    const padX = 12;
    const padY = 8;
    const stepX = values.length > 1 ? (chartW - padX * 2) / (values.length - 1) : 0;

    const points = values
      .map((v, i) => {
        const x = padX + i * stepX;
        const y = chartH - padY - (v / 100) * (chartH - padY * 2);
        return `${x},${y}`;
      })
      .join(' ');

    return { points, values };
  }, [savings]);

  return (
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  className={cn('rounded-2xl border border-border/50 bg-card p-4 shadow-sm', className)}
>
  <div className="flex items-center justify-between mb-2">
    <p className="text-sm font-semibold text-foreground">Overview</p>
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setOverviewIndex((i) => (i + 2) % 3)}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <ChevronLeft size={13} />
      </button>
      <button
        type="button"
        onClick={() => setOverviewIndex((i) => (i + 1) % 3)}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <ChevronRight size={13} />
      </button>
    </div>
  </div>
  <AnimatePresence mode="wait">
    <motion.div
      key={`overview-${overviewIndex}`}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl bg-muted/30 p-3"
    >
      {overviewIndex === 0 && (
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Cashflow snapshot</p>
              <p className="text-xl font-bold">{formatCurrency(totalIncome - totalExpenses)}</p>
            </div>
            <p className="text-[11px] text-muted-foreground text-right mt-1">
              Prev: {formatCurrency(previousIncome - previousExpenses)}
            </p>
          </div>
          <div className="rounded-xl bg-card/70 p-2">
            <svg viewBox="0 0 240 72" width="100%" height="56" className="block">
              <line x1="10" y1="36" x2="230" y2="36" stroke="currentColor" opacity="0.15" strokeWidth="2" />
              {cashflowChartRects.map((r, idx) => (
                <rect
                  key={`cashflow-${idx}`}
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  rx={3}
                  fill={r.color}
                  opacity={r.opacity}
                />
              ))}
            </svg>
          </div>
        </div>
      )}
      {overviewIndex === 1 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Budget health</p>
          <p className="text-xl font-bold">{budgets.length ? `${budgetHealthyPercent}%` : '0%'}</p>
          <p className="text-[11px] text-muted-foreground">
            {overLimitCount} budget(s) over limit
          </p>
          <div className="rounded-xl bg-card/70 p-2">
            <svg viewBox="0 0 240 56" width="100%" height="56" className="block">
              <line x1="10" y1="50" x2="230" y2="50" stroke="currentColor" opacity="0.16" strokeWidth="2" />
              {budgetHealthBars.map((bar, idx) => (
                <rect
                  key={`budget-health-${idx}`}
                  x={bar.x}
                  y={bar.y}
                  width={bar.w}
                  height={bar.h}
                  rx={3}
                  fill={bar.color}
                  opacity={0.9}
                />
              ))}
            </svg>
          </div>
        </div>
      )}
      {overviewIndex === 2 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Savings momentum</p>
          <p className="text-xl font-bold">{savingsMomentumPercent}%</p>
          <div className="rounded-xl bg-card/70 p-2">
            <svg viewBox="0 0 240 56" width="100%" height="56" className="block">
              <line x1="10" y1="48" x2="230" y2="48" stroke="currentColor" opacity="0.16" strokeWidth="2" />
              <polyline
                fill="none"
                stroke="currentColor"
                opacity="0.2"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={savingsMomentumLine.points}
              />
              <polyline
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={savingsMomentumLine.points}
              />
            </svg>
          </div>
        </div>
      )}
    </motion.div>
  </AnimatePresence>
  <div className="mt-2 flex justify-center gap-1">
    {[0, 1, 2].map((dot) => (
      <button
        key={`overview-dot-${dot}`}
        onClick={() => setOverviewIndex(dot)}
        className={`h-1.5 rounded-full transition-all ${overviewIndex === dot ? 'w-4 bg-primary' : 'w-1.5 bg-border'}`}
      />
    ))}
  </div>
</motion.div>
  );
};
