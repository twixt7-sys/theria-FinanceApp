import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Newspaper, Clock3 } from '@/shared/icons';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../../core/state/DataContext';
import { useCurrency } from '../../core/state/CurrencyContext';
import { useSimpleMode } from '../../core/state/SimpleModeContext';
import { AnalysisScreen } from '../../features/analysis/screens/AnalysisScreen';
import { SimpleDashboard } from './SimpleDashboard';
import { FinanceOverviewCard } from './dashboard/FinanceOverviewCard';
import { TrendsOverviewCard } from './dashboard/TrendsOverviewCard';
import { totalsByCategory } from './dashboard/categoryTotals';
import { DashboardTimeRange } from '../../shared/components/DashboardTimeRange';
import { formatCompactCurrency } from '../../shared/lib/compactCurrency';
import type { TimeFilterValue } from '../../shared/components/TimeFilter';

type HomeTab = 'dashboard' | 'newsfeed' | 'analysis';

interface HomeScreenProps {
  onNavigate?: (screen: string) => void;
  timeFilter?: TimeFilterValue;
  onTimeFilterChange?: (value: TimeFilterValue) => void;
  currentDate?: Date;
  onNavigateDate?: (direction: 'prev' | 'next') => void;
  activeTab?: HomeTab;
  onActiveTabChange?: (tab: HomeTab) => void;
  onOpenTimeFilter?: () => void;
  onQuickAddRecord?: (type: 'income' | 'expense' | 'transfer') => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  timeFilter,
  currentDate,
  activeTab: activeTabProp,
  onActiveTabChange,
  onOpenTimeFilter,
  onQuickAddRecord,
}) => {
  const { records, streams, accounts, categories } = useData();
  const { simpleMode } = useSimpleMode();
  const [localActiveTab, setLocalActiveTab] = useState<HomeTab>('dashboard');
  const activeTab = activeTabProp ?? localActiveTab;
  const setActiveTab = onActiveTabChange ?? setLocalActiveTab;
  const [showNavToggle, setShowNavToggle] = useState(true);

  const activeTimeFilter = timeFilter ?? 'month';
  const activeDate = currentDate ?? new Date();

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  
  const getFilteredRecords = () => {
    const now = currentDate || new Date();
    return records.filter(r => {
      const recordDate = new Date(r.date);
      switch (timeFilter) {
        case 'day':
          return recordDate.toDateString() === now.toDateString();
        case 'week': {
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay());
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          return recordDate >= weekStart && recordDate <= weekEnd;
        }
        case 'month':
          return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
        case 'quarter': {
          const quarter = Math.floor(now.getMonth() / 3);
          const recordQuarter = Math.floor(recordDate.getMonth() / 3);
          return recordQuarter === quarter && recordDate.getFullYear() === now.getFullYear();
        }
        case 'year':
          return recordDate.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    });
  };

  const filteredRecords = getFilteredRecords();

  const totalIncome = filteredRecords
    .filter(r => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpenses = filteredRecords
    .filter(r => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const prevPeriodRecords = useMemo(() => {
    const now = currentDate || new Date();
    return records.filter((r) => {
      const recordDate = new Date(r.date);
      switch (timeFilter) {
        case 'day': {
          const prev = new Date(now);
          prev.setDate(now.getDate() - 1);
          return recordDate.toDateString() === prev.toDateString();
        }
        case 'week': {
          const start = new Date(now);
          start.setDate(now.getDate() - now.getDay() - 7);
          const end = new Date(start);
          end.setDate(start.getDate() + 6);
          return recordDate >= start && recordDate <= end;
        }
        case 'month': {
          const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          return recordDate.getMonth() === prev.getMonth() && recordDate.getFullYear() === prev.getFullYear();
        }
        case 'quarter': {
          const currentQuarter = Math.floor(now.getMonth() / 3);
          const prevQuarter = currentQuarter === 0 ? 3 : currentQuarter - 1;
          const prevYear = currentQuarter === 0 ? now.getFullYear() - 1 : now.getFullYear();
          return Math.floor(recordDate.getMonth() / 3) === prevQuarter && recordDate.getFullYear() === prevYear;
        }
        case 'year':
          return recordDate.getFullYear() === now.getFullYear() - 1;
        default:
          return false;
      }
    });
  }, [records, currentDate, timeFilter]);

  const previousIncome = prevPeriodRecords.filter((r) => r.type === 'income').reduce((sum, r) => sum + r.amount, 0);
  const previousExpenses = prevPeriodRecords.filter((r) => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0);

  // App-wide main-currency formatter (follows the currency set in settings).
  const { formatMoney: formatCurrency } = useCurrency();

  // Text sizing for the circular balance ring — mirrors SimpleDashboard.
  // Single line always — the compact format is short, so scale the font instead of wrapping.
  const formattedBalance = formatCompactCurrency(totalBalance, formatCurrency);
  const balanceTextClass =
    formattedBalance.length > 11
      ? 'text-xs'
      : formattedBalance.length > 9
        ? 'text-sm'
        : formattedBalance.length > 7
          ? 'text-base'
          : 'text-xl';

  const amountTextClass = (formatted: string) =>
    formatted.length > 14
      ? 'text-[10px]'
      : formatted.length > 11
        ? 'text-[11px]'
        : formatted.length > 8
          ? 'text-xs'
          : 'text-sm';

  const expenseByCategory = useMemo(
    () => totalsByCategory(filteredRecords, 'expense', streams, categories),
    [filteredRecords, streams, categories],
  );

  const incomeByCategory = useMemo(
    () => totalsByCategory(filteredRecords, 'income', streams, categories),
    [filteredRecords, streams, categories],
  );

  const overviewProps = {
    records: filteredRecords,
    totalIncome,
    totalExpenses,
    previousIncome,
    previousExpenses,
    formatCurrency,
    onNavigate,
  };

  useEffect(() => {
    if (simpleMode && activeTab !== 'dashboard') {
      setActiveTab('dashboard');
    }
  }, [simpleMode, activeTab, setActiveTab]);

  return (  
    <div className="space-y-4 pb-6 w-full">
      {/* Top toggle */}
      <AnimatePresence initial={false}>
        {showNavToggle && !simpleMode && (
          <motion.div
            key="nav-toggle"
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex w-full rounded-xl bg-card border border-border shadow-sm p-0.5">
              <button
                onClick={() => setActiveTab('analysis')}
                className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'analysis'
                    ? 'bg-primary text-white shadow'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Analysis
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'dashboard'
                    ? 'bg-primary text-white shadow'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('newsfeed')}
                className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'newsfeed'
                    ? 'bg-primary text-white shadow'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Newsfeed
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeTab === 'dashboard' && simpleMode && (
        <SimpleDashboard
          totalBalance={totalBalance}
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
          netFlow={totalIncome - totalExpenses}
          formatCurrency={formatCurrency}
          timeFilter={activeTimeFilter}
          currentDate={activeDate}
          onOpenTimeFilter={onOpenTimeFilter}
          records={filteredRecords}
          streams={streams}
          topSpending={expenseByCategory}
          topIncome={incomeByCategory}
          previousIncome={previousIncome}
          previousExpenses={previousExpenses}
          onNavigate={onNavigate}
          onQuickAddRecord={onQuickAddRecord}
        />
      )}

      {activeTab === 'dashboard' && !simpleMode && (
        <div className="space-y-4">
          <DashboardTimeRange
            timeFilter={activeTimeFilter}
            currentDate={activeDate}
            onChangeClick={onOpenTimeFilter}
            action={
              <button
                type="button"
                onClick={() => setShowNavToggle(!showNavToggle)}
                className={`shrink-0 p-2 rounded-lg transition-all duration-200 transform hover:scale-105 ${
                  showNavToggle
                    ? 'bg-primary/15 text-primary ring-1 ring-primary/25 shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
                title="Toggle dashboard tabs"
                aria-pressed={showNavToggle}
              >
                {showNavToggle ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
            }
          />

          {/* Balance overview — mirrors the simple-mode balance widget, with
              previous-period comparisons for the advanced view */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl border border-border/50 bg-slate-100 p-4 shadow-sm dark:bg-slate-800/60 sm:p-5"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-primary/10 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl"
            />

            <div className="relative flex items-center gap-4 sm:gap-5">
              <div data-tour="home-balance" className="flex shrink-0 flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={onNavigate ? () => onNavigate('accounts') : undefined}
                  disabled={!onNavigate}
                  aria-label="View accounts"
                  className="rounded-full border border-border/40 bg-card/40 p-1.5 shadow-sm transition-transform duration-300 hover:scale-[1.03] active:scale-95 disabled:pointer-events-none"
                >
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-[6px] border-primary bg-card px-3 text-center shadow-inner sm:h-32 sm:w-32">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Balance
                    </span>
                    <span
                      className={`mt-0.5 w-full whitespace-nowrap font-bold tracking-tight tabular-nums text-foreground ${balanceTextClass}`}
                      title={formatCurrency(totalBalance)}
                    >
                      {formattedBalance}
                    </span>
                  </div>
                </button>
                <p className="max-w-32 text-center text-[10px] font-medium leading-tight text-muted-foreground sm:max-w-36">
                  {filteredRecords.length} {filteredRecords.length === 1 ? 'record' : 'records'} this
                  period
                </p>
              </div>

              <div data-tour="home-flows" className="flex min-w-0 flex-1 flex-col gap-2">
                {[
                  {
                    label: 'Income',
                    value: totalIncome,
                    prev: previousIncome,
                    bg: 'bg-emerald-500/10',
                    text: 'text-emerald-600 dark:text-emerald-400',
                  },
                  {
                    label: 'Expenses',
                    value: totalExpenses,
                    prev: previousExpenses,
                    bg: 'bg-destructive/10',
                    text: 'text-destructive',
                  },
                  {
                    label: 'Net flow',
                    value: totalIncome - totalExpenses,
                    prev: previousIncome - previousExpenses,
                    bg: 'bg-blue-500/10',
                    text: 'text-blue-600 dark:text-blue-400',
                  },
                ].map((row) => {
                  const formatted = formatCurrency(row.value);
                  return (
                    <button
                      key={row.label}
                      type="button"
                      onClick={onNavigate ? () => onNavigate('records') : undefined}
                      disabled={!onNavigate}
                      className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none ${row.bg}`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium leading-tight text-muted-foreground">
                          {row.label}
                        </p>
                        <p
                          className={`break-words font-bold tabular-nums ${amountTextClass(formatted)} ${row.text}`}
                        >
                          {row.label === 'Net flow' && row.value >= 0 ? '+' : ''}
                          {formatted}
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-[10px] leading-tight text-muted-foreground/80 tabular-nums">
                        Prev
                        <br />
                        {formatCurrency(row.prev)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
          {/* Overview carousel + visual insights */}
          <div data-tour="home-overview" className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FinanceOverviewCard {...overviewProps} />
            <TrendsOverviewCard {...overviewProps} />
          </div>

        </div>
      )}
      {activeTab === 'analysis' && !simpleMode && (
          <AnalysisScreen showInlineFilter={false} />
      )}
      {activeTab === 'newsfeed' && !simpleMode && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="mx-auto max-w-lg text-center space-y-3">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Newspaper size={24} className="text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold">Newsfeed is coming soon</h3>
              <p className="text-sm text-muted-foreground">
                We are preparing smarter finance stories, market highlights, and personalized updates for this section.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <Clock3 size={13} />
              Under development
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};