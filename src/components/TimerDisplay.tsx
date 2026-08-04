import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Clock, Zap, CheckCircle2, AlertTriangle, Plus, Tag } from 'lucide-react';
import { formatDuration, formatTimestamp, formatRelativeTime } from '../utils/formatters';
import { TimerSettings, ResetLog } from '../types';

interface TimerDisplayProps {
  elapsedMs: number;
  isRunning: boolean;
  lastResetTimestamp: number | null;
  lastResetLog: ResetLog | null;
  onStart: () => void;
  onPause: () => void;
  onReset: (note?: string) => void;
  settings: TimerSettings;
  resetsCount: number;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  elapsedMs,
  isRunning,
  lastResetTimestamp,
  lastResetLog,
  onStart,
  onPause,
  onReset,
  settings,
  resetsCount,
}) => {
  const [quickNote, setQuickNote] = useState('');
  const [isResetFlashing, setIsResetFlashing] = useState(false);

  const handleResetClick = () => {
    setIsResetFlashing(true);
    onReset(quickNote.trim() ? quickNote.trim() : undefined);
    setQuickNote('');
    setTimeout(() => setIsResetFlashing(false), 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleResetClick();
    }
  };

  const formattedTime = formatDuration(elapsedMs);

  // Calculate target alert indicator if set
  const isTargetExceeded =
    settings.targetIntervalMs !== null && elapsedMs >= settings.targetIntervalMs;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden transition-all">
      {/* Background active glow effect when running */}
      {isRunning && (
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
      )}

      {/* Target interval status warning badge */}
      {isTargetExceeded && (
        <div className="mb-4 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2 animate-pulse">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Target threshold ({formatDuration(settings.targetIntervalMs!)}) reached!</span>
        </div>
      )}


      {/* Top status bar */}
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-4">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isRunning ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'
            }`}
          />
          <span className="font-semibold uppercase tracking-wider text-[10px]">
            {isRunning ? 'Timer Running' : 'Timer Paused'}
          </span>
        </div>

        {lastResetTimestamp ? (
          <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 font-medium">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            <span>Last Reset: {formatTimestamp(lastResetTimestamp)}</span>
            <span className="text-zinc-400">({formatRelativeTime(lastResetTimestamp)})</span>
          </div>
        ) : (
          <span className="text-zinc-400 italic">No resets logged yet</span>
        )}
      </div>

      {/* Main Digital Clock Display */}
      <div className="text-center my-6 sm:my-8">
        <div
          className={`font-mono font-bold tracking-tight text-5xl sm:text-7xl lg:text-8xl transition-all duration-150 ${
            isResetFlashing
              ? 'text-indigo-600 dark:text-indigo-400 scale-95'
              : 'text-zinc-900 dark:text-zinc-50'
          }`}
          id="main-timer-clock"
        >
          {formattedTime}
        </div>

        {/* Subtitle describing current lap/interval */}
        <p className="mt-3 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium">
          {resetsCount === 0
            ? 'Elapsed time since start • Press RESET to log time difference'
            : `Current Interval #${resetsCount + 1} since last reset`}
        </p>
      </div>

      {/* Quick note input prior to reset */}
      <div className="max-w-md mx-auto mb-6">
        <div className="relative flex items-center">
          <Tag className="w-4 h-4 absolute left-3.5 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Optional tag or note for next reset (e.g. Lap 1, Workout, Call)"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            id="quick-note-input"
          />
        </div>
      </div>

      {/* Controls: Giant RESET button & Play/Pause */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
        {/* Main RESET button */}
        <button
          onClick={handleResetClick}
          className="w-full sm:flex-1 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-lg rounded-2xl shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 transition-all flex items-center justify-center gap-2 group cursor-pointer active:scale-[0.98]"
          id="reset-timer-btn"
        >
          <RotateCcw className="w-5 h-5 group-hover:-rotate-90 transition-transform duration-300" />
          <span>LOG & RESET</span>
        </button>

        {/* Start / Pause control */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {isRunning ? (
            <button
              onClick={onPause}
              className="flex-1 sm:flex-none py-4 px-5 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50 hover:bg-amber-200 dark:hover:bg-amber-900/50 font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="pause-timer-btn"
            >
              <Pause className="w-5 h-5 fill-current" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              onClick={onStart}
              className="flex-1 sm:flex-none py-4 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="start-timer-btn"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start</span>
            </button>
          )}
        </div>
      </div>

      {/* Last reset summary pill */}
      {lastResetLog && (
        <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Latest Logged Interval (#{lastResetLog.resetIndex}):</span>
            <strong className="text-zinc-800 dark:text-zinc-200 font-mono">
              {formatDuration(lastResetLog.intervalMs)}
            </strong>
          </div>
          {lastResetLog.note && (
            <span className="truncate max-w-[180px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-300">
              "{lastResetLog.note}"
            </span>
          )}
        </div>
      )}
    </div>
  );
};
