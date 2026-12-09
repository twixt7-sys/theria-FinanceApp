import { STORAGE_KEYS } from '../constants/appStorage';

export const SIMPLE_DASHBOARD_WIDGET_IDS = [
  'balance',
  'quickActions',
  'spending',
  'incomeSources',
  'activity',
  'budgets',
  'savings',
  'accounts',
  'financeOverview',
  'trendsOverview',
] as const;

export type SimpleDashboardWidgetId = (typeof SIMPLE_DASHBOARD_WIDGET_IDS)[number];

/** Layout entries are widget ids plus any number of divider instances ("divider-<n>"). */
export type SimpleDashboardLayoutId = string;

export const isDividerId = (id: string) => /^divider(-\d+)?$/.test(id);

export const DEFAULT_SIMPLE_DASHBOARD_LAYOUT: SimpleDashboardLayoutId[] = [
  'balance',
  'quickActions',
];

export function readSimpleDashboardLayout(): SimpleDashboardLayoutId[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.simpleDashboardLayout);
    if (!stored) return [...DEFAULT_SIMPLE_DASHBOARD_LAYOUT];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [...DEFAULT_SIMPLE_DASHBOARD_LAYOUT];
    const valid = parsed.filter(
      (id): id is SimpleDashboardLayoutId =>
        typeof id === 'string' &&
        ((SIMPLE_DASHBOARD_WIDGET_IDS as readonly string[]).includes(id) || isDividerId(id)),
    );
    const unique = [...new Set(valid)];
    // The balance card is the dashboard's core and can never be removed.
    // (Older layouts may still contain 'buddy'; the id filter above drops it —
    // Terry floats over every screen now instead of living in the layout.)
    if (!unique.includes('balance')) unique.unshift('balance');
    return unique;
  } catch {
    return [...DEFAULT_SIMPLE_DASHBOARD_LAYOUT];
  }
}

export function writeSimpleDashboardLayout(layout: SimpleDashboardLayoutId[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.simpleDashboardLayout, JSON.stringify(layout));
  } catch {
    /* session-only */
  }
}
