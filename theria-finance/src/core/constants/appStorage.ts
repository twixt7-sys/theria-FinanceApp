/** Centralized localStorage keys — avoids typos and eases migration. */
export const STORAGE_KEYS = {
  userSession: 'theria-user',
  theme: 'theria-theme',
  currencies: 'theria-currencies',
  simpleMode: 'theria-simple-mode',
  terryVisible: 'theria-terry-visible',
  terrySide: 'theria-terry-side',
  simpleModeHintsDismissed: 'theria-simple-mode-hints-dismissed',
  simpleModeFabGuidesDismissed: 'theria-simple-mode-fab-guides-dismissed',
  simpleDashboardLayout: 'theria-simple-dashboard-layout',
  onboardingPending: 'theria-onboarding-pending',
  firstLaunchDone: 'theria-first-launch-done',
  onboardingInsights: 'theria-onboarding-insights',
  reminderSchedule: 'theria-reminder-schedule',
  tutorialCompleted: 'theria-tutorial-completed',
  tutorialDisabled: 'theria-tutorial-disabled',
  balanceHidden: 'theria-balance-hidden',
  schemaVersion: 'theria-schema-version',
  streakFreezes: 'theria-streak-freezes',
  notifications: 'theria-notifications',
  autoBackup: 'theria-auto-backup',
  lastBackupAt: 'theria-last-backup-at',
  lastCloudSyncAt: 'theria-last-cloud-sync-at',
} as const;

/** One localStorage key per domain collection. */
export const COLLECTION_STORAGE_KEYS = {
  accounts: 'theria-accounts',
  streams: 'theria-streams',
  categories: 'theria-categories',
  records: 'theria-records',
  budgets: 'theria-budgets',
  savings: 'theria-savings',
  notes: 'theria-notes',
} as const;
