/* ==============================
   grades.js — Grades & GPA
   User Story #116: track grades and GPA
   ============================== */

function fmtGpa(v) { return v === null || v === undefined ? '—' : Number(v).toFixed(2); }

function renderGrades() {
  const { courses, grades, gradeSummary: s } = appState;
  const statsEl = document.getElementById('grades-stats');
  const listEl  = document.getElementById('grades-list');
  const emptyEl = document.getElementById('grades-empty');
  if (!statsEl || !listEl) return;

  statsEl.innerHTML = [
    { label: 'Current GPA',    value: fmtGpa(s.gpa),                         sub: `on the ${s.scaleMax} scale`,  color: 'var(--accent)' },
    { label: 'Graded Courses', value: s.gradedCourses,                       sub: `of ${courses.length} course${courses.length !== 1 ? 's' : ''}`, color: 'var(--blue)' },
    { label: 'Total Credits',  value: s.totalCredits,                        sub: 'counted in GPA',  color: 'var(--green)' },
    { label: 'Average %',      value: s.averagePercent === null ? '—' : s.averagePercent + '%', sub: 'where % was entered', color: 'var(--yellow)' },
  ].map(x => `
    <div class="stat-card">
      <div class="stat-label">${x.label}</div>
      <div class="stat-value" style="color:${x.color}" data-stat="${x.label}">${x.value}</div>
      <div class="stat-sub">${x.sub}</div>
    </div>`).join('');

  const banner = document.getElementById('grades-scale-banner');
  if (banner) banner.innerHTML = `Grading scale: <strong>${escHtml(s.scaleName || 'StudyFlow Standard (4.0)')}</strong> · <a href="#" onclick="switchView('account',document.querySelector('.nav-item[data-view=account]'));return false">Change in My Account</a>`;
  const hint = document.getElementById('grades-hint');
  if (hint) hint.textContent = `GPA = Σ(grade points × credits) ÷ Σ credits, using the ${s.scaleName || 'selected'} scale (max ${s.scaleMax}). Percentages are converted to letters automatically.`;

  if (courses.length === 0) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  listEl.innerHTML = courses.map(c => {
    const g = grades.find(g => g.courseId === c._id);
    return `
      <div class="grade-row" data-course-id="${c._id}">
        <div class="item-dot" style="background:${c.color}"></div>
        <div class="grade-course">
          <div class="item-name">${escHtml(c.name)}</div>
          <div class="item-sub">${escHtml(c.code || '')}</div>
        </div>
        ${g ? `
          <div class="grade-value">
            <span class="grade-letter">${escHtml(g.letter)}</span>
            <span class="grade-detail">${typeof g.percent === 'number' ? g.percent + '% · ' : ''}${Number(g.points).toFixed(2).replace(/\.?0+$/, '')} pts · ${g.credits} cr</span>
          </div>
          <div class="grade-actions">
            <button class="btn btn-ghost btn-icon small" title="Edit grade"   onclick="openGradeModal('${c._id}')">✏️</button>
            <button class="btn btn-ghost btn-icon small" title="Delete grade" onclick="confirmDeleteGrade('${g._id}')">🗑</button>
          </div>` : `
          <div class="grade-value"><span class="grade-detail">No grade yet</span></div>
          <div class="grade-actions">
            <button class="btn btn-ghost small" onclick="openGradeModal('${c._id}')">+ Add grade</button>
          </div>`}
      </div>`;
  }).join('');
}

function openGradeModal(courseId) {
  if (appState.courses.length === 0) { toast('Add a course first.', 'error'); return; }

  const existing = courseId ? appState.grades.find(g => g.courseId === courseId) : null;
  const sel = document.getElementById('grade-course');

  if (existing) {
    document.getElementById('grade-modal-title').textContent = 'Edit Grade';
    document.getElementById('edit-grade-id').value = existing._id;
    sel.innerHTML = appState.courses.map(c => `<option value="${c._id}">${escHtml(c.name)}</option>`).join('');
    sel.value = courseId;
    sel.disabled = true;
    document.getElementById('grade-input').value   = typeof existing.percent === 'number' ? existing.percent : existing.letter;
    document.getElementById('grade-credits').value = existing.credits;
  } else {
    // Only courses that don't have a grade yet
    const available = appState.courses.filter(c => !appState.grades.some(g => g.courseId === c._id));
    if (available.length === 0) { toast('Every course already has a grade. Edit one instead.', 'info'); return; }
    document.getElementById('grade-modal-title').textContent = 'Add Grade';
    document.getElementById('edit-grade-id').value = '';
    sel.innerHTML = available.map(c => `<option value="${c._id}">${escHtml(c.name)}</option>`).join('');
    sel.value = courseId && available.some(c => c._id === courseId) ? courseId : available[0]._id;
    sel.disabled = false;
    document.getElementById('grade-input').value   = '';
    document.getElementById('grade-credits').value = 3;
  }
  const gh = document.getElementById('grade-hint');
  if (gh && appState.scale) gh.textContent = 'Enter a percentage (0–100) or a letter grade from your scale: ' + [...appState.scale.grades].sort((a,b)=>b.min-a.min).map(g => g.letter).join(', ') + '.';
  openModal('modal-grade');
  setTimeout(() => document.getElementById('grade-input').focus(), 100);
}

async function saveGrade() {
  const grade   = document.getElementById('grade-input').value.trim();
  const credits = document.getElementById('grade-credits').value;
  const gradeId = document.getElementById('edit-grade-id').value;
  const courseId = document.getElementById('grade-course').value;

  if (!grade) { toast('Enter a grade (e.g. 87 or A-).', 'error'); return; }
  if (!(Number(credits) > 0)) { toast('Credits must be greater than 0.', 'error'); return; }

  setLoading('btn-save-grade', true);
  try {
    if (gradeId) {
      await API.updateGrade(gradeId, { grade, credits });
      toast('Grade updated.', 'success');
    } else {
      await API.createGrade({ courseId, grade, credits });
      toast('Grade added!', 'success');
    }
    await loadGrades();          // refresh grades + recalculated GPA
    closeAllModals();
    renderGrades();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-save-grade', false);
  }
}

function confirmDeleteGrade(gradeId) {
  const g = appState.grades.find(x => x._id === gradeId);
  if (!g) return;
  const course = appState.courses.find(c => c._id === g.courseId);
  document.getElementById('confirm-message').textContent =
    `Delete the grade for "${course ? course.name : 'this course'}"? Your GPA will be recalculated.`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteGrade(gradeId);
      await loadGrades();
      toast('Grade deleted.', 'success');
      closeAllModals();
      renderGrades();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
  openModal('modal-confirm');
}
