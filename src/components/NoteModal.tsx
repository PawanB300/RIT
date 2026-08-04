import React, { useState, useEffect } from 'react';
import { X, Tag, FileText, Check } from 'lucide-react';
import { ResetLog } from '../types';
import { formatDuration } from '../utils/formatters';

interface NoteModalProps {
  log: ResetLog | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (logId: string, note: string) => void;
}

export const NoteModal: React.FC<NoteModalProps> = ({
  log,
  isOpen,
  onClose,
  onSave,
}) => {
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (log) {
      setNoteText(log.note || '');
    }
  }, [log]);

  if (!isOpen || !log) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(log.id, noteText.trim());
    onClose();
  };

  const quickTags = ['Lap', 'Workout', 'Shift', 'Break', 'Task Completed', 'Check in'];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 rounded-lg"
          id="close-note-modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Tag className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Edit Note for Reset #{log.resetIndex}
          </h3>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
          Time difference: <strong className="font-mono text-zinc-800 dark:text-zinc-200">{formatDuration(log.intervalMs)}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Note or Label
            </label>
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add details about what happened during this interval..."
              className="w-full p-3 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5">
              Quick Preset Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {quickTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setNoteText((prev) => (prev ? `${prev} • ${tag}` : tag))}
                  className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 text-zinc-700 dark:text-zinc-300 transition-colors"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-colors flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save Note</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
