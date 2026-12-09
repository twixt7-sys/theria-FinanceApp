import type { Note } from '../../../core/domain/types';

/** Pinned first, then the latest day, then the most recently written. */
export const sortNotes = (notes: readonly Note[]): Note[] =>
  [...notes].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      b.date.localeCompare(a.date) ||
      b.createdAt.localeCompare(a.createdAt),
  );
