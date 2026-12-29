export function formatRelativeTime(isoDate: string, nowMs: number = Date.now()): string {
  const targetMs = new Date(isoDate).getTime();
  if (Number.isNaN(targetMs)) return 'Unknown';

  const diffSec = Math.round((nowMs - targetMs) / 1000);
  if (diffSec < 0) {
    const absMin = Math.ceil(Math.abs(diffSec) / 60);
    if (absMin < 60) return `in ${absMin}m`;
    const hours = Math.floor(absMin / 60);
    const mins = absMin % 60;
    return mins > 0 ? `in ${hours}h ${mins}m` : `in ${hours}h`;
  }

  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export function formatTimeShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '--:--';
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${minutes} ${suffix}`;
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown time';
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${monthNames[date.getMonth()]} ${date.getDate()}, ${formatTimeShort(isoDate)}`;
}

export function formatDurationSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatCountdownLabel(etaIso: string, nowMs: number = Date.now()): string {
  const diffSec = Math.round((new Date(etaIso).getTime() - nowMs) / 1000);
  if (diffSec <= 0) {
    const overdueMin = Math.max(1, Math.floor(Math.abs(diffSec) / 60));
    return `Overdue by ${overdueMin}m`;
  }
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.ceil((diffSec % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  return `${mins}m left`;
}

export function formatCoordinates(latitude: number, longitude: number): string {
  const latDir = latitude >= 0 ? 'N' : 'S';
  const lonDir = longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(latitude).toFixed(4)}° ${latDir}, ${Math.abs(longitude).toFixed(4)}° ${lonDir}`;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function sanitizePhoneForDial(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
