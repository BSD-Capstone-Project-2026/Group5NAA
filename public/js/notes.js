/* ==============================
   notes.js — Course notes
   User Story #115: keep notes for each course
   ============================== */

let currentCourseId = null;

function openCourseDetail(courseId) {
  currentCourseId = courseId;
  switchView('coursedetail', document.querySelector('.nav-item[data-view="courses"]'));
}

function formatNoteDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderCourseDetail() {
  const course = appState.courses.find(c => c._id === currentCourseId);
  const info   = document.getElementById('coursedetail-info');
  const list   = document.getElementById('coursedetail-notes');
  const empty  = document.getElementById('coursedetail-empty');
  const count  = document.getElementById('coursedetail-count');
  if (!info || !list) return;

  if (!course) {                       // course was deleted / not found
    switchView('courses', document.querySelector('.nav-item[data-view="courses"]'));
    return;
  }

  renderResources();
  const grade = appState.grades.find(g => g.courseId === course._id);
  info.style.borderLeftColor = course.color;
  info.innerHTML = `
    <div class="course-code" style="color:${course.color}">${escHtml(course.code || '—')}</div>
    <div class="course-name">${escHtml(course.name)}</div>
    <div class="course-instructor">${course.instructor ? '👤 ' + escHtml(course.instructor) : ''}</div>
    ${grade ? `<div class="course-stats"><span>🎓 Current grade: ${escHtml(grade.letter)}${typeof grade.percent === 'number' ? ' (' + grade.percent + '%)' : ''}</span></div>` : ''}
  `;

  const notes = appState.notes
    .filter(n => n.courseId === course._id)
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  count.textContent = notes.length;
  count.className   = 'badge' + (notes.length === 0 ? ' zero' : '');

  if (notes.length === 0) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  list.innerHTML = notes.map(n => `
    <article class="note-card" data-note-id="${n._id}">
      <div class="note-head">
        <h4 class="note-title">${escHtml(n.title || 'Untitled note')}</h4>
        <div class="note-actions">
          <button class="btn btn-ghost btn-icon small" title="Edit note"   onclick="openNoteModal('${n._id}')">✏️</button>
          <button class="btn btn-ghost btn-icon small" title="Delete note" onclick="confirmDeleteNote('${n._id}')">🗑</button>
        </div>
      </div>
      <div class="note-body">${escHtml(n.content)}</div>
      <div class="note-meta">${n.updatedAt && n.createdAt && n.updatedAt !== n.createdAt ? 'Edited ' : 'Added '}${formatNoteDate(n.updatedAt || n.createdAt)}</div>
    </article>
  `).join('');
}

function openNoteModal(noteId) {
  const isEdit = !!noteId;
  document.getElementById('note-modal-title').textContent = isEdit ? 'Edit Note' : 'Add Note';
  document.getElementById('edit-note-id').value = noteId || '';

  if (isEdit) {
    const n = appState.notes.find(n => n._id === noteId);
    if (!n) return;
    document.getElementById('note-title').value   = n.title || '';
    document.getElementById('note-content').value = n.content || '';
  } else {
    document.getElementById('note-title').value   = '';
    document.getElementById('note-content').value = '';
  }
  openModal('modal-note');
  setTimeout(() => document.getElementById(isEdit ? 'note-content' : 'note-title').focus(), 100);
}

async function saveNote() {
  const title   = document.getElementById('note-title').value.trim();
  const content = document.getElementById('note-content').value.trim();
  if (!content) { toast('Note content is required.', 'error'); return; }

  const noteId = document.getElementById('edit-note-id').value;
  setLoading('btn-save-note', true);
  try {
    if (noteId) {
      const updated = await API.updateNote(noteId, { title, content });
      appState.notes = appState.notes.map(n => n._id === noteId ? updated : n);
      toast('Note updated.', 'success');
    } else {
      // Always saved under the course currently being viewed
      const created = await API.createNote({ courseId: currentCourseId, title, content });
      appState.notes.push(created);
      toast('Note added!', 'success');
    }
    closeAllModals();
    renderCourseDetail();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-save-note', false);
  }
}

function confirmDeleteNote(noteId) {
  const n = appState.notes.find(n => n._id === noteId);
  if (!n) return;
  document.getElementById('confirm-message').textContent = `Delete note "${n.title || 'Untitled note'}"?`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteNote(noteId);
      appState.notes = appState.notes.filter(x => x._id !== noteId);
      toast('Note deleted.', 'success');
      closeAllModals();
      renderCourseDetail();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
  openModal('modal-confirm');
}
