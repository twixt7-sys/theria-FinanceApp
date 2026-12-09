import type { CurrencyCode } from '../../shared/lib/currencies';

/** Stored shape. The live balance is derived from records — see `computeBalances`. */
export interface Account {
  id: string;
  name: string;
  /** Balance before any record is applied. Not the balance shown in the UI. */
  initialBalance: number;
  categoryId: string;
  iconName: string;
  color: string;
  isSavings?: boolean;
  /** Archived accounts are tucked away from the main list into the Archive view. */
  archived?: boolean;
  /** Manual sort position within its category, set by drag-and-drop. */
  order?: number;
  createdAt: string;
  bankName?: string;
  accountNumber?: string;
  routingNumber?: string;
  cardType?: 'debit' | 'credit' | 'checking' | 'savings';
  currency?: CurrencyCode;
  /** Visual treatment of the account card. Older data defaults to 'card'. */
  displayStyle?: 'card' | 'wallet' | 'vault';
}

export interface Stream {
  id: string;
  name: string;
  type: 'income' | 'expense' | 'system';
  iconName: string;
  color: string;
  isSystem?: boolean;
  categoryId?: string;
  /** Archived streams are tucked away from the main list into the Archive view. */
  archived?: boolean;
  /** Manual sort position within its category, set by drag-and-drop. */
  order?: number;
  createdAt: string;
}

/**
 * Which kind of entity a category organizes. Each scope is "owned" by one
 * screen — see core/domain/categoryScopes.ts, which also says whether an
 * entity of that scope is required to carry a category (blocking delete).
 */
export const CATEGORY_SCOPES = ['account', 'stream', 'record', 'budget', 'savings'] as const;
export type CategoryScope = (typeof CATEGORY_SCOPES)[number];

export interface Category {
  id: string;
  name: string;
  scope: CategoryScope;
  iconName: string;
  color: string;
  note?: string;
  customSvg?: string;
  /** Manual sort position, set by drag-and-drop. */
  order?: number;
  /**
   * Only meaningful for `scope: 'stream'`: whether this category organizes
   * income streams or expense streams, so the two tabs keep separate category
   * sets. Legacy stream categories with no kind show under both tabs.
   */
  streamKind?: 'income' | 'expense';
  /** Archived categories are hidden from the active lists but can be restored. */
  archived?: boolean;
  createdAt: string;
}

export type RecordType = 'income' | 'expense' | 'transfer' | 'alter';

/**
 * The single source of truth for balance changes.
 *
 * `alter` sets the target account's running balance to `amount` as of `date`,
 * rather than applying a delta — it is how a user says "my real balance is X".
 */
export interface LedgerRecord {
  id: string;
  type: RecordType;
  amount: number;
  fromAccountId?: string;
  toAccountId?: string;
  streamId: string;
  categoryId?: string;
  note?: string;
  date: string;
  /** Optional time of day as 'HH:MM' (24h). Absent on older records. */
  time?: string;
  createdAt: string;
}

export type Period = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

/** Stored shape. Spend is derived from records — see `computeBudgetSpent`. */
export interface Budget {
  id: string;
  streamId?: string;
  name: string;
  categoryId?: string;
  limit: number;
  period: Period;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Savings {
  id: string;
  name: string;
  accountId: string;
  categoryId?: string;
  target: number;
  current: number;
  note: string;
  color: string;
  photoUrl: string;
  iconName: string;
  period: Period;
  startDate: string;
  endDate: string;
  createdAt: string;
  /** 'savings' = open-ended safety net, 'goal' = a specific thing to buy or do. Older data defaults to 'goal'. */
  kind?: 'savings' | 'goal';
  /** Emoji shown as the vault's picture on cards (photoUrl wins when set). */
  emoji?: string;
  /** Archived once the goal/fund is resolved; hidden from the active lists. */
  resolved?: boolean;
}

/** A free-form note, pinned to a day so the calendar can show it there. */
export interface Note {
  id: string;
  title: string;
  body: string;
  /** 'YYYY-MM-DD'. */
  date: string;
  /** Pinned notes sort to the top of the Notes screen. */
  pinned?: boolean;
  createdAt: string;
}

/* --- View shapes: stored data plus its derived fields, as handed to the UI --- */

export type AccountView = Account & { balance: number };
export type BudgetView = Budget & { spent: number };

/** Every collection the app persists, keyed by name. */
export interface TheriaData {
  accounts: Account[];
  streams: Stream[];
  categories: Category[];
  records: LedgerRecord[];
  budgets: Budget[];
  savings: Savings[];
  notes: Note[];
}

export type CollectionKey = keyof TheriaData;

export const COLLECTION_KEYS: CollectionKey[] = [
  'accounts',
  'streams',
  'categories',
  'records',
  'budgets',
  'savings',
  'notes',
];

/** The system stream that absorbs otherwise-unattributed movement. */
export const UNACCOUNTED_STREAM_ID = 'unaccounted';

export const createUnaccountedStream = (): Stream => ({
  id: UNACCOUNTED_STREAM_ID,
  name: 'Unaccounted',
  type: 'system',
  iconName: 'AlertCircle',
  color: '#6B7280',
  isSystem: true,
  createdAt: new Date().toISOString(),
});

export const emptyData = (): TheriaData => ({
  accounts: [],
  streams: [createUnaccountedStream()],
  categories: [],
  records: [],
  budgets: [],
  savings: [],
  notes: [],
});
