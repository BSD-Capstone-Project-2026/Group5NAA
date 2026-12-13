/* ==============================
   ui.js — UI Utilities
   ============================== */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function switchView(view, clickedEl) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (clickedEl) clickedEl.classList.add('active');
  else {
    const navEl = document.querySelector(`.nav-item[data-view="${view}"]`);
    if (navEl) navEl.classList.add('active');
  }
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + view).classList.add('active');
  const titles = { dashboard: 'Dashboard', courses: 'My Courses', assignments: 'Assignments', grouped: 'Grouped View', schedule: 'Study Schedule', recurring: 'Recurring Tasks', flashcards: 'Flashcards', breakdown: 'Assignment Breakdown', tips: 'Study Tips', account: 'My Account' };
  document.getElementById('view-title').textContent = titles[view] || '';
  if (view === 'dashboard')   { renderDashboard(); loadDashOccurrences().then(() => { if (document.getElementById('view-dashboard').classList.contains('active')) renderDashboard(); }); }
  if (view === 'courses')     renderCourses();
  if (view === 'assignments') renderAssignments();
  if (view === 'grouped')     renderGrouped();
  if (view === 'schedule')    renderScheduleView();
  if (view === 'recurring')   renderRecurringView();
  if (view === 'flashcards')  renderFlashcardsView();
  if (view === 'breakdown')   renderBreakdownView();
  if (view === 'tips')        loadTips();
  if (view === 'account')     renderAccount();
  if (window.innerWidth < 768) closeSidebar();
  return false;
}

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }
function closeSidebar()   { document.getElementById('sidebar').classList.remove('open'); }

function openModal(id) {
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}
function closeAllModals() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
}
function closeModal(e) {
  if (e.target === document.getElementById('modal-overlay')) closeAllModals();
}

function toast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
  else { input.type = 'password'; btn.textContent = '👁'; }
}

/* ── Colors ── */
const COURSE_COLORS = [
  '#7c6af7','#4da8f5','#3ecf6e','#f0b429',
  '#f26b6b','#e879f9','#06b6d4','#fb923c',
  '#a3e635','#64748b',
];

function renderColorSwatches(selectedColor) {
  const container = document.getElementById('color-swatches');
  container.innerHTML = '';
  COURSE_COLORS.forEach(color => {
    const swatch = document.createElement('div');
    swatch.className = 'color-swatch' + (color === selectedColor ? ' selected' : '');
    swatch.style.background = color;
    swatch.onclick = () => {
      container.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
      swatch.classList.add('selected');
    };
    container.appendChild(swatch);
  });
}

function getSelectedColor() {
  const sel = document.querySelector('.color-swatch.selected');
  return sel ? sel.style.background : COURSE_COLORS[0];
}

/* ── Date helpers ── */
function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
}
function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0);
  const due   = new Date(dateStr + 'T00:00:00');
  return Math.ceil((due - today) / 86400000);
}
function dueDateClass(dateStr) {
  const d = daysUntil(dateStr);
  if (d < 0) return 'overdue';
  if (d === 0) return 'due-today';
  if (d <= 2) return 'due-soon';
  return '';
}
function dueDateLabel(dateStr) {
  const d = daysUntil(dateStr);
  if (d < 0)  return `${Math.abs(d)}d overdue`;
  if (d === 0) return 'Due today';
  if (d === 1) return 'Due tomorrow';
  return formatDate(dateStr);
}
