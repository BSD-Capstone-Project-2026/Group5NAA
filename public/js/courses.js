/* ==============================
   courses.js
   ============================== */

function openCourseModal(courseId) {
  const isEdit = !!courseId;
  document.getElementById('course-modal-title').textContent = isEdit ? 'Edit Course' : 'Add Course';
  document.getElementById('edit-course-id').value = courseId || '';

  let selectedColor = COURSE_COLORS[0];
  if (isEdit) {
    const c = appState.courses.find(c => c._id === courseId);
    if (!c) return;
    document.getElementById('course-name').value       = c.name;
    document.getElementById('course-code').value       = c.code || '';
    document.getElementById('course-instructor').value = c.instructor || '';
    selectedColor = c.color || COURSE_COLORS[0];
  } else {
    document.getElementById('course-name').value       = '';
    document.getElementById('course-code').value       = '';
    document.getElementById('course-instructor').value = '';
    const used = appState.courses.map(c => c.color);
    selectedColor = COURSE_COLORS.find(c => !used.includes(c)) || COURSE_COLORS[0];
  }

  renderColorSwatches(selectedColor);
  openModal('modal-course');
  setTimeout(() => document.getElementById('course-name').focus(), 100);
}

async function saveCourse() {
  const name = document.getElementById('course-name').value.trim();
  if (!name) { toast('Course name is required.', 'error'); return; }

  const payload = {
    name,
    code:       document.getElementById('course-code').value.trim(),
    instructor: document.getElementById('course-instructor').value.trim(),
    color:      getSelectedColor(),
  };

  const courseId = document.getElementById('edit-course-id').value;
  setLoading('btn-save-course', true);
  try {
    if (courseId) {
      const updated = await API.updateCourse(courseId, payload);
      appState.courses = appState.courses.map(c => c._id === courseId ? updated : c);
      toast('Course updated.', 'success');
    } else {
      const created = await API.createCourse(payload);
      appState.courses.push(created);
      toast('Course added!', 'success');
    }
    closeAllModals();
    renderCourses();
    refreshCourseSelects();
    renderDashboard();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-save-course', false);
  }
}

function confirmDeleteCourse(courseId) {
  const course = appState.courses.find(c => c._id === courseId);
  if (!course) return;
  const count  = appState.assignments.filter(a => a.courseId === courseId).length;
  const nCount = appState.notes.filter(n => n.courseId === courseId).length;
  document.getElementById('confirm-message').textContent =
    `Delete "${course.name}"? This will also remove ${count} assignment(s), ${nCount} note(s) its links and its grade.`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteCourse(courseId);
      appState.courses      = appState.courses.filter(c => c._id !== courseId);
      appState.assignments  = appState.assignments.filter(a => a.courseId !== courseId);
      appState.flashcards   = (appState.flashcards || []).filter(f => f.courseId !== courseId);
      appState.notes        = appState.notes.filter(n => n.courseId !== courseId);
      appState.resources    = appState.resources.filter(r => r.courseId !== courseId);
      await loadGrades();   // grade + GPA are removed with the course
      toast('Course deleted.', 'success');
      closeAllModals();
      renderCourses();
      refreshCourseSelects();
      renderDashboard();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
  openModal('modal-confirm');
}

function renderCourses() {
  const courses = appState.courses;
  const grid    = document.getElementById('courses-grid');
  const empty   = document.getElementById('courses-empty');

  if (courses.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.innerHTML = courses.map(c => {
    const total = appState.assignments.filter(a => a.courseId === c._id).length;
    const done  = appState.assignments.filter(a => a.courseId === c._id && a.done).length;
    const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
    const noteCount = appState.notes.filter(n => n.courseId === c._id).length;
    const grade = appState.grades.find(g => g.courseId === c._id);
    return `
      <div class="course-card" style="border-left-color:${c.color}">
        <div class="course-code" style="color:${c.color}">${escHtml(c.code || '—')}</div>
        <div class="course-name">${escHtml(c.name)}</div>
        <div class="course-instructor">${c.instructor ? '👤 ' + escHtml(c.instructor) : ''}</div>
        <div class="course-stats">
          <span>📋 ${total} assignment${total !== 1 ? 's' : ''}</span>
          <span>✅ ${done} done</span>
          ${grade ? `<span>🎓 ${escHtml(grade.letter)}</span>` : ''}
        </div>
        <div class="course-progress" title="${pct}% of assignments complete">
          <div class="course-progress-bar" style="width:${pct}%;background:${c.color}"></div>
        </div>
        <div class="course-progress-label">${pct}% complete</div>
        <div class="course-actions">
          <button class="btn btn-primary small" onclick="openCourseDetail('${c._id}')">📝 Notes (${noteCount})</button>
          <button class="btn btn-ghost small" onclick="openCourseModal('${c._id}')">Edit</button>
          <button class="btn btn-ghost small" style="color:var(--red)" onclick="confirmDeleteCourse('${c._id}')">Delete</button>
        </div>
      </div>
    `;
  }).join('');
}

function refreshCourseSelects() {
  const courses = appState.courses;
  const base    = '<option value="">— None —</option>';
  const opts    = courses.map(c => `<option value="${c._id}">${escHtml(c.name)}</option>`).join('');

  const sel = document.getElementById('assignment-course');
  if (sel) sel.innerHTML = base + opts;

  // Selects used by the recurring / flashcard / breakdown features (keep current choice)
  [['recurring-course', base], ['bd-course', base], ['fc-course', '<option value="">— Choose a course —</option>'],
   ['fc-filter-course', '<option value="">All courses</option>']].forEach(([id, first]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const prev = el.value;
    el.innerHTML = first + opts;
    if (prev && courses.some(c => c._id === prev)) el.value = prev;
  });

  const filterSel = document.getElementById('filter-course');
  if (filterSel) {
    filterSel.innerHTML = '<option value="">All Courses</option>' +
      courses.map(c => `<option value="${c._id}">${escHtml(c.name)}</option>`).join('');
  }
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
