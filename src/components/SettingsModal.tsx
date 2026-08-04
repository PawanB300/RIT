import React from 'react';
import { X, Settings, Volume2, Clock, ShieldCheck, Zap, Bell } from 'lucide-react';
import { TimerSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onUpdateSettings: (newSettings: Partial<TimerSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const targetMinutes = settings.targetIntervalMs
    ? Math.floor(settings.targetIntervalMs / 60000)
    : 0;

  const handleTargetChange = (minutesStr: string) => {
    const mins = parseInt(minutesStr, 10);
    if (isNaN(mins) || mins <= 0) {
      onUpdateSettings({ targetIntervalMs: null });
    } else {
      onUpdateSettings({ targetIntervalMs: mins * 60 * 1000 });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 rounded-lg"
          id="close-settings-modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Timer Preferences
          </h3>
        </div>

        <div className="space-y-4 text-sm">
          {/* Milliseconds toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
            <div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                Show Milliseconds
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Display high precision sub-second counter
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showMilliseconds}
              onChange={(e) => onUpdateSettings({ showMilliseconds: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          {/* Sound feedback toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
            <div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                Audio Reset Chime
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Play subtle sound feedback on LOG & RESET
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          {/* Auto start on reset toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
            <div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                Auto-Resume After Reset
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Keep timer running immediately after reset click
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoStartOnReset}
              onChange={(e) => onUpdateSettings({ autoStartOnReset: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          {/* Target Interval Threshold */}
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-amber-500" />
              <span>Target Gap Threshold (Minutes)</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              Highlight timer if interval between resets exceeds this duration (0 to disable)
            </p>
            <input
              type="number"
              min="0"
              max="1440"
              value={targetMinutes || ''}
              onChange={(e) => handleTargetChange(e.target.value)}
              placeholder="e.g. 15 (minutes)"
              className="w-full px-3 py-1.5 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="flex justify-end pt-5">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
