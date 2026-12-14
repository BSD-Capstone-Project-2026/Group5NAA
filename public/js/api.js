/* ==============================
   api.js — HTTP client
   ============================== */

const API = {
  base: '/api',

  _token() { return localStorage.getItem('sf_token'); },

  async _fetch(method, path, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    const token = this._token();
    if (token) opts.headers['Authorization'] = `Bearer ${token}`;
    if (body)  opts.body = JSON.stringify(body);

    const res = await fetch(this.base + path, opts);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  },

  get:    (path)        => API._fetch('GET',    path),
  post:   (path, body)  => API._fetch('POST',   path, body),
  put:    (path, body)  => API._fetch('PUT',    path, body),
  delete: (path)        => API._fetch('DELETE', path),

  /* ── Auth ── */
  login:          (email, password)            => API.post('/auth/login',          { email, password }),
  register:       (name, email, password)      => API.post('/auth/register',       { name, email, password }),
  forgotPassword: (email)                      => API.post('/auth/forgot-password',{ email }),
  resetPassword:  (email, token, newPassword)  => API.post('/auth/reset-password', { email, token, newPassword }),
  me:             ()                           => API.get('/auth/me'),

  /* ── Courses ── */
  getCourses:    ()         => API.get('/courses'),
  createCourse:  (data)     => API.post('/courses', data),
  updateCourse:  (id, data) => API.put(`/courses/${id}`, data),
  deleteCourse:  (id)       => API.delete(`/courses/${id}`),

  /* ── Assignments ── */
  getAssignments:   (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return API.get('/assignments' + (qs ? '?' + qs : ''));
  },
  createAssignment: (data)     => API.post('/assignments', data),
  updateAssignment: (id, data) => API.put(`/assignments/${id}`, data),
  deleteAssignment: (id)       => API.delete(`/assignments/${id}`),

  /* ── Schedule ── */
  getSchedule:       (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return API.get('/schedule' + (qs ? '?' + qs : ''));
  },
  createSession:     (data)     => API.post('/schedule', data),
  updateSession:     (id, data) => API.put(`/schedule/${id}`, data),
  rescheduleSession: (id, data) => API.put(`/schedule/${id}/reschedule`, data),
  deleteSession:     (id)       => API.delete(`/schedule/${id}`),
  getStudyTips:      ()         => API.get('/schedule/tips'),

  /* ── Recurring tasks ── */
  getRecurring:        ()         => API.get('/recurring'),
  createRecurring:     (data)     => API.post('/recurring', data),
  updateRecurring:     (id, data) => API.put(`/recurring/${id}`, data),
  deleteRecurring:     (id)       => API.delete(`/recurring/${id}`),
  getOccurrences:      (status)   => API.get(`/recurring/occurrences?status=${status}`),
  setOccurrenceDone:   (id, completed) => API.put(`/recurring/occurrences/${id}`, { completed }),

  /* ── Flashcards ── */
  getFlashcards:       (courseId) => API.get('/flashcards' + (courseId ? `?courseId=${courseId}` : '')),
  saveFlashcards:      (courseId, cards) => API.post('/flashcards', { courseId, cards }),
  deleteFlashcard:     (id)       => API.delete(`/flashcards/${id}`),

  /* ── AI ── */
  aiFlashcards:        (notes, count)            => API.post('/ai/flashcards', { notes, count }),
  aiBreakdown:         (instructions, dueDate)   => API.post('/ai/breakdown', { instructions, dueDate }),
  saveTasksBulk:       (courseId, tasks)         => API.post('/assignments/bulk', { courseId, tasks }),
  /* ── Course notes ── */
  getNotes:    (courseId)   => API.get('/notes' + (courseId ? `?courseId=${courseId}` : '')),
  createNote:  (data)       => API.post('/notes', data),
  updateNote:  (id, data)   => API.put(`/notes/${id}`, data),
  deleteNote:  (id)         => API.delete(`/notes/${id}`),

  /* ── Grades & GPA ── */
  getGrades:   ()           => API.get('/grades'),
  createGrade: (data)       => API.post('/grades', data),
  updateGrade: (id, data)   => API.put(`/grades/${id}`, data),
  deleteGrade: (id)         => API.delete(`/grades/${id}`),

  /* ── University grading scale (#136) ── */
  getUniversities: ()       => API.get('/grades/universities'),
  getUniversity:   (id)     => API.get(`/grades/universities/${encodeURIComponent(id)}`),
  setGradingScale: (data)   => API.put('/grades/scale', data),

  /* ── Course resource links (#143) ── */
  getResources:    (courseId) => API.get('/resources' + (courseId ? `?courseId=${courseId}` : '')),
  createResource:  (data)     => API.post('/resources', data),
  deleteResource:  (id)       => API.delete(`/resources/${id}`),

  /* ── Study statistics ── */
  getStats:    (today)      => API.get('/stats?today=' + encodeURIComponent(today)),
};
