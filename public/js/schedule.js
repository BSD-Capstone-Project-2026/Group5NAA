/* ==============================
   schedule.js — Study Schedule
   User Stories:
     - Create a daily study schedule (janvippatel)
     - Reschedule study sessions (RaiAnisha)
   ============================== */

// Track which week we're viewing (start = Monday of that week)
let scheduleWeekStart = getMonday(new Date());

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0) ? -6 : 1 - day; // Sunday → go back 6, else go to Monday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toDateStr(date) {
  // Local date (not UTC) so the grid, "today" and the weekly total always agree
  const p = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function scheduleNavWeek(dir) {
  scheduleWeekStart = new Date(scheduleWeekStart);
  scheduleWeekStart.setDate(scheduleWeekStart.getDate() + dir * 7);
  renderScheduleView();
}

async function renderScheduleView() {
  const grid = document.getElementById('schedule-grid');
  if (!grid) return;

  // Refresh sessions for current week from cache (or re-fetch)
  try {
    appState.sessions = await API.getSchedule();
  } catch (e) { /* use cached */ }

  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(scheduleWeekStart);
    d.setDate(d.getDate() + i);
    weekDays.push(d);
  }

  // Update week label
  const label = document.getElementById('schedule-week-label');
  if (label) {
    const opts = { month: 'short', day: 'numeric' };
    label.textContent =
      weekDays[0].toLocaleDateString('en-CA', opts) + ' – ' +
      weekDays[6].toLocaleDateString('en-CA', opts) + ', ' +
      weekDays[0].getFullYear();
  }

  // Recurring tasks for this week (the server creates any that are missing for future dates)
  try {
    appState.schedOccurrences = await API.getOccurrencesRange(toDateStr(weekDays[0]), toDateStr(weekDays[6]));
  } catch (e) { appState.schedOccurrences = []; }

  const todayStr = toDateStr(new Date());

  // Total study sessions in the week being viewed (Mon–Sun)
  const weekDateStrs = weekDays.map(toDateStr);
  const weekTotal = appState.sessions.filter(s => weekDateStrs.includes(s.date)).length;
  const totalEl = document.getElementById('schedule-week-total');
  if (totalEl) {
    totalEl.innerHTML = `
      <span class="week-total-icon">📚</span>
      <span class="week-total-text">Total study sessions this week</span>
      <span class="week-total-count" id="schedule-week-total-count">${weekTotal}</span>`;
  }

  grid.innerHTML = weekDays.map(day => {
    const dateStr = toDateStr(day);
    const isToday = dateStr === todayStr;
    const dayName = day.toLocaleDateString('en-CA', { weekday: 'short' });
    const dayNum  = day.toLocaleDateString('en-CA', { day: 'numeric', month: 'short' });

    const daySessions = appState.sessions
      .filter(s => s.date === dateStr)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const dayOccs = appState.schedOccurrences.filter(o => o.date === dateStr);
    const occHTML = dayOccs.map(renderScheduleOccurrence).join('');

    const sessionHTML = (daySessions.length === 0 && dayOccs.length === 0)
      ? `<div class="sched-empty">No sessions</div>`
      : occHTML + daySessions.map(s => renderSessionCard(s)).join('');

    return `
      <div class="sched-day ${isToday ? 'sched-today' : ''}">
        <div class="sched-day-header">
          <span class="sched-day-name">${dayName}</span>
          <span class="sched-day-date ${isToday ? 'today-badge' : ''}">${dayNum}</span>
        </div>
        <div class="sched-sessions" id="sched-day-${dateStr}">
          ${sessionHTML}
        </div>
        <button class="sched-add-btn" onclick="openSessionModal('${dateStr}')">+ Add</button>
      </div>`;
  }).join('');
}

