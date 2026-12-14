/* ==============================
   statsUtils.js — study statistics
   ============================== */

function minutesBetween(start, end) {
  const [sh, sm] = String(start).split(':').map(Number);
  const [eh, em] = String(end).split(':').map(Number);
  const d = (eh * 60 + em) - (sh * 60 + sm);
  return Number.isFinite(d) && d > 0 ? d : 0;
}

function pad(n) { return String(n).padStart(2, '0'); }
function toDateStr(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

/** Monday (YYYY-MM-DD) of the week containing the given YYYY-MM-DD date. */
function weekStartOf(todayStr) {
  const d = new Date(todayStr + 'T00:00:00');
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
  d.setDate(d.getDate() + diff);
  return toDateStr(d);
}

/**
 * assignments / sessions / courses are plain objects (or mongoose docs).
 * todayStr is the student's local date (YYYY-MM-DD).
 */
function computeStats({ assignments, sessions, courses, todayStr }) {
  // ── Assignments ──
  const total     = assignments.length;
  const completed = assignments.filter(a => a.done).length;
  const overdue   = assignments.filter(a => !a.done && a.due < todayStr).length;

  // ── Study time (completed sessions only) ──
  const doneSessions = sessions.filter(s => s.completed);
  const weekStart    = weekStartOf(todayStr);

  let totalMinutes = 0, weekMinutes = 0;
  const byCourse = new Map();

  for (const s of doneSessions) {
    const mins = minutesBetween(s.startTime, s.endTime);
    totalMinutes += mins;
    if (s.date >= weekStart && s.date <= todayStr) weekMinutes += mins;
    const key = s.courseId ? String(s.courseId) : 'none';
    byCourse.set(key, (byCourse.get(key) || 0) + mins);
  }

  const perCourse = [...byCourse.entries()].map(([key, minutes]) => {
    const course = courses.find(c => String(c._id) === key);
    return {
      courseId: key === 'none' ? null : key,
      name:  course ? course.name  : 'No course',
      color: course ? course.color : '#64748b',
      minutes,
    };
  }).sort((a, b) => b.minutes - a.minutes);

  return {
    assignments: {
      total,
      completed,
      pending: total - completed,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : null,
    },
    study: {
      totalMinutes,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      weekMinutes,
      sessionsCompleted: doneSessions.length,
      sessionsPlanned: sessions.length,
      perCourse,
    },
  };
}

module.exports = { computeStats, minutesBetween, weekStartOf };
