import type { LedgerRecord } from '../../../core/domain/types';

/** What both dashboard overview cards are fed, in advanced and simple mode alike. */
export interface OverviewCardProps {
  /** Records inside the period the dashboard is showing. */
  records: LedgerRecord[];
  totalIncome: number;
  totalExpenses: number;
  previousIncome: number;
  previousExpenses: number;
  formatCurrency: (amount: number) => string;
  onNavigate?: (screen: string) => void;
  /** Layout classes from the host (grid order, for instance). */
  className?: string;
}
