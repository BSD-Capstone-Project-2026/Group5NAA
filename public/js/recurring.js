/* ==============================
   recurring.js — Recurring study tasks (#158)
   ============================== */

let recurringTab = 'upcoming';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function localTodayStr() {
  const n = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}
function dowOf(dateStr) { return new Date(dateStr + 'T00:00:00').getDay(); }

function setRecurringTab(tab) {
  recurringTab = tab;
  document.querySelectorAll('[data-rtab]').forEach(b => b.classList.toggle('active', b.dataset.rtab === tab));
  renderRecurringView();
}

async function renderRecurringView() {
  const box = document.getElementById('recurring-content');
  if (!box) return;
  try {
    // Loading rules also makes the server top up upcoming occurrences
    appState.recurring = await API.getRecurring();
    if (recurringTab === 'rules') {
      renderRecurringRules(box);
    } else {
      appState.occurrences = await API.getOccurrences(recurringTab);
      renderOccurrences(box);
    }
  } catch (err) {
    box.innerHTML = `<div class="alert alert-error">${escHtml(err.message)}</div>`;
  }
}

const RTYPE = {
  study:      { icon: '📖', label: 'Study' },
  assignment: { icon: '📝', label: 'Assignment' },
  exam:       { icon: '🎓', label: 'Exam' },
};
function typeBadgeHtml(type) {
  if (type !== 'assignment' && type !== 'exam') return '';
  return `<span class="priority-badge ${type === 'exam' ? 'priority-high' : 'priority-medium'}">${RTYPE[type].label.toLowerCase()}</span>`;
}

function courseChipHtml(courseId) {
  const c = courseId ? appState.courses.find(x => x._id === courseId) : null;
  return c ? `<span class="course-chip" style="color:${c.color};border-color:${c.color}33;background:${c.color}18">${escHtml(c.name)}</span>` : '';
}

/* ── Upcoming / Completed lists ── */
function renderOccurrences(box) {
  const list = appState.occurrences;
  const completedTab = recurringTab === 'completed';

  if (!list.length) {
    box.innerHTML = completedTab
      ? '<div class="empty-state"><div class="empty-icon">✅</div><p>No completed recurring tasks yet.</p></div>'
      : `<div class="empty-state"><div class="empty-icon">🔁</div><p>${appState.recurring.length
          ? 'Nothing due in the next two weeks.' : 'No recurring tasks yet. Create one and upcoming tasks will appear here automatically.'}</p></div>`;
    return;
  }

  if (completedTab) {
    box.innerHTML = `<div class="assignments-list">${list.map(occurrenceHtml).join('')}</div>`;
    return;
  }

  const today = localTodayStr();
  let html = '', lastDate = null;
  list.forEach(o => {
    if (o.date !== lastDate) {
      lastDate = o.date;
      const cls = o.date < today ? 'overdue' : o.date === today ? 'today' : '';
      const label = o.date < today ? `Overdue · ${formatDate(o.date)}` : o.date === today ? 'Today' : formatDate(o.date);
      html += `${lastDate === o.date && html ? '</div>' : ''}<div class="date-heading ${cls}">${label}</div><div class="assignments-list">`;
    }
    html += occurrenceHtml(o);
  });
  box.innerHTML = html + '</div>';
}

function occurrenceHtml(o) {
  return `
    <div class="assignment-item${o.completed ? ' done' : ''}">
      <div class="assignment-check" onclick="toggleOccurrence('${o._id}', ${!o.completed})">${o.completed ? '✓' : ''}</div>
      <div class="assignment-info">
        <div class="assignment-title">🔁 ${escHtml(o.title)}</div>
        <div class="assignment-meta">
          ${typeBadgeHtml(o.type)}
          ${courseChipHtml(o.courseId)}
          <span>📅 ${formatDate(o.date)}</span>
          ${o.completed && o.completedAt ? `<span>✅ Completed ${new Date(o.completedAt).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}</span>` : ''}
          ${o.notes ? `<span title="${escHtml(o.notes)}">📝</span>` : ''}
        </div>
      </div>
    </div>`;
}

async function toggleOccurrence(id, completed) {
  try {
    await API.setOccurrenceDone(id, completed);
    renderRecurringView();
    loadDashOccurrences();
  } catch (err) { toast(err.message, 'error'); }
}

/* ── Manage rules ── */
function describeRule(r) {
  const days = (r.daysOfWeek || []).map(d => WEEKDAYS[d]).join(', ');
  if (r.frequency === 'daily') return 'Every day';
  if (r.frequency === 'weekly') return `Every week on ${days}`;
  if (r.unit === 'weeks') return `Every ${r.interval} week(s) on ${days}`;
  return `Every ${r.interval} day(s)`;
}

