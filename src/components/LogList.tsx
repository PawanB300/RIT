import React, { useState, useMemo } from 'react';
import {
  Clock,
  Search,
  Copy,
  Trash2,
  Edit2,
  ArrowUpRight,
  ArrowDownRight,
  Tag,
  Check,
  Calendar,
} from 'lucide-react';
import {
  formatDuration,
  formatTimestamp,
  formatFullDateTime,
  formatDelta,
} from '../utils/formatters';
import { ResetLog, TimerStats } from '../types';

interface LogListProps {
  logs: ResetLog[];
  stats: TimerStats;
  onDeleteLog: (id: string) => void;
  onEditNote: (log: ResetLog) => void;
}

export const LogList: React.FC<LogListProps> = ({
  logs,
  stats,
  onDeleteLog,
  onEditNote,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Always capped to 50 logs max, sorted newest first
  const filteredLogs = useMemo(() => {
    let list = logs.slice(0, 50);

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (log) =>
          log.resetIndex.toString().includes(term) ||
          (log.note && log.note.toLowerCase().includes(term)) ||
          formatDuration(log.intervalMs).toLowerCase().includes(term) ||
          formatTimestamp(log.timestamp).toLowerCase().includes(term)
      );
    }

    return list;
  }, [logs, searchTerm]);

  const handleCopyLog = (log: ResetLog) => {
    const text = `Reset #${log.resetIndex}: ${formatDuration(
      log.intervalMs
    )} (Logged at ${formatFullDateTime(log.timestamp)})${
      log.note ? ` - ${log.note}` : ''
    }`;
    navigator.clipboard.writeText(text);
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (logs.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center my-6 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto mb-3">
          <Clock className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
          No Resets Logged Yet
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1">
          Tap <strong className="text-indigo-600 dark:text-indigo-400">LOG & RESET</strong> on the timer above to record exact interval differences.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm my-6">
      {/* Header section with top 50 count badge */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Recent Reset Log
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 font-mono font-bold border border-indigo-200 dark:border-indigo-800/60">
              Top {filteredLogs.length} Entries
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Newest entries first • Max 50 logs stored
          </p>
        </div>
      </div>

      {/* Search Input Bar */}
      {logs.length > 5 && (
        <div className="my-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search top 50 logs..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              id="search-logs-input"
            />
          </div>
        </div>
      )}

      {/* Log list items */}
      <div className="space-y-3 mt-4" id="logs-container">
        {filteredLogs.map((log) => {
          const delta = formatDelta(log.intervalMs, stats.avgIntervalMs);
          const isExtremeMin = log.intervalMs === stats.minIntervalMs && stats.totalResets > 1;
          const isExtremeMax = log.intervalMs === stats.maxIntervalMs && stats.totalResets > 1;

          return (
            <div
              key={log.id}
              className="p-3.5 sm:p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-800/30 hover:border-indigo-300 dark:hover:border-indigo-800/80 transition-all flex items-center justify-between gap-3 group"
            >
              {/* Left Column: Index, Time Difference, Timestamp */}
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center justify-center shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold font-mono text-xs sm:text-sm border border-indigo-200/60 dark:border-indigo-800/50">
                  #{log.resetIndex}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Time difference display (Weeks, Days, Hours, Mins, Secs) */}
                    <span className="font-mono font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-50 tracking-tight">
                      {formatDuration(log.intervalMs)}
                    </span>

                    {/* Fastest / Slowest highlight badge */}
                    {isExtremeMin && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                        Fastest
                      </span>
                    )}
                    {isExtremeMax && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                        Slowest
                      </span>
                    )}
                  </div>

                  {/* Absolute timestamp details */}
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-zinc-400" />
                      {formatFullDateTime(log.timestamp)}
                    </span>
                    {log.note && (
                      <span className="bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-700 dark:text-zinc-300 font-medium text-[10px]">
                        Tag: {log.note}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Actions (Note edit, copy, delete) */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onEditNote(log)}
                  className="p-1.5 text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  title="Add or edit note"
                  id={`edit-note-${log.id}`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => handleCopyLog(log)}
                  className="p-1.5 text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  title="Copy log text"
                  id={`copy-log-${log.id}`}
                >
                  {copiedId === log.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  onClick={() => onDeleteLog(log.id)}
                  className="p-1.5 text-zinc-400 hover:text-red-600 dark:text-zinc-500 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                  title="Delete log entry"
                  id={`delete-log-${log.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

