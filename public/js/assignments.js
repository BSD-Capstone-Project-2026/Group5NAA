/* ==============================
   assignments.js
   ============================== */

let groupBy = 'course';

function openAssignmentModal(assignmentId) {
  const isEdit = !!assignmentId;
  document.getElementById('assignment-modal-title').textContent = isEdit ? 'Edit Assignment' : 'Add Assignment';
  document.getElementById('edit-assignment-id').value = assignmentId || '';
  refreshCourseSelects();

  if (isEdit) {
    const a = appState.assignments.find(a => a._id === assignmentId);
    if (!a) return;
    document.getElementById('assignment-title').value    = a.title;
    document.getElementById('assignment-course').value   = a.courseId || '';
    document.getElementById('assignment-type').value     = a.type || 'assignment';
    document.getElementById('assignment-due').value      = a.due || '';
    document.getElementById('assignment-priority').value = a.priority || 'medium';
    document.getElementById('assignment-notes').value    = a.notes || '';
  } else {
    document.getElementById('assignment-title').value    = '';
    document.getElementById('assignment-course').value   = '';
    document.getElementById('assignment-type').value     = 'assignment';
    document.getElementById('assignment-due').value      = '';
    document.getElementById('assignment-priority').value = 'medium';
    document.getElementById('assignment-notes').value    = '';
  }

  openModal('modal-assignment');
  setTimeout(() => document.getElementById('assignment-title').focus(), 100);
}

async function saveAssignment() {
  const title = document.getElementById('assignment-title').value.trim();
  const due   = document.getElementById('assignment-due').value;
  if (!title) { toast('Title is required.', 'error'); return; }
  if (!due)   { toast('Due date is required.', 'error'); return; }

  const payload = {
    title,
    courseId: document.getElementById('assignment-course').value || null,
    type:     document.getElementById('assignment-type').value,
    due,
    priority: document.getElementById('assignment-priority').value,
    notes:    document.getElementById('assignment-notes').value.trim(),
  };

  const assignmentId = document.getElementById('edit-assignment-id').value;
  setLoading('btn-save-assignment', true);
  try {
    if (assignmentId) {
      const updated = await API.updateAssignment(assignmentId, payload);
      appState.assignments = appState.assignments.map(a => a._id === assignmentId ? updated : a);
      toast('Assignment updated.', 'success');
    } else {
      const created = await API.createAssignment(payload);
      appState.assignments.push(created);
      toast('Assignment added!', 'success');
    }
    closeAllModals();
    renderAssignments();
    renderGrouped();
    renderDashboard();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-save-assignment', false);
  }
}

async function toggleDone(assignmentId) {
  const a = appState.assignments.find(a => a._id === assignmentId);
  if (!a) return;
  try {
    const updated = await API.updateAssignment(assignmentId, { done: !a.done });
    appState.assignments = appState.assignments.map(x => x._id === assignmentId ? updated : x);
    renderAssignments();
    renderGrouped();
    renderDashboard();
  } catch (err) {
    toast(err.message, 'error');
  }
}

function confirmDeleteAssignment(assignmentId) {
  const a = appState.assignments.find(a => a._id === assignmentId);
  if (!a) return;
  document.getElementById('confirm-message').textContent = `Delete "${a.title}"?`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteAssignment(assignmentId);
      appState.assignments = appState.assignments.filter(x => x._id !== assignmentId);
      toast('Assignment deleted.', 'success');
      closeAllModals();
      renderAssignments();
      renderGrouped();
      renderDashboard();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
  openModal('modal-confirm');
}

function renderAssignments() {
  const courseFilter = document.getElementById('filter-course')?.value  || '';
  const statusFilter = document.getElementById('filter-status')?.value  || '';

  let list = [...appState.assignments];
  if (courseFilter) list = list.filter(a => a.courseId === courseFilter);
  if (statusFilter === 'pending') list = list.filter(a => !a.done);
  if (statusFilter === 'done')    list = list.filter(a => a.done);

  list.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return (a.due || '').localeCompare(b.due || '');
  });

  const container = document.getElementById('assignments-list');
  const empty     = document.getElementById('assignments-empty');

  if (list.length === 0) {
    container.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  container.innerHTML = list.map(a => assignmentItemHtml(a)).join('');
}

