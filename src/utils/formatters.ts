/**
 * Format milliseconds into weeks, days, hours, minutes, and seconds
 * Example: 1w 2d 03h 04m 05s or 02h 15m 30s
 */
export function formatDuration(ms: number): string {
  if (ms < 0 || isNaN(ms)) ms = 0;

  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hours = totalHours % 24;
  const totalDays = Math.floor(totalHours / 24);
  const days = totalDays % 7;
  const weeks = Math.floor(totalDays / 7);

  const pad = (num: number) => String(num).padStart(2, '0');

  const parts: string[] = [];
  if (weeks > 0) parts.push(`${weeks}w`);
  if (days > 0 || weeks > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0 || weeks > 0) parts.push(`${pad(hours)}h`);
  parts.push(`${pad(minutes)}m`);
  parts.push(`${pad(seconds)}s`);

  return parts.join(' ');
}

/**
 * Compact formatting for small widgets
 */
export function formatCompactDuration(ms: number): string {
  return formatDuration(ms);
}

/**
 * Format timestamp into readable time
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/**
 * Full date and time string
 */
export function formatFullDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format relative time (e.g. "5m ago")
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diffSec = Math.floor((now - timestamp) / 1000);

  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

/**
 * Calculate difference string between current interval and average interval
 */
export function formatDelta(intervalMs: number, avgIntervalMs: number): { text: string; isFaster: boolean } {
  const diffMs = intervalMs - avgIntervalMs;
  const absDiff = Math.abs(diffMs);
  const formattedDiff = formatDuration(absDiff);

  if (Math.abs(diffMs) < 1000) {
    return { text: '±0s vs avg', isFaster: false };
  }

  if (diffMs < 0) {
    return { text: `-${formattedDiff} vs avg`, isFaster: true };
  } else {
    return { text: `+${formattedDiff} vs avg`, isFaster: false };
  }
}