function renderRecurringRules(box) {
  if (!appState.recurring.length) {
    box.innerHTML = '<div class="empty-state"><div class="empty-icon">🔁</div><p>No recurring tasks yet. Click “+ New Recurring Task” to add one.</p></div>';
    return;
  }
  box.innerHTML = appState.recurring.map(r => `
    <div class="rule-card">
      <div class="rule-info">
        <div class="rule-title">${escHtml(r.title)}</div>
        <div class="rule-meta">
          ${typeBadgeHtml(r.type)}
          ${courseChipHtml(r.courseId)}
          <span>🔁 ${describeRule(r)}</span>
          <span>From ${formatDate(r.startDate)}${r.endDate ? ' to ' + formatDate(r.endDate) : ''}</span>
        </div>
      </div>
      <button class="btn btn-ghost btn-icon small" title="Edit" onclick="openRecurringModal('${r._id}')">✏️</button>
      <button class="btn btn-ghost btn-icon small" title="Delete" onclick="confirmDeleteRecurring('${r._id}')">🗑</button>
    </div>`).join('');
}

/* ── Modal ── */
function renderWeekdayChips(selected) {
  const box = document.getElementById('recurring-weekdays');
  box.innerHTML = WEEKDAYS.map((d, i) =>
    `<div class="weekday-chip${selected.includes(i) ? ' selected' : ''}" data-day="${i}" onclick="this.classList.toggle('selected')">${d}</div>`).join('');
}
function selectedWeekdays() {
  return [...document.querySelectorAll('#recurring-weekdays .weekday-chip.selected')].map(el => Number(el.dataset.day));
}

function updateRecurringFormVisibility() {
  const freq = document.getElementById('recurring-frequency').value;
  const unit = document.getElementById('recurring-unit').value;
  document.getElementById('recurring-custom-row').classList.toggle('hidden', freq !== 'custom');
  document.getElementById('recurring-days-row').classList.toggle('hidden', !(freq === 'weekly' || (freq === 'custom' && unit === 'weeks')));
}

function openRecurringModal(id) {
  const r = id ? appState.recurring.find(x => x._id === id) : null;
  if (id && !r) return;
  refreshCourseSelects();

  document.getElementById('recurring-modal-title').textContent = r ? 'Edit Recurring Task' : 'New Recurring Task';
  document.getElementById('edit-recurring-id').value = r ? r._id : '';
  document.getElementById('recurring-title').value     = r ? r.title : '';
  document.getElementById('recurring-course').value    = r ? (r.courseId || '') : '';
  document.getElementById('recurring-type').value      = r ? (r.type || 'study') : 'study';
  document.getElementById('recurring-frequency').value = r ? r.frequency : 'daily';
  document.getElementById('recurring-interval').value  = r ? r.interval : 2;
  document.getElementById('recurring-unit').value      = r ? r.unit : 'days';
  document.getElementById('recurring-start').value     = r ? r.startDate : localTodayStr();
  document.getElementById('recurring-end').value       = r ? (r.endDate || '') : '';
  document.getElementById('recurring-notes').value     = r ? (r.notes || '') : '';
  renderWeekdayChips(r && r.daysOfWeek.length ? r.daysOfWeek : [dowOf(localTodayStr())]);
  updateRecurringFormVisibility();

  openModal('modal-recurring');
  setTimeout(() => document.getElementById('recurring-title').focus(), 100);
}

async function saveRecurring() {
  const title = document.getElementById('recurring-title').value.trim();
  const frequency = document.getElementById('recurring-frequency').value;
  const unit = document.getElementById('recurring-unit').value;
  const startDate = document.getElementById('recurring-start').value;
  const endDate = document.getElementById('recurring-end').value;

  if (!title) { toast('Title is required.', 'error'); return; }
  if (!startDate) { toast('Start date is required.', 'error'); return; }
  if (endDate && endDate < startDate) { toast('End date cannot be before the start date.', 'error'); return; }

  const needsDays = frequency === 'weekly' || (frequency === 'custom' && unit === 'weeks');
  const daysOfWeek = needsDays ? selectedWeekdays() : [];
  if (needsDays && !daysOfWeek.length) { toast('Pick at least one day of the week.', 'error'); return; }

  const interval = parseInt(document.getElementById('recurring-interval').value, 10);
  if (frequency === 'custom' && (!interval || interval < 1)) { toast('Enter how often it repeats (1 or more).', 'error'); return; }

  const payload = {
    title, frequency, startDate, endDate: endDate || null, daysOfWeek,
    type: document.getElementById('recurring-type').value,
    courseId: document.getElementById('recurring-course').value || null,
    notes: document.getElementById('recurring-notes').value.trim(),
    interval: frequency === 'custom' ? interval : 1,
    unit: frequency === 'custom' ? unit : 'days',
  };

  const id = document.getElementById('edit-recurring-id').value;
  setLoading('btn-save-recurring', true);
  try {
    if (id) await API.updateRecurring(id, payload); else await API.createRecurring(payload);
    toast(id ? 'Recurring task updated.' : 'Recurring task created!', 'success');
    closeAllModals();
    renderRecurringView();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-save-recurring', false);
  }
}

function confirmDeleteRecurring(id) {
  const r = appState.recurring.find(x => x._id === id);
  if (!r) return;
  document.getElementById('confirm-message').textContent =
    `Delete "${r.title}"? Pending future tasks will be removed; your completed tasks stay in history.`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteRecurring(id);
      toast('Recurring task deleted.', 'success');
      closeAllModals();
      renderRecurringView();
    } catch (err) { toast(err.message, 'error'); }
  };
  openModal('modal-confirm');
}
