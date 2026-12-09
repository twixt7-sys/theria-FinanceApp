import React from 'react';
import { Pin } from '@/shared/icons';
import type { Note } from '../../../core/domain/types';
import { formatDayKey } from '../../../shared/lib/dayKeys';
import { accentVars } from '../../../shared/theme/moduleAccents';

interface NoteCardProps {
  note: Note;
  onOpen: (note: Note) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onOpen }) => (
  <button
    type="button"
    onClick={() => onOpen(note)}
    style={accentVars('notes')}
    className="flex w-full flex-col gap-1 rounded-2xl border border-border/50 bg-card p-4 text-left shadow-sm transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
  >
    <span className="flex items-center justify-between gap-2">
      <span className="truncate text-sm font-semibold text-foreground">{note.title}</span>
      {note.pinned && (
        <Pin size={14} strokeWidth={2.5} aria-label="Pinned" className="module-accent-text shrink-0" />
      )}
    </span>
    {note.body && (
      <span className="line-clamp-3 whitespace-pre-wrap break-words text-[13px] text-muted-foreground">
        {note.body}
      </span>
    )}
    <span className="text-[11px] font-medium text-muted-foreground/80">
      {formatDayKey(note.date, { month: 'short', day: 'numeric', year: 'numeric' })}
    </span>
  </button>
);
