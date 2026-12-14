/* ==============================
   app.js — Bootstrap & State
   ============================== */

// Global in-memory state (loaded from API)
const appState = {
  user:        null,
  courses:     [],
  assignments: [],
  sessions:    [],   // study schedule sessions
  recurring:   [],   // recurring task rules
  occurrences: [],   // generated recurring task instances (upcoming / completed)
  flashcards:  [],   // saved flashcards
  notes:       [],   // course notes
  grades:      [],   // one grade per course
  gradeSummary: { gpa: null, gradedCourses: 0, totalCredits: 0, averagePercent: null, scaleName: 'StudyFlow Standard (4.0)', scaleMax: 4 },
  scale:        null,  // grading scale in effect (from the student's university)
  universities: [],    // dropdown list
  resources:    [],    // course resource links
};

document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('sf_token');
  if (token) {
    try {
      const { user } = await API.me();
      await initApp(user);
    } catch {
      localStorage.removeItem('sf_token');
      document.getElementById('screen-login').classList.add('active');
    }
  } else {
    document.getElementById('screen-login').classList.add('active');
  }
});

async function initApp(user) {
  appState.user = user;
  document.body.classList.remove('auth-page');
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-app').classList.add('active');

  // Sidebar user info
  document.getElementById('user-name-display').textContent  = user.name;
  document.getElementById('user-email-display').textContent = user.email;
  document.getElementById('user-avatar').textContent        = user.name.charAt(0).toUpperCase();

  // Load all data from MongoDB
  await Promise.all([loadCourses(), loadAssignments(), loadSessions(), loadNotes(), loadGrades(), loadResources(), loadUniversities()]);

  switchView('dashboard', document.querySelector('.nav-item[data-view="dashboard"]'));

  if (window._dashInterval) clearInterval(window._dashInterval);
  window._dashInterval = setInterval(() => {
    if (document.getElementById('view-dashboard').classList.contains('active')) renderDashboard();
  }, 60000);
}

async function loadCourses() {
  try {
    appState.courses = await API.getCourses();
    refreshCourseSelects();
  } catch (err) {
    console.error('loadCourses:', err);
  }
}

async function loadAssignments() {
  try {
    appState.assignments = await API.getAssignments();
  } catch (err) {
    console.error('loadAssignments:', err);
  }
}

async function loadNotes() {
  try {
    appState.notes = await API.getNotes();
  } catch (err) {
    console.error('loadNotes:', err);
  }
}

async function loadGrades() {
  try {
    const { grades, summary, scale } = await API.getGrades();
    appState.grades = grades;
    appState.gradeSummary = summary;
    if (scale) appState.scale = scale;
  } catch (err) {
    console.error('loadGrades:', err);
  }
}

async function loadResources() {
  try {
    appState.resources = await API.getResources();
  } catch (err) {
    console.error('loadResources:', err);
  }
}

async function loadUniversities() {
  try {
    appState.universities = (await API.getUniversities()).universities;
  } catch (err) {
    console.error('loadUniversities:', err);
  }
}

async function loadSessions() {
  try {
    // Load a wider window: 4 weeks back and 8 weeks ahead
    const start = new Date();
    start.setDate(start.getDate() - 28);
    const end = new Date();
    end.setDate(end.getDate() + 56);
    // Fetch all (no range filter) and cache locally
    appState.sessions = await API.getSchedule();
  } catch (err) {
    console.error('loadSessions:', err);
  }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllModals();
  if (e.key === 'Enter' && !e.shiftKey) {
    const overlay = document.getElementById('modal-overlay');
    if (overlay.classList.contains('hidden')) return;
    if (!document.getElementById('modal-course').classList.contains('hidden')) {
      if (document.activeElement.tagName !== 'TEXTAREA') saveCourse();
    } else if (!document.getElementById('modal-assignment').classList.contains('hidden')) {
      if (document.activeElement.tagName !== 'TEXTAREA') saveAssignment();
    } else if (!document.getElementById('modal-grade').classList.contains('hidden')) {
      saveGrade();
    }
  }
  if (e.key === 'Enter') {
    if (document.getElementById('screen-login').classList.contains('active')) handleLogin();
    if (document.getElementById('screen-register').classList.contains('active')) handleRegister();
  }
});
