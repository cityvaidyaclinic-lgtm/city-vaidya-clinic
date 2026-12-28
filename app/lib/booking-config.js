export const defaultPrices = { audio: 499, video: 499, opd: 399 };

export const planTypes = {
  audio: 'Calling / Audio Consultation',
  video: 'Video Calling Consultation',
  opd: 'In-Person / OPD Consultation',
};

export const SLOT_MINUTES = 30;

export const defaultWindows = [
  { start: '10:00', end: '12:30' },
  { start: '16:00', end: '19:30' },
];

export function parseHm(value) {
  const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

export function formatClock(minutes) {
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return String(hour12).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ' ' + suffix;
}

export function slotLabel(startMinutes) {
  return formatClock(startMinutes) + ' - ' + formatClock(startMinutes + SLOT_MINUTES);
}

export function slotStartMinutes(slot) {
  const match = String(slot || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  return hour * 60 + Number(match[2]);
}

export function slotsFromWindows(windows) {
  const slots = [];
  for (const window of windows || []) {
    let time = parseHm(window.start);
    const end = parseHm(window.end);
    if (time == null || end == null || end - time < SLOT_MINUTES) continue;
    while (time + SLOT_MINUTES <= end) {
      slots.push(slotLabel(time));
      time += SLOT_MINUTES;
    }
  }
  return [...new Set(slots)];
}

export const timeSlots = slotsFromWindows(defaultWindows);

export function normalizeWindows(windows) {
  if (!Array.isArray(windows)) return defaultWindows;
  const clean = windows.map(window => ({
    start: String(window?.start || '').slice(0, 5),
    end: String(window?.end || '').slice(0, 5),
  })).filter(window => parseHm(window.start) != null && parseHm(window.end) != null && parseHm(window.end) - parseHm(window.start) >= SLOT_MINUTES);
  return clean.length ? clean.slice(0, 8) : defaultWindows;
}

export function normalizeSlotSettings(stored) {
  const today = clinicDateTime().slice(0, 10);
  const exceptions = (Array.isArray(stored?.exceptions) ? stored.exceptions : [])
    .filter(item => item?.date && item.date >= today)
    .slice(0, 90);
  return { windows: normalizeWindows(stored?.windows), exceptions };
}

export function slotsForDate(settings, date) {
  const { windows, exceptions } = normalizeSlotSettings(settings);
  const day = exceptions.find(item => item.date === date);
  if (day?.closed) return [];
  let open = slotsFromWindows(day?.windows?.length ? day.windows : windows);
  const blockStart = parseHm(day?.blockStart);
  const blockEnd = parseHm(day?.blockEnd);
  if (blockStart != null && blockEnd != null && blockEnd > blockStart) {
    open = open.filter(slot => {
      const start = slotStartMinutes(slot);
      if (start == null) return false;
      const end = start + SLOT_MINUTES;
      return end <= blockStart || start >= blockEnd;
    });
  }
  return open;
}

export function clinicDateTime(now = new Date()) {
  return new Date(now.valueOf() + 330 * 60_000).toISOString();
}

export function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  const now = new Date();
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().startsWith(date) &&
    date >= clinicDateTime(now).slice(0, 10) && date <= clinicDateTime(new Date(now.valueOf() + 90 * 86400_000)).slice(0, 10);
}

export function availableTime(date, slot, openSlots = timeSlots) {
  if (!openSlots.includes(slot)) return false;
  const minutes = slotStartMinutes(slot);
  if (minutes == null) return false;
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return date + 'T' + hour + ':' + minute > clinicDateTime().slice(0, 16);
}