/* Recurring task occurrence shown on the weekly grid (all-day, above timed sessions) */
function renderScheduleOccurrence(o) {
  const course = appState.courses.find(c => c._id === o.courseId);
  const color  = o.type === 'exam' ? 'var(--red)' : o.type === 'assignment' ? 'var(--yellow)' : (course ? course.color : 'var(--accent)');
  const icon   = o.type === 'exam' ? '🎓' : o.type === 'assignment' ? '📝' : '🔁';
  const tag    = (o.type === 'exam' || o.type === 'assignment') ? `<div class="sched-rescheduled-tag" style="color:${color}">🔁 Recurring ${o.type}</div>` : `<div class="sched-session-time">🔁 Recurring · all day</div>`;
  return `
    <div class="sched-session sched-recurring ${o.completed ? 'sched-done' : ''}" style="border-left:3px solid ${color}">
      <div class="sched-session-title">${icon} ${escHtml(o.title)}</div>
      ${tag}
      ${course ? `<div class="sched-session-course" style="color:${course.color}">${escHtml(course.name)}</div>` : ''}
      <div class="sched-session-actions">
        <button class="sched-action-btn" onclick="toggleScheduleOccurrence('${o._id}', ${!o.completed})" title="${o.completed ? 'Mark pending' : 'Mark complete'}">${o.completed ? '↩' : '✓'}</button>
      </div>
    </div>`;
}

async function toggleScheduleOccurrence(id, completed) {
  try {
    await API.setOccurrenceDone(id, completed);
    renderScheduleView();
    loadDashOccurrences();
  } catch (err) { toast(err.message, 'error'); }
}

function renderSessionCard(s) {
  const course = appState.courses.find(c => c._id === s.courseId);
  const color  = course ? course.color : 'var(--accent)';
  const doneClass = s.completed ? 'sched-done' : '';
  const rescheduled = s.originalDate ? 'sched-rescheduled' : '';

  return `
    <div class="sched-session ${doneClass} ${rescheduled}" style="border-left:3px solid ${color}">
      <div class="sched-session-title">${escHtml(s.title)}</div>
      <div class="sched-session-time">${s.startTime} – ${s.endTime}</div>
      ${course ? `<div class="sched-session-course" style="color:${color}">${escHtml(course.name)}</div>` : ''}
      ${s.originalDate ? `<div class="sched-rescheduled-tag">↻ Rescheduled</div>` : ''}
      ${s.notes ? `<div class="sched-session-notes">${escHtml(s.notes)}</div>` : ''}
      <div class="sched-session-actions">
        <button class="sched-action-btn" onclick="toggleSessionComplete('${s._id}', ${!s.completed})" title="${s.completed ? 'Mark pending' : 'Mark complete'}">
          ${s.completed ? '↩' : '✓'}
        </button>
        <button class="sched-action-btn" onclick="openRescheduleModal('${s._id}')" title="Reschedule">📅</button>
        <button class="sched-action-btn" onclick="openSessionModal(null, '${s._id}')" title="Edit">✏️</button>
        <button class="sched-action-btn danger" onclick="deleteSession('${s._id}')" title="Delete">🗑</button>
      </div>
    </div>`;
}

/* ── Open Session Modal ── */
function openSessionModal(defaultDate = null, editId = null) {
  document.getElementById('session-modal-title').textContent = editId ? 'Edit Session' : 'Add Study Session';
  document.getElementById('edit-session-id').value = editId || '';
  document.getElementById('session-title').value   = '';
  document.getElementById('session-course').value  = '';
  document.getElementById('session-start').value   = '';
  document.getElementById('session-end').value     = '';
  document.getElementById('session-notes').value   = '';

  // Populate course select
  refreshSessionCourseSelect();

  if (editId) {
    const s = appState.sessions.find(s => s._id === editId);
    if (s) {
      document.getElementById('session-title').value  = s.title;
      document.getElementById('session-course').value = s.courseId || '';
      document.getElementById('session-date').value   = s.date;
      document.getElementById('session-start').value  = s.startTime;
      document.getElementById('session-end').value    = s.endTime;
      document.getElementById('session-notes').value  = s.notes || '';
    }
  } else {
    document.getElementById('session-date').value = defaultDate || toDateStr(new Date());
  }

  openModal('modal-session');
  setTimeout(() => document.getElementById('session-title').focus(), 80);
}

function refreshSessionCourseSelect() {
  const sel = document.getElementById('session-course');
  if (!sel) return;
  sel.innerHTML = '<option value="">— None —</option>' +
    appState.courses.map(c => `<option value="${c._id}">${escHtml(c.name)}</option>`).join('');
}

