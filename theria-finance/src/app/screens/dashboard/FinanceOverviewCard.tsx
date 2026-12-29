import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from '@/shared/icons';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../../../core/state/DataContext';
import { cn } from '../../../shared/components/ui/utils';
import { formatCompactCurrency } from '../../../shared/lib/compactCurrency';
import { totalsByCategory, type CategoryTotal } from './categoryTotals';
import type { OverviewCardProps } from './overviewTypes';

/** Spending and income breakdown by category, as a donut that flips between the two. */
export const FinanceOverviewCard: React.FC<OverviewCardProps> = ({
  records,
  totalIncome,
  totalExpenses,
  previousIncome,
  formatCurrency,
  onNavigate,
  className,
}) => {
  const { streams, categories, savings } = useData();
  const [financeOverviewIndex, setFinanceOverviewIndex] = useState(0);
  const [selectedSpendingCategory, setSelectedSpendingCategory] = useState<string | null>(null);
  const [selectedIncomeCategory, setSelectedIncomeCategory] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFinanceOverviewIndex((prev) => (prev + 1) % 2);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const expenseByCategory = useMemo(
    () => totalsByCategory(records, 'expense', streams, categories),
    [records, streams, categories],
  );
  const incomeByCategory = useMemo(
    () => totalsByCategory(records, 'income', streams, categories),
    [records, streams, categories],
  );

  const buildDonutItems = (
    byCategory: CategoryTotal[],
    periodTotal: number,
  ) => {
    const items = [...byCategory];
    const topTotal = items.reduce((sum, i) => sum + i.total, 0);
    const remainder = Math.max(periodTotal - topTotal, 0);
    if (remainder > 0.01) {
      items.push({ id: 'other', name: 'Other', total: remainder, color: '#94A3B8' });
    }
    return items;
  };

  const buildDonutSegments = (
    items: ReturnType<typeof buildDonutItems>,
    periodTotal: number,
  ) => {
    const total = periodTotal || 0;
    if (!total || items.length === 0) return [];

    const cx = 50;
    const cy = 50;
    const r = 36;

    const polarToCartesian = (angleDeg: number) => {
      const a = (angleDeg - 90) * (Math.PI / 180);
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    };

    const describeArc = (startAngle: number, endAngle: number) => {
      const start = polarToCartesian(startAngle);
      const end = polarToCartesian(endAngle);
      const delta = endAngle - startAngle;
      const largeArcFlag = delta <= 180 ? 0 : 1;
      return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
    };

    let startAngle = -90;
    return items
      .map((item) => {
        const pct = item.total / total;
        // An arc that ends where it starts draws nothing, so a lone category
        // stops a hair short of the full circle.
        const sweep = Math.min(pct * 360, 359.99);
        const endAngle = startAngle + sweep;
        const d = describeArc(startAngle, endAngle);
        const seg = {
          id: item.id,
          name: item.name,
          total: item.total,
          color: item.color,
          pct,
          d,
        };
        startAngle = endAngle;
        return seg;
      })
      .filter((s) => s.total > 0 && s.pct > 0);
  };

  const expenseDonutItems = useMemo(
    () => buildDonutItems(expenseByCategory, totalExpenses),
    [expenseByCategory, totalExpenses],
  );

  const incomeDonutItems = useMemo(
    () => buildDonutItems(incomeByCategory, totalIncome),
    [incomeByCategory, totalIncome],
  );

  const spendingDonutSegments = useMemo(
    () => buildDonutSegments(expenseDonutItems, totalExpenses),
    [expenseDonutItems, totalExpenses],
  );

  const incomeDonutSegments = useMemo(
    () => buildDonutSegments(incomeDonutItems, totalIncome),
    [incomeDonutItems, totalIncome],
  );

  const selectedSpendingSegment = useMemo(() => {
    if (!spendingDonutSegments.length) return null;
    return (
      spendingDonutSegments.find((s) => s.id === selectedSpendingCategory) ||
      spendingDonutSegments[0]
    );
  }, [spendingDonutSegments, selectedSpendingCategory]);

  const selectedIncomeSegment = useMemo(() => {
    if (!incomeDonutSegments.length) return null;
    return (
      incomeDonutSegments.find((s) => s.id === selectedIncomeCategory) || incomeDonutSegments[0]
    );
  }, [incomeDonutSegments, selectedIncomeCategory]);

  const spendingInsightChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onClick?: () => void }> = [];
    const net = totalIncome - totalExpenses;
    chips.push({
      id: 'net',
      label: net >= 0 ? `Net positive ${formatCurrency(net)}` : `Net negative ${formatCurrency(net)}`,
    });
    if (expenseByCategory[0]) {
      chips.push({
        id: 'top-cat',
        label: `Top spend: ${expenseByCategory[0].name}`,
        onClick: () => setSelectedSpendingCategory(expenseByCategory[0].id),
      });
    }
    const closeGoals = savings.filter((s) => s.target > 0 && s.current / s.target >= 0.8).length;
    if (closeGoals > 0) {
      chips.push({
        id: 'goals',
        label: `${closeGoals} goal(s) almost complete`,
        onClick: () => onNavigate?.('savings'),
      });
    }
    return chips;
  }, [totalIncome, totalExpenses, expenseByCategory, savings, onNavigate]);

  const incomeInsightChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onClick?: () => void }> = [];
    const net = totalIncome - totalExpenses;
    const incomeDelta = totalIncome - previousIncome;
    chips.push({
      id: 'total',
      label: `Total income ${formatCurrency(totalIncome)}`,
    });
    if (previousIncome > 0 || totalIncome > 0) {
      chips.push({
        id: 'delta',
        label:
          incomeDelta >= 0
            ? `Up ${formatCurrency(incomeDelta)} vs prior`
            : `Down ${formatCurrency(Math.abs(incomeDelta))} vs prior`,
      });
    }
    if (incomeByCategory[0]) {
      chips.push({
        id: 'top-source',
        label: `Top source: ${incomeByCategory[0].name}`,
        onClick: () => setSelectedIncomeCategory(incomeByCategory[0].id),
      });
    }
    if (net >= 0 && totalIncome > 0) {
      chips.push({
        id: 'net',
        label: `Net positive ${formatCurrency(net)}`,
      });
    }
    return chips;
  }, [totalIncome, totalExpenses, previousIncome, incomeByCategory]);

  const renderFinanceDonutPanel = (
    mode: 'spending' | 'income',
  ) => {
    const isSpending = mode === 'spending';
    const segments = isSpending ? spendingDonutSegments : incomeDonutSegments;
    const selected = isSpending ? selectedSpendingSegment : selectedIncomeSegment;
    const selectedId = isSpending ? selectedSpendingCategory : selectedIncomeCategory;
    const setSelectedId = isSpending ? setSelectedSpendingCategory : setSelectedIncomeCategory;
    const periodTotal = isSpending ? totalExpenses : totalIncome;
    const chips = isSpending ? spendingInsightChips : incomeInsightChips;
    const centerLabel = isSpending ? 'Top spend' : 'Top source';
    // The hole is narrower than a full amount like ₱6,783.00, so use the short
    // form, as the balance ring does, and step the size down for long ones.
    const centerTotal = selected?.total ?? 0;
    const centerAmount = formatCompactCurrency(centerTotal, formatCurrency);
    const centerAmountClass =
      centerAmount.length > 8 ? 'text-[0.625rem]' : centerAmount.length > 6 ? 'text-xs' : 'text-sm';
    const emptyLabel = isSpending
      ? 'No expense breakdown for this period.'
      : 'No income breakdown for this period.';

    return (
      <div className="space-y-2.5">
        <div className="flex items-center gap-3">
          <div className="relative w-28 h-28 shrink-0">
            {/* Ring and text are both sized in rem, so what fits at one phone width fits at all. */}
            <svg viewBox="0 0 100 100" className="block h-full w-full text-muted-foreground">
              <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="10" fill="none" opacity="0.35" />
              {segments.map((seg) => {
                const active = selectedId === seg.id;
                return (
                  <path
                    key={seg.id}
                    d={seg.d}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={active ? 12 : 10}
                    strokeLinecap="round"
                    opacity={active ? 1 : 0.55}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedId(active ? null : seg.id)}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center tracking-tight px-1">
              <p className="text-[0.625rem] text-muted-foreground">{selected ? centerLabel : 'No data'}</p>
              <p
                className={`whitespace-nowrap font-bold leading-tight ${centerAmountClass}`}
                title={formatCurrency(centerTotal)}
              >
                {centerAmount}
              </p>
              {selected && (
                <p className="text-[0.625rem] text-muted-foreground mt-0.5">
                  {Math.round(selected.pct * 100)}%
                </p>
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">Breakdown</p>
              <p
                className={`text-xs font-semibold ${
                  isSpending ? 'text-foreground' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {formatCurrency(periodTotal)}
              </p>
            </div>

            {segments.length > 0 ? (
              <div className="space-y-1">
                {segments.slice(0, 4).map((seg) => {
                  const active = selectedId === seg.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setSelectedId(active ? null : seg.id)}
                      className={`w-full rounded-full border px-2.5 py-1 text-left flex items-center justify-between gap-2 transition-all ${
                        active
                          ? isSpending
                            ? 'border-primary/40 bg-primary/5'
                            : 'border-emerald-500/40 bg-emerald-500/5'
                          : 'border-border bg-muted/15 hover:bg-muted/25'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        <span className="text-[11px] font-medium truncate">{seg.name}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground shrink-0">
                        {formatCurrency(seg.total)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{emptyLabel}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onClick}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/30 px-2 py-1 text-[11px] hover:bg-muted/50 transition-colors"
            >
              <Sparkles
                size={11}
                className={isSpending ? 'text-primary' : 'text-emerald-500'}
              />
              {chip.label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
<motion.div
      whileHover={{ y: -1 }}
      className={cn('rounded-2xl border border-border/50 bg-card p-4 shadow-sm', className)}
    >
  <div className="flex items-center justify-between mb-2">
    <p className="text-sm font-semibold text-foreground">
      {financeOverviewIndex === 0 ? 'Spending Overview' : 'Income Overview'}
    </p>
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setFinanceOverviewIndex((i) => (i + 1) % 2)}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="Previous overview"
      >
        <ChevronLeft size={13} />
      </button>
      <button
        type="button"
        onClick={() => setFinanceOverviewIndex((i) => (i + 1) % 2)}
        aria-label="Next overview"
        className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <ChevronRight size={13} />
      </button>
    </div>
  </div>

  <AnimatePresence mode="wait">
    <motion.div
      key={`finance-${financeOverviewIndex}`}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.2 }}
    >
      {financeOverviewIndex === 0
        ? renderFinanceDonutPanel('spending')
        : renderFinanceDonutPanel('income')}
    </motion.div>
  </AnimatePresence>

  <div className="mt-2 flex justify-center gap-1">
    {[0, 1].map((dot) => (
      <button
        key={`finance-dot-${dot}`}
        type="button"
        onClick={() => setFinanceOverviewIndex(dot)}
        className={`h-1.5 rounded-full transition-all ${
          financeOverviewIndex === dot ? 'w-4 bg-primary' : 'w-1.5 bg-border'
        }`}
        aria-label={dot === 0 ? 'Spending overview' : 'Income overview'}
      />
    ))}
  </div>
</motion.div>
  );
};
