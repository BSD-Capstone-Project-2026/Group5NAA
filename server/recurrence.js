/* ==============================
   recurrence.js — pure date logic for recurring tasks (no DB access)
   All dates are 'YYYY-MM-DD' strings handled in UTC to avoid timezone drift.
   ============================== */

const DAY_MS = 86400000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(str) {
  if (typeof str !== 'string' || !DATE_RE.test(str)) return false;
  const d = new Date(str + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === str;
}
const toMs  = (str) => Date.parse(str + 'T00:00:00Z');
const toStr = (ms)  => new Date(ms).toISOString().slice(0, 10);
const dow   = (str) => new Date(toMs(str)).getUTCDay();
const addDays = (str, n) => toStr(toMs(str) + n * DAY_MS);
const diffDays = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY_MS);

/** Server-local "today" as YYYY-MM-DD */
function todayStr() {
  const n = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}

/** Does the rule produce an occurrence on `date`? */
function occursOn(rule, date) {
  if (date < rule.startDate) return false;
  if (rule.endDate && date > rule.endDate) return false;

  const diff = diffDays(rule.startDate, date);
  const days = (rule.daysOfWeek && rule.daysOfWeek.length) ? rule.daysOfWeek : [dow(rule.startDate)];

  if (rule.frequency === 'daily') return true;
  if (rule.frequency === 'weekly') return days.includes(dow(date));
  if (rule.frequency === 'custom') {
    const n = Math.max(1, rule.interval || 1);
    if (rule.unit === 'weeks') {
      // week index counted from the Sunday-based week containing startDate
      const weekIdx = Math.floor((diff + dow(rule.startDate)) / 7);
      return weekIdx % n === 0 && days.includes(dow(date));
    }
    return diff % n === 0;
  }
  return false;
}

/** All occurrence dates for a rule within [from, to] inclusive. */
function datesInRange(rule, from, to) {
  const out = [];
  let cur = from < rule.startDate ? rule.startDate : from;
  const last = rule.endDate && rule.endDate < to ? rule.endDate : to;
  for (let guard = 0; cur <= last && guard < 800; guard++) {
    if (occursOn(rule, cur)) out.push(cur);
    cur = addDays(cur, 1);
  }
  return out;
}

/** Validate + normalise rule input. Returns { error } or { value }. */
function normalizeRule(body) {
  const title = (body.title || '').trim();
  if (!title) return { error: 'Title is required.' };
  if (title.length > 200) return { error: 'Title is too long (max 200 characters).' };

  const frequency = body.frequency;
  if (!['daily', 'weekly', 'custom'].includes(frequency))
    return { error: 'Frequency must be daily, weekly or custom.' };

  if (!isValidDate(body.startDate)) return { error: 'A valid start date is required.' };

  let endDate = body.endDate || null;
  if (endDate) {
    if (!isValidDate(endDate)) return { error: 'End date is invalid.' };
    if (endDate < body.startDate) return { error: 'End date cannot be before the start date.' };
  }

  let interval = 1, unit = 'days', daysOfWeek = [];
  if (frequency === 'custom') {
    interval = parseInt(body.interval, 10);
    if (!Number.isInteger(interval) || interval < 1 || interval > 365)
      return { error: 'Repeat interval must be a whole number between 1 and 365.' };
    unit = body.unit === 'weeks' ? 'weeks' : 'days';
  }
  if (frequency === 'weekly' || (frequency === 'custom' && unit === 'weeks')) {
    daysOfWeek = Array.isArray(body.daysOfWeek)
      ? [...new Set(body.daysOfWeek.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort()
      : [];
    if (!daysOfWeek.length) return { error: 'Pick at least one day of the week.' };
  }

  const type = ['study', 'assignment', 'exam'].includes(body.type) ? body.type : 'study';

  return {
    value: {
      title,
      type,
      notes: (body.notes || '').toString().trim().slice(0, 2000),
      courseId: body.courseId || null,
      frequency, interval, unit, daysOfWeek,
      startDate: body.startDate,
      endDate,
    },
  };
}

module.exports = { isValidDate, addDays, diffDays, dow, todayStr, occursOn, datesInRange, normalizeRule };
