import { localDayKey } from '../../../shared/lib/dayKeys';

export interface CalendarCell {
  key: string;
  day: number;
  /** False for the spill-over days of the neighbouring months. */
  inMonth: boolean;
}

/** Whole Sunday-to-Saturday weeks covering one month (weeks match the app's week filter). */
export const monthGrid = (year: number, month: number): CalendarCell[] => {
  const first = new Date(year, month, 1);
  const leading = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const length = Math.ceil((leading + daysInMonth) / 7) * 7;

  return Array.from({ length }, (_, index) => {
    const date = new Date(year, month, 1 - leading + index);
    return {
      key: localDayKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === first.getMonth(),
    };
  });
};
