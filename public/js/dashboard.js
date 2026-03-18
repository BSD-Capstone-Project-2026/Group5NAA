/* ==============================
   dashboard.js
   ============================== */

function renderDashboard() {
  updateGreeting();
  renderStats();
  renderUpcoming();
  renderCoursesMini();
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
  const pending  = assignments.filter(a => !a.done);
  const done     = assignments.filter(a => a.done);
  const overdue  = pending.filter(a => daysUntil(a.due) < 0);
  const dueSoon  = pending.filter(a => { const d = daysUntil(a.due); return d >= 0 && d <= 3; });
  const urgentCount = dueSoon.length + overdue.length;

  const stats = [
    { label: 'Total Courses',   value: courses.length,    sub: 'enrolled',         color: 'var(--accent)' },
    { label: 'Pending',         value: pending.length,    sub: 'assignments',      color: 'var(--blue)' },
    { label: 'Completed',       value: done.length,       sub: 'assignments',      color: 'var(--green)' },
    { label: 'Due Soon',        value: urgentCount,       sub: overdue.length > 0 ? `${overdue.length} overdue` : 'within 3 days', color: overdue.length ? 'var(--red)' : 'var(--yellow)' },
  ];
  document.getElementById('stats-row').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value" style="color:${s.color}">${s.value}</div>
      <div class="stat-sub">${s.sub}</div>
    </div>`).join('');
}

function renderUpcoming() {
  const list = [...appState.assignments]
    .filter(a => !a.done)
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
          <div class="item-name">${escHtml(a.title)}</div>
          <div class="item-sub">${course ? escHtml(course.name) : 'No course'}</div>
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
