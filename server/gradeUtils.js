/* ==============================
   gradeUtils.js — grade parsing + GPA maths
   All functions take a scale ({ grades:[{letter,min,points}], scaleMax, name })
   so each student's university scale is applied. Defaults to StudyFlow Standard.
   ============================== */
const { getUniversity, DEFAULT_ID } = require('./universities');

const DEFAULT_SCALE = getUniversity(DEFAULT_ID);
const SCALE = DEFAULT_SCALE.grades;   // kept for backwards compatibility

const sorted = (scale) => [...scale.grades].sort((a, b) => b.min - a.min);

/** Row of the scale that a percentage falls into. */
function rowForPercent(percent, scale = DEFAULT_SCALE) {
  return sorted(scale).find(r => percent >= r.min) || null;
}

/**
 * Accepts a percentage ("87", "87.5", "87%") or a letter grade ("A-", "b+")
 * from the given scale. Returns { letter, points, percent } (percent null for
 * letter input), or null when the input is not valid for that scale.
 */
function parseGrade(input, scale = DEFAULT_SCALE) {
  if (input === undefined || input === null) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  const pctMatch = raw.match(/^(\d{1,3}(?:\.\d+)?)\s*%?$/);
  if (pctMatch) {
    const percent = parseFloat(pctMatch[1]);
    if (percent < 0 || percent > 100) return null;
    const row = rowForPercent(percent, scale);
    return row ? { letter: row.letter, points: row.points, percent } : null;
  }

  const letter = raw.toUpperCase();
  const row = scale.grades.find(s => s.letter.toUpperCase() === letter);
  return row ? { letter: row.letter, points: row.points, percent: null } : null;
}

/**
 * Re-map an existing stored grade onto a new scale (used when the student
 * switches university). Percent grades are re-evaluated exactly; letter-only
 * grades keep their letter if the new scale has it, otherwise they are mapped
 * through the old scale's minimum % for that letter.
 */
function regrade(grade, oldScale, newScale) {
  if (typeof grade.percent === 'number') return parseGrade(grade.percent, newScale);
  const same = newScale.grades.find(r => r.letter.toUpperCase() === String(grade.letter).toUpperCase());
  if (same) return { letter: same.letter, points: same.points, percent: null };
  const old = oldScale.grades.find(r => r.letter.toUpperCase() === String(grade.letter).toUpperCase());
  const row = old ? rowForPercent(old.min, newScale) : null;
  return row ? { letter: row.letter, points: row.points, percent: null } : null;
}

/** Credit-weighted GPA, rounded to 2 decimals. null when there is nothing to average. */
function computeGpa(grades) {
  let weighted = 0, credits = 0;
  for (const g of grades) {
    const c = Number(g.credits);
    if (!(c > 0)) continue;
    weighted += g.points * c;
    credits  += c;
  }
  if (credits === 0) return null;
  return Math.round((weighted / credits) * 100) / 100;
}

function summarise(grades, scale = DEFAULT_SCALE) {
  const withPercent = grades.filter(g => typeof g.percent === 'number');
  return {
    gpa: computeGpa(grades),
    gradedCourses: grades.length,
    totalCredits: grades.reduce((s, g) => s + (Number(g.credits) || 0), 0),
    averagePercent: withPercent.length
      ? Math.round((withPercent.reduce((s, g) => s + g.percent, 0) / withPercent.length) * 10) / 10
      : null,
    scaleName: scale.name,
    scaleMax: scale.scaleMax,
  };
}

module.exports = { SCALE, DEFAULT_SCALE, parseGrade, regrade, rowForPercent, computeGpa, summarise };
