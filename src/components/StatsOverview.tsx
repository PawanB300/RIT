import React from 'react';
import { BarChart3, Clock, Zap, Hourglass, Hash } from 'lucide-react';
import { formatDuration } from '../utils/formatters';
import { TimerStats } from '../types';

interface StatsOverviewProps {
  stats: TimerStats;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats }) => {
  if (stats.totalResets === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 my-6">
      {/* Total Resets */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
          <span className="text-xs font-medium">Total Resets</span>
          <Hash className="w-4 h-4 text-indigo-500" />
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
            {stats.totalResets}
          </div>
          <span className="text-[11px] text-zinc-400">logged intervals</span>
        </div>
      </div>

      {/* Average Interval */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
          <span className="text-xs font-medium">Average Gap</span>
          <BarChart3 className="w-4 h-4 text-indigo-500" />
        </div>
        <div>
          <div className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50 truncate">
            {formatDuration(stats.avgIntervalMs)}
          </div>
          <span className="text-[11px] text-zinc-400">mean time between resets</span>
        </div>
      </div>

      {/* Shortest Interval */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
          <span className="text-xs font-medium">Shortest Gap</span>
          <Zap className="w-4 h-4 text-emerald-500" />
        </div>
        <div>
          <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 truncate">
            {formatDuration(stats.minIntervalMs)}
          </div>
          <span className="text-[11px] text-zinc-400">fastest reset difference</span>
        </div>
      </div>

      {/* Longest Interval */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
          <span className="text-xs font-medium">Longest Gap</span>
          <Hourglass className="w-4 h-4 text-amber-500" />
        </div>
        <div>
          <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 truncate">
            {formatDuration(stats.maxIntervalMs)}
          </div>
          <span className="text-[11px] text-zinc-400">slowest reset difference</span>
        </div>
      </div>
    </div>
  );
};