async function saveSession() {
  const id        = document.getElementById('edit-session-id').value;
  const title     = document.getElementById('session-title').value.trim();
  const courseId  = document.getElementById('session-course').value;
  const date      = document.getElementById('session-date').value;
  const startTime = document.getElementById('session-start').value;
  const endTime   = document.getElementById('session-end').value;
  const notes     = document.getElementById('session-notes').value.trim();

  if (!title)     return toast('Title is required.', 'error');
  if (!date)      return toast('Date is required.', 'error');
  if (!startTime) return toast('Start time is required.', 'error');
  if (!endTime)   return toast('End time is required.', 'error');
  if (startTime >= endTime) return toast('End time must be after start time.', 'error');

  const btn = document.getElementById('btn-save-session');
  btn.disabled = true;

  try {
    const payload = { title, courseId: courseId || null, date, startTime, endTime, notes };
    if (id) {
      const updated = await API.updateSession(id, payload);
      appState.sessions = appState.sessions.map(s => s._id === id ? updated : s);
      toast('Session updated.', 'success');
    } else {
      const created = await API.createSession(payload);
      appState.sessions.push(created);
      toast('Session added.', 'success');
    }
    closeAllModals();
    renderScheduleView();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

/* ── Toggle Complete ── */
async function toggleSessionComplete(id, completed) {
  try {
    const updated = await API.updateSession(id, { completed });
    appState.sessions = appState.sessions.map(s => s._id === id ? updated : s);
    renderScheduleView();
    if (completed) {
      notifyStreakProgress();
    } else {
      toast('Session marked pending.', 'success');
    }
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ── Motivational Notifications ──
   User Story: motivational notifications when completing study sessions
   consistently, so students build good habits (RaiAnisha). Fires a
   celebratory toast every time, and a bigger one at streak milestones. */
const STREAK_MILESTONES = [3, 5, 7, 10, 14, 21, 30, 60, 100];

function notifyStreakProgress() {
  const streak = computeStudyStreak(appState.sessions);

  if (STREAK_MILESTONES.includes(streak)) {
    toast(`🔥 ${streak}-day study streak! Keep the momentum going!`, 'success');
  } else if (streak > 1) {
    toast(`Session complete! 🔥 ${streak}-day streak going strong.`, 'success');
  } else {
    toast('Session marked complete! 🎉 Great start — keep it up tomorrow!', 'success');
  }
}

/* ── Reschedule Modal ── */
function openRescheduleModal(id) {
  const s = appState.sessions.find(s => s._id === id);
  if (!s) return;

  document.getElementById('reschedule-session-id').value = id;
  document.getElementById('reschedule-date').value       = s.date;
  document.getElementById('reschedule-start').value      = s.startTime;
  document.getElementById('reschedule-end').value        = s.endTime;

  const currentEl = document.getElementById('reschedule-current');
  currentEl.textContent = `Current: ${formatDate(s.date)}, ${s.startTime} – ${s.endTime}`;

  openModal('modal-reschedule');
}

async function confirmReschedule() {
  const id        = document.getElementById('reschedule-session-id').value;
  const date      = document.getElementById('reschedule-date').value;
  const startTime = document.getElementById('reschedule-start').value;
  const endTime   = document.getElementById('reschedule-end').value;

  if (!date)      return toast('Date is required.', 'error');
  if (!startTime) return toast('Start time is required.', 'error');
  if (!endTime)   return toast('End time is required.', 'error');
  if (startTime >= endTime) return toast('End time must be after start time.', 'error');

  try {
    const updated = await API.rescheduleSession(id, { date, startTime, endTime });
    appState.sessions = appState.sessions.map(s => s._id === id ? updated : s);
    closeAllModals();
    renderScheduleView();
    toast('Session rescheduled! 📅', 'success');
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ── Delete Session ── */
function deleteSession(id) {
  const s = appState.sessions.find(s => s._id === id);
  if (!s) return;
  document.getElementById('confirm-message').textContent = `Delete "${s.title}"? This cannot be undone.`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteSession(id);
      appState.sessions = appState.sessions.filter(s => s._id !== id);
      closeAllModals();
      renderScheduleView();
      toast('Session deleted.', 'info');
    } catch (err) {
      toast(err.message, 'error');
    }
  };
  openModal('modal-confirm');
}
