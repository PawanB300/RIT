export interface ResetLog {
  id: string;
  resetIndex: number;
  timestamp: number; // Date.now() when reset happened
  intervalMs: number; // Time difference between previous reset (or timer start) and current reset
  previousResetTimestamp: number; // Date.now() of previous reset
  note?: string;
  tag?: 'work' | 'break' | 'lap' | 'check' | 'other' | string;
}

export interface TimerStats {
  totalResets: number;
  totalLoggedMs: number;
  avgIntervalMs: number;
  minIntervalMs: number;
  maxIntervalMs: number;
}

export interface TimerSettings {
  soundEnabled: boolean;
  targetIntervalMs: number | null; // Optional target interval alert (e.g., 30 mins)
  showMilliseconds: boolean;
  autoStartOnReset: boolean;
}
