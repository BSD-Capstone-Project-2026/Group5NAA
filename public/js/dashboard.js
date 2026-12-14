/* ==============================
   dashboard.js
   ============================== */

function renderDashboard() {
  updateGreeting();
  renderStats();
  renderUpcoming();
  renderCoursesMini();
  renderExamReminders();
  renderStudyStats();
}

/* ── Study statistics (User Story #117) ── */
function localDateStr(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function fmtMinutes(m) {
  const h = Math.floor(m / 60), r = m % 60;
  if (h === 0) return `${r}m`;
  return r === 0 ? `${h}h` : `${h}h ${r}m`;
}

let _statsReq = 0;
async function renderStudyStats() {
  const el = document.getElementById('study-stats');
  if (!el) return;
  const reqId = ++_statsReq;
  try {
    const st = await API.getStats(localDateStr());
    if (reqId !== _statsReq) return;          // a newer request superseded this one
    const a = st.assignments, s = st.study;

    const tiles = [
      { label: 'Assignments Completed', value: a.completed, sub: `of ${a.total} total` + (a.completionRate !== null ? ` · ${a.completionRate}%` : ''), color: 'var(--green)', key: 'completed' },
      { label: 'Total Study Hours',     value: s.totalHours, sub: `${fmtMinutes(s.totalMinutes)} studied`, color: 'var(--accent)', key: 'hours' },
      { label: 'Sessions Completed',    value: s.sessionsCompleted, sub: `of ${s.sessionsPlanned} planned`, color: 'var(--blue)', key: 'sessions' },
      { label: 'This Week',             value: fmtMinutes(s.weekMinutes), sub: 'study time since Monday', color: 'var(--yellow)', key: 'week' },
    ];

    const maxMin = s.perCourse.length ? s.perCourse[0].minutes : 0;
    const breakdown = s.perCourse.length ? `
      <div class="study-breakdown">
        <div class="study-breakdown-title">Study time by course</div>
        ${s.perCourse.map(c => `
          <div class="study-bar-row">
            <span class="study-bar-label">${escHtml(c.name)}</span>
            <div class="study-bar"><div style="width:${maxMin ? Math.round(c.minutes / maxMin * 100) : 0}%;background:${c.color}"></div></div>
            <span class="study-bar-val">${fmtMinutes(c.minutes)}</span>
          </div>`).join('')}
      </div>` : `
      <div class="study-empty">No completed study sessions yet. Mark a session complete in <strong>Study Schedule</strong> and it will show up here.</div>`;

    el.innerHTML = `
      <div class="stats-row study-tiles">
        ${tiles.map(t => `
          <div class="stat-card">
            <div class="stat-label">${t.label}</div>
            <div class="stat-value" style="color:${t.color}" data-stat="${t.key}">${t.value}</div>
            <div class="stat-sub">${t.sub}</div>
          </div>`).join('')}
      </div>
      ${breakdown}`;
  } catch (err) {
    if (reqId !== _statsReq) return;
    el.innerHTML = `<div class="study-empty">Could not load statistics: ${escHtml(err.message)}</div>`;
  }
}

function updateGreeting() {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  document.getElementById('time-greeting').textContent  = part;
  document.getElementById('greeting-name').textContent  = appState.user.name.split(' ')[0];
  document.getElementById('today-date').textContent     = new Date().toLocaleDateString('en-CA', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function renderStats() {
  const { courses, assignments } = appState;
  // Recurring assignments/exams count alongside regular ones (normalised to { due })
  const recPending = dashRecurringPending();
  const recDone    = (appState.dashOccurrences.completed || []).length;
  const pending  = [...assignments.filter(a => !a.done), ...recPending];
  const done     = { length: assignments.filter(a => a.done).length + recDone };
  const overdue  = pending.filter(a => daysUntil(a.due) < 0);
  const dueSoon  = pending.filter(a => { const d = daysUntil(a.due); return d >= 0 && d <= 3; });
  const urgentCount = dueSoon.length + overdue.length;

  const streak = computeStudyStreak(appState.sessions);

  const stats = [
    { label: 'Total Courses',   value: courses.length,    sub: 'enrolled',         color: 'var(--accent)' },
    { label: 'Pending',         value: pending.length,    sub: 'assignments',      color: 'var(--blue)' },
    { label: 'Completed',       value: done.length,       sub: 'assignments',      color: 'var(--green)' },
    { label: 'Due Soon',        value: urgentCount,       sub: overdue.length > 0 ? `${overdue.length} overdue` : 'within 3 days', color: overdue.length ? 'var(--red)' : 'var(--yellow)' },
    { label: 'Study Streak',    value: streak,            sub: streak === 1 ? 'day' : 'days in a row', color: streak > 0 ? 'var(--accent)' : 'var(--text-muted)' },
  ];
  document.getElementById('stats-row').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value" style="color:${s.color}">${s.value}</div>
      <div class="stat-sub">${s.sub}</div>
    </div>`).join('');
}

/* Pending recurring assignment/exam occurrences, shaped like assignments so the
   dashboard can treat both the same way. */
function dashRecurringPending() {
  return (appState.dashOccurrences.pending || []).map(o => ({
    _id: o._id, title: o.title, due: o.date, courseId: o.courseId,
    type: o.type, recurring: true,
  }));
}

function renderUpcoming() {
  const list = [...appState.assignments.filter(a => !a.done), ...dashRecurringPending()]
    .sort((a,b) => (a.due||'').localeCompare(b.due||''))
    .slice(0, 6);

  const countEl = document.getElementById('upcoming-count');
  countEl.textContent = list.length;
  countEl.className   = 'badge' + (list.length === 0 ? ' zero' : '');

  const el = document.getElementById('upcoming-list');
  if (!list.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px 0;font-size:13px">No pending assignments 🎉</div>';
    return;
  }
  el.innerHTML = list.map(a => {
    const course  = appState.courses.find(c => c._id === a.courseId);
    const ddClass = dueDateClass(a.due);
    const ddLabel = dueDateLabel(a.due);
    return `
      <div class="item-row">
        <div class="item-dot" style="background:${course ? course.color : 'var(--text-faint)'}"></div>
        <div class="item-main">
          <div class="item-name">${a.recurring ? '🔁 ' : ''}${a.type === 'exam' ? '🎓 ' : ''}${escHtml(a.title)}</div>
          <div class="item-sub">${course ? escHtml(course.name) : 'No course'}${a.recurring ? ' · recurring ' + a.type : ''}</div>
        </div>
        <div class="item-tag ${ddClass}">${ddLabel}</div>
      </div>`;
  }).join('');
}

/* ── Study Streak ──
   User Story: Motivational notifications when completing study sessions
   consistently, so students build good habits (RaiAnisha). Counts the
   number of consecutive days (ending today or yesterday) that have at
   least one completed study session. */
function computeStudyStreak(sessions) {
  if (!sessions || !sessions.length) return 0;

  const completedDates = new Set(
    sessions.filter(s => s.completed).map(s => s.date)
  );
  if (!completedDates.size) return 0;

  const dayMs = 24 * 60 * 60 * 1000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Streak counts backwards from today. If nothing was completed today,
  // it can still count from yesterday (so the streak doesn't reset to 0
  // the moment midnight passes before today's session is logged).
  let cursor = new Date(today);
  if (!completedDates.has(toDateStr(cursor))) {
    cursor = new Date(today.getTime() - dayMs);
    if (!completedDates.has(toDateStr(cursor))) return 0;
  }

  let streak = 0;
  while (completedDates.has(toDateStr(cursor))) {
    streak++;
    cursor = new Date(cursor.getTime() - dayMs);
  }
  return streak;
}

/* ── Exam Reminders ──
   User Story: reminders for upcoming exams so students can prepare in
   advance (janvippatel). Surfaces assignments of type "exam" due within
   the next 14 days (or overdue), soonest first. */
function renderExamReminders() {
  const el      = document.getElementById('exams-list');
  const countEl = document.getElementById('exams-count');
  if (!el) return;

  const exams = [
      ...appState.assignments.filter(a => a.type === 'exam' && !a.done),
      ...dashRecurringPending().filter(a => a.type === 'exam'),
    ]
    .filter(a => daysUntil(a.due) <= 14)
    .sort((a, b) => (a.due || '').localeCompare(b.due || ''));

  countEl.textContent = exams.length;
  countEl.className   = 'badge' + (exams.length === 0 ? ' zero' : '');

  if (!exams.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px 0;font-size:13px">No exams in the next 2 weeks 📚</div>';
    return;
  }

  el.innerHTML = exams.map(a => {
    const course  = appState.courses.find(c => c._id === a.courseId);
    const days    = daysUntil(a.due);
    const ddClass = dueDateClass(a.due);
    const ddLabel = days < 0 ? 'Overdue' : days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
    return `
      <div class="item-row">
        <div class="item-dot" style="background:${course ? course.color : 'var(--red)'}"></div>
        <div class="item-main">
          <div class="item-name">${a.recurring ? '🔁 ' : ''}${escHtml(a.title)}</div>
          <div class="item-sub">${course ? escHtml(course.name) : 'No course'}${a.recurring ? ' · recurring' : ''}</div>
        </div>
        <div class="item-tag ${ddClass}">${ddLabel}</div>
      </div>`;
  }).join('');
}

function renderCoursesMini() {
  const { courses, assignments } = appState;
  const el = document.getElementById('courses-mini-list');
  if (!courses.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px 0;font-size:13px">No courses yet.</div>';
    return;
  }
  el.innerHTML = courses.map(c => {
    const total = assignments.filter(a => a.courseId === c._id).length;
    const done  = assignments.filter(a => a.courseId === c._id && a.done).length;
    const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
    return `
      <div class="item-row">
        <div class="item-dot" style="background:${c.color}"></div>
        <div class="item-main">
          <div class="item-name">${escHtml(c.name)}</div>
          <div style="margin-top:4px;height:3px;background:var(--border);border-radius:2px;overflow:hidden">
            <div style="height:100%;width:${pct}%;background:${c.color};border-radius:2px;transition:width 0.4s"></div>
          </div>
        </div>
        <div class="item-tag">${pct}%</div>
      </div>`;
  }).join('');
}
