import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { TimerDisplay } from './components/TimerDisplay';
import { StatsOverview } from './components/StatsOverview';
import { LogList } from './components/LogList';
import { NoteModal } from './components/NoteModal';
import { SettingsModal } from './components/SettingsModal';
import { WidgetModal } from './components/WidgetModal';
import { FloatingWidget } from './components/FloatingWidget';
import { ResetLog, TimerSettings, TimerStats } from './types';
import { soundFx } from './utils/audio';
import { formatDuration, formatFullDateTime } from './utils/formatters';

const STORAGE_KEY_LOGS = 'reset_timer_logs_v1';
const STORAGE_KEY_SETTINGS = 'reset_timer_settings_v1';
const STORAGE_KEY_STATE = 'reset_timer_state_v1';

export default function App() {
  // Timer state
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [lastResetTimestamp, setLastResetTimestamp] = useState<number | null>(null);

  // Widget & PWA states
  const [isWidgetModalOpen, setIsWidgetModalOpen] = useState<boolean>(false);
  const [isFloatingWidgetActive, setIsFloatingWidgetActive] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Data logs
  const [logs, setLogs] = useState<ResetLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Settings
  const [settings, setSettings] = useState<TimerSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved
        ? JSON.parse(saved)
        : {
            soundEnabled: true,
            targetIntervalMs: null,
            showMilliseconds: true,
            autoStartOnReset: true,
          };
    } catch {
      return {
        soundEnabled: true,
        targetIntervalMs: null,
        showMilliseconds: true,
        autoStartOnReset: true,
      };
    }
  });

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<ResetLog | null>(null);

  // PWA Install Prompt Listener
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  // Time reference refs
  const startTimeRef = useRef<number>(Date.now());
  const accumulatedMsRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // Load saved timer state on mount
  useEffect(() => {
    try {
      const savedState = localStorage.getItem(STORAGE_KEY_STATE);
      const now = Date.now();

      if (savedState) {
        const parsed = JSON.parse(savedState);
        setLastResetTimestamp(parsed.lastResetTimestamp || now);

        if (parsed.isRunning && parsed.lastUpdated) {
          const deltaSinceClose = now - parsed.lastUpdated;
          const currentAcc = (parsed.accumulatedMs || 0) + deltaSinceClose;
          accumulatedMsRef.current = currentAcc;
          startTimeRef.current = now;
          setElapsedMs(currentAcc);
          setIsRunning(true);
        } else {
          accumulatedMsRef.current = parsed.accumulatedMs || 0;
          setElapsedMs(parsed.accumulatedMs || 0);
          setIsRunning(false);
        }
      } else {
        setLastResetTimestamp(now);
        startTimeRef.current = now;
        accumulatedMsRef.current = 0;
        setIsRunning(true);
      }
    } catch {
      const now = Date.now();
      setLastResetTimestamp(now);
      startTimeRef.current = now;
    }
  }, []);

  // Save state on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
    } catch {
      // ignore
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Save current timer state to local storage
  const persistTimerState = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_STATE,
        JSON.stringify({
          isRunning,
          accumulatedMs: accumulatedMsRef.current,
          lastResetTimestamp,
          lastUpdated: Date.now(),
        })
      );
    } catch {
      // ignore
    }
  }, [isRunning, lastResetTimestamp]);

  useEffect(() => {
    persistTimerState();
  }, [isRunning, lastResetTimestamp, persistTimerState]);

  // Lightweight, ultra-efficient timer loop (200ms tick = zero CPU lag on mobile)
  useEffect(() => {
    if (!isRunning) return;

    const intervalId = setInterval(() => {
      const now = Date.now();
      const currentDiff = now - startTimeRef.current;
      const total = accumulatedMsRef.current + currentDiff;
      setElapsedMs(total);
    }, 200);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  // Handlers for Start and Pause
  const handleStart = () => {
    startTimeRef.current = Date.now();
    setIsRunning(true);
    if (settings.soundEnabled) soundFx.playStartSound();
  };

  const handlePause = () => {
    if (isRunning) {
      const now = Date.now();
      accumulatedMsRef.current += now - startTimeRef.current;
      setIsRunning(false);
      setElapsedMs(accumulatedMsRef.current);
    }
  };

  // MAIN CORE ACTION: RESET AND LOG TIME DIFFERENCE (Capped at top 50 entries)
  const handleReset = useCallback(
    (note?: string) => {
      const now = Date.now();

      // Calculate time difference between previous reset (or timer start) and now
      const prevReset = lastResetTimestamp || startTimeRef.current;
      const timeDifferenceMs = now - prevReset;

      // Play audio feedback
      if (settings.soundEnabled) {
        soundFx.playResetChime();
      }

      // Create new ResetLog entry
      const newIndex = logs.length + 1;
      const newLog: ResetLog = {
        id: `reset-${now}-${Math.random().toString(36).substring(2, 7)}`,
        resetIndex: newIndex,
        timestamp: now,
        intervalMs: timeDifferenceMs,
        previousResetTimestamp: prevReset,
        note: note,
      };

      // Cap logs list to top 50 entries max
      setLogs((prev) => [newLog, ...prev].slice(0, 50));

      // Reset timer counters
      setLastResetTimestamp(now);
      startTimeRef.current = now;
      accumulatedMsRef.current = 0;
      setElapsedMs(0);

      if (settings.autoStartOnReset) {
        setIsRunning(true);
      } else {
        setIsRunning(false);
      }
    },
    [lastResetTimestamp, logs.length, settings.soundEnabled, settings.autoStartOnReset]
  );

  // Compute Statistics
  const stats: TimerStats = useMemo(() => {
    if (logs.length === 0) {
      return {
        totalResets: 0,
        totalLoggedMs: 0,
        avgIntervalMs: 0,
        minIntervalMs: 0,
        maxIntervalMs: 0,
      };
    }

    const totalLoggedMs = logs.reduce((sum, item) => sum + item.intervalMs, 0);
    const intervals = logs.map((item) => item.intervalMs);
    const minIntervalMs = Math.min(...intervals);
    const maxIntervalMs = Math.max(...intervals);
    const avgIntervalMs = Math.round(totalLoggedMs / logs.length);

    return {
      totalResets: logs.length,
      totalLoggedMs,
      avgIntervalMs,
      minIntervalMs,
      maxIntervalMs,
    };
  }, [logs]);

  // Handlers for log items
  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllLogs = () => {
    setLogs([]);
    try {
      localStorage.removeItem(STORAGE_KEY_LOGS);
    } catch {
      // ignore
    }
  };

  const handleSaveNote = (logId: string, note: string) => {
    setLogs((prev) =>
      prev.map((item) => (item.id === logId ? { ...item, note } : item))
    );
  };

  const handleUpdateSettings = (newSettings: Partial<TimerSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const latestLog = logs[0] || null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Navigation Bar */}
      <Header
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenSettingsModal={() => setIsSettingsOpen(true)}
        onOpenWidgetModal={() => setIsWidgetModalOpen(true)}
        logCount={logs.length}
        onClearAll={handleClearAllLogs}
      />

      {/* Floating Home Screen Widget Overlay */}
      {isFloatingWidgetActive && (
        <FloatingWidget
          elapsedMs={elapsedMs}
          isRunning={isRunning}
          onReset={handleReset}
          onClose={() => setIsFloatingWidgetActive(false)}
          showMilliseconds={settings.showMilliseconds}
          resetsCount={logs.length}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Main Display & Reset Trigger */}
        <TimerDisplay
          elapsedMs={elapsedMs}
          isRunning={isRunning}
          lastResetTimestamp={lastResetTimestamp}
          lastResetLog={latestLog}
          onStart={handleStart}
          onPause={handlePause}
          onReset={handleReset}
          settings={settings}
          resetsCount={logs.length}
        />

        {/* Calculated Stats summary */}
        <StatsOverview stats={stats} />

        {/* Log History */}
        <LogList
          logs={logs}
          stats={stats}
          onDeleteLog={handleDeleteLog}
          onEditNote={(log) => setEditingLog(log)}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
        <p>Reset Interval Logger • Real-time time gap tracking & stats</p>
      </footer>

      {/* Modals */}
      <NoteModal
        log={editingLog}
        isOpen={!!editingLog}
        onClose={() => setEditingLog(null)}
        onSave={handleSaveNote}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <WidgetModal
        isOpen={isWidgetModalOpen}
        onClose={() => setIsWidgetModalOpen(false)}
        elapsedMs={elapsedMs}
        onReset={handleReset}
        onToggleFloatingWidget={() => setIsFloatingWidgetActive(!isFloatingWidgetActive)}
        isFloatingActive={isFloatingWidgetActive}
        deferredPrompt={deferredPrompt}
        onInstallPwa={handleInstallPwa}
      />
    </div>
  );
}
