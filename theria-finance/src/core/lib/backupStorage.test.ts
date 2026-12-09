import { describe, expect, it } from 'vitest';
import { emptyData } from '../domain/types';
import { BackupParseError, parseBackupFile } from './backupStorage';

const fileOf = (data: unknown): File =>
  ({ text: async () => JSON.stringify({ app: 'theria', version: 1, data }) }) as File;

describe('parseBackupFile', () => {
  it('accepts a backup made before notes existed', async () => {
    const { notes: _notes, ...legacy } = emptyData();
    await expect(parseBackupFile(fileOf(legacy))).resolves.toMatchObject({ notes: [] });
  });

  it('still rejects a backup missing an original collection', async () => {
    const { records: _records, ...broken } = emptyData();
    await expect(parseBackupFile(fileOf(broken))).rejects.toBeInstanceOf(BackupParseError);
  });

  it('rejects notes that are not a list', async () => {
    await expect(parseBackupFile(fileOf({ ...emptyData(), notes: 'x' }))).rejects.toBeInstanceOf(
      BackupParseError,
    );
  });
});
