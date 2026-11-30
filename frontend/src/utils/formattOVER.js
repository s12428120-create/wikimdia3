// Small helpers for formatting numbers, percentages and dates.

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

// Safe percentage: returns 0 when the total is 0 (avoids NaN / Infinity).
export function calculatePercentage(part, total) {
  if (!total || total <= 0) return 0;
  return (part / total) * 100;
}

export function formatPercentage(value, digits = 1) {
  return `${(Number(value) || 0).toFixed(digits)}%`;
}

// Example: "Nov 28, 2026, 10:30 AM UTC"
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return (
    new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }).format(date) + ' UTC'
  );
}

// Example: "10:00"
export function formatTimeLabel(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(date);
}
