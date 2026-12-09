import React, { useState } from 'react';
import { useData } from '../../../core/state/DataContext';
import type { Note } from '../../../core/domain/types';
import { EmptyState } from '../../../shared/components/EmptyState';
import { NoteCard } from '../components/NoteCard';
import { NoteEditorModal } from '../components/NoteEditorModal';
import { sortNotes } from '../lib/sortNotes';

/** Adding lives on the FAB; this screen lists notes and opens one to edit. */
export const NotesScreen: React.FC = () => {
  const { notes } = useData();
  const [editing, setEditing] = useState<Note | null>(null);

  return (
    <>
      {notes.length === 0 ? (
        <EmptyState title="No notes yet" hint="Tap the + button to write your first one." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sortNotes(notes).map((note) => (
            <NoteCard key={note.id} note={note} onOpen={setEditing} />
          ))}
        </div>
      )}

      <NoteEditorModal isOpen={editing !== null} onClose={() => setEditing(null)} note={editing} />
    </>
  );
};
