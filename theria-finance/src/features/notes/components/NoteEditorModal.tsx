import React, { useEffect, useState } from 'react';
import { Pin, Trash2 } from '@/shared/icons';
import { useData } from '../../../core/state/DataContext';
import { useAlert } from '../../../core/state/AlertContext';
import type { Note } from '../../../core/domain/types';
import { CompactFormModal } from '../../../shared/components/CompactFormModal';
import { localDayKey } from '../../../shared/lib/dayKeys';
import { cn } from '../../../shared/components/ui/utils';

interface NoteEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** The note being edited; omit to write a new one. */
  note?: Note | null;
  /** Day a new note starts on (the calendar passes its selected day). */
  initialDate?: string;
}

const FIELD_CLASS =
  'w-full rounded-xl border border-border bg-input-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring';

export const NoteEditorModal: React.FC<NoteEditorModalProps> = ({
  isOpen,
  onClose,
  note = null,
  initialDate,
}) => {
  const { addNote, updateNote, deleteNote } = useData();
  const { showAddAlert, showUpdateAlert, showDeleteAlert, showErrorAlert } = useAlert();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [date, setDate] = useState(() => localDayKey(new Date()));
  const [pinned, setPinned] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Load the form each time it opens; live data updates while it is open must
  // not overwrite what is being typed.
  useEffect(() => {
    if (!isOpen) return;
    setTitle(note?.title ?? '');
    setBody(note?.body ?? '');
    setDate(note?.date ?? initialDate ?? localDayKey(new Date()));
    setPinned(Boolean(note?.pinned));
    setConfirmingDelete(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, note?.id, initialDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedBody = body.trim();
    const finalTitle = title.trim() || trimmedBody.split('\n')[0].slice(0, 60);
    if (!finalTitle) {
      showErrorAlert('Empty note', 'Write a title or some text first.');
      return;
    }

    const fields = {
      title: finalTitle,
      body: trimmedBody,
      date: date || localDayKey(new Date()),
      pinned,
    };
    if (note) {
      updateNote(note.id, fields);
      showUpdateAlert('Note', finalTitle);
    } else {
      addNote(fields);
      showAddAlert('Note', finalTitle);
    }
    onClose();
  };

  const handleDelete = () => {
    if (!note) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    deleteNote(note.id);
    showDeleteAlert('Note', note.title);
    onClose();
  };

  return (
    <CompactFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={note ? 'Edit Note' : 'New Note'}
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        aria-label="Note title"
        className={FIELD_CLASS}
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write something…"
        aria-label="Note text"
        rows={6}
        className={cn(FIELD_CLASS, 'resize-none')}
      />
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Note date"
          className={cn(FIELD_CLASS, 'min-w-0 flex-1')}
        />
        <button
          type="button"
          onClick={() => setPinned((value) => !value)}
          aria-pressed={pinned}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
            pinned
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <Pin size={13} strokeWidth={2.5} />
          Pin
        </button>
      </div>
      {note && (
        <button
          type="button"
          onClick={handleDelete}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
            confirmingDelete
              ? 'bg-destructive text-white'
              : 'bg-destructive/10 text-destructive hover:bg-destructive/20',
          )}
        >
          <Trash2 size={14} />
          {confirmingDelete ? 'Tap again to delete' : 'Delete note'}
        </button>
      )}
    </CompactFormModal>
  );
};
