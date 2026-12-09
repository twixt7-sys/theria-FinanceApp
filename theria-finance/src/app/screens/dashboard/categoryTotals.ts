import type { Category, LedgerRecord, Stream } from '../../../core/domain/types';

export interface CategoryTotal {
  id: string;
  name: string;
  total: number;
  color: string;
}

/** The five biggest stream categories for one record type, largest first. */
export const totalsByCategory = (
  records: readonly LedgerRecord[],
  type: 'expense' | 'income',
  streams: readonly Stream[],
  categories: readonly Category[],
): CategoryTotal[] => {
  const bucket = new Map<string, CategoryTotal>();
  records
    .filter((r) => r.type === type)
    .forEach((r) => {
      const stream = streams.find((s) => s.id === r.streamId);
      const categoryId = stream?.categoryId || 'uncategorized';
      const category = categories.find((c) => c.id === categoryId);
      const current = bucket.get(categoryId);
      if (current) {
        current.total += r.amount;
      } else {
        bucket.set(categoryId, {
          id: categoryId,
          name: category?.name || 'Uncategorized',
          total: r.amount,
          color: category?.color || stream?.color || (type === 'income' ? '#10B981' : '#6B7280'),
        });
      }
    });
  return Array.from(bucket.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);
};
