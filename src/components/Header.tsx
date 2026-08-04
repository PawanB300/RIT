import React, { useState } from 'react';
import { Timer, Volume2, VolumeX, Settings, Trash2, Smartphone, Check } from 'lucide-react';
import { TimerSettings } from '../types';

interface HeaderProps {
  settings: TimerSettings;
  onUpdateSettings: (newSettings: Partial<TimerSettings>) => void;
  onOpenSettingsModal: () => void;
  onOpenWidgetModal: () => void;
  logCount: number;
  onClearAll: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  onOpenSettingsModal,
  onOpenWidgetModal,
  logCount,
  onClearAll,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearClick = () => {
    if (confirmClear) {
      onClearAll();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
    }
  };

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-30 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-10">
                Interval Logger
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50">
                Reset Tracker
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Measures exact time gap between resets
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Home Screen Widget Button */}
          <button
            onClick={onOpenWidgetModal}
            className="px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800/60 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            title="Send to Home Screen / Floating Widget"
            id="open-widget-modal-btn"
          >
            <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">Add Widget</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            title={settings.soundEnabled ? 'Mute reset chime' : 'Enable reset chime'}
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            id="sound-toggle-btn"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <VolumeX className="w-5 h-5 opacity-60" />
            )}
          </button>

          {/* Settings Modal Toggle */}
          <button
            onClick={onOpenSettingsModal}
            title="Timer Settings"
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            id="settings-modal-btn"
          >
            <Settings className="w-5 h-5" />
          </button>

          {logCount > 0 && (
            <button
              onClick={handleClearClick}
              title="Reset All Logs"
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1 font-semibold cursor-pointer ${
                confirmClear
                  ? 'bg-red-600 text-white border-red-600 shadow-md animate-pulse'
                  : 'border-red-200 text-red-600 dark:border-red-900/50 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
              }`}
              id="clear-logs-btn"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{confirmClear ? 'Confirm Clear?' : 'Clear'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