function assignmentItemHtml(a) {
  const course  = a.courseId ? appState.courses.find(c => c._id === a.courseId) : null;
  const ddClass = a.done ? '' : dueDateClass(a.due);
  const ddLabel = dueDateLabel(a.due);

  return `
    <div class="assignment-item${a.done ? ' done' : ''}">
      <div class="assignment-check" onclick="toggleDone('${a._id}')">${a.done ? '✓' : ''}</div>
      <div class="assignment-info">
        <div class="assignment-title">${a.type === 'exam' ? '🎓 ' : ''}${escHtml(a.title)}</div>
        <div class="assignment-meta">
          ${course ? `<span class="course-chip" style="color:${course.color};border-color:${course.color}33;background:${course.color}18">${escHtml(course.name)}</span>` : ''}
          ${a.type === 'exam' ? '<span class="priority-badge priority-high">exam</span>' : ''}
          <span class="priority-badge priority-${a.priority}">${a.priority}</span>
          <span class="${ddClass}">📅 ${ddLabel}</span>
          ${a.notes ? `<span title="${escHtml(a.notes)}">📝</span>` : ''}
        </div>
      </div>
      <div class="assignment-actions">
        <button class="btn btn-ghost btn-icon small" onclick="openAssignmentModal('${a._id}')">✏️</button>
        <button class="btn btn-ghost btn-icon small" onclick="confirmDeleteAssignment('${a._id}')">🗑</button>
      </div>
    </div>
  `;
}

function setGroupBy(mode, btn) {
  groupBy = mode;
  document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderGrouped();
}

function renderGrouped() {
  const container = document.getElementById('grouped-content');
  if (!container) return;

  const assignments = appState.assignments;
  if (assignments.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🗂</div><p>No assignments yet.</p></div>';
    return;
  }

  if (groupBy === 'course') {
    const uncategorized = assignments.filter(a => !a.courseId);
    let html = '';
    appState.courses.forEach(c => {
      const list = assignments.filter(a => a.courseId === c._id)
        .sort((a,b) => (a.due||'').localeCompare(b.due||''));
      if (!list.length) return;
      html += `
        <div class="group-section">
          <div class="group-label">
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.color}"></span>
            ${escHtml(c.name)} <span class="group-count">${list.length}</span>
          </div>
          <div class="assignments-list">${list.map(a => assignmentItemHtml(a)).join('')}</div>
        </div>`;
    });
    if (uncategorized.length) {
      html += `
        <div class="group-section">
          <div class="group-label">📂 No Course <span class="group-count">${uncategorized.length}</span></div>
          <div class="assignments-list">${uncategorized.map(a => assignmentItemHtml(a)).join('')}</div>
        </div>`;
    }
    container.innerHTML = html;
  } else {
    const pending  = assignments.filter(a => !a.done).sort((a,b) => (a.due||'').localeCompare(b.due||''));
    const done     = assignments.filter(a => a.done);
    const overdue  = pending.filter(a => daysUntil(a.due) < 0);
    const upcoming = pending.filter(a => daysUntil(a.due) >= 0);

    let html = '';
    if (overdue.length)  html += groupBlock('⚠️ Overdue',  overdue,  'var(--red)');
    if (upcoming.length) html += groupBlock('📋 Pending',  upcoming, '');
    if (done.length)     html += groupBlock('✅ Completed', done,    'var(--green)');
    container.innerHTML = html;
  }
}

function groupBlock(label, list, color) {
  return `
    <div class="group-section">
      <div class="group-label" ${color ? `style="color:${color}"` : ''}>
        ${label} <span class="group-count">${list.length}</span>
      </div>
      <div class="assignments-list">${list.map(a => assignmentItemHtml(a)).join('')}</div>
    </div>`;
}
