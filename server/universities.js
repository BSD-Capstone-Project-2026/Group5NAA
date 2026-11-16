/* ==============================
   universities.js — grading scales per university
   Each scale: rows sorted high → low by `min` (lowest % that earns the grade).
   Scales are based on each school's published conversion tables; always confirm
   against your registrar's current calendar. Students whose school isn't listed
   can define a custom scale.
   ============================== */

// helper: [letter, min, points] → row objects
const rows = (arr) => arr.map(([letter, min, points]) => ({ letter, min, points }));

// 13-step +/- scale used by many Ontario schools (percent boundaries)
const PM = [['A+',90],['A',85],['A-',80],['B+',77],['B',73],['B-',70],['C+',67],['C',63],['C-',60],['D+',57],['D',53],['D-',50],['F',0]];
const withPoints = (pts) => rows(PM.map(([l, m], i) => [l, m, pts[i]]));

const UNIVERSITIES = [
  { id: 'default', name: 'StudyFlow Standard (4.0)', country: 'Generic', scaleMax: 4.0,
    grades: withPoints([4.0,4.0,3.7,3.3,3.0,2.7,2.3,2.0,1.7,1.3,1.0,0.7,0]) },

  { id: 'uoft', name: 'University of Toronto', country: 'Canada', scaleMax: 4.0,
    grades: withPoints([4.0,4.0,3.7,3.3,3.0,2.7,2.3,2.0,1.7,1.3,1.0,0.7,0]) },

  { id: 'tmu', name: 'Toronto Metropolitan University (TMU)', country: 'Canada', scaleMax: 4.33,
    grades: withPoints([4.33,4.0,3.67,3.33,3.0,2.67,2.33,2.0,1.67,1.33,1.0,0.67,0]) },

  { id: 'queens', name: "Queen's University", country: 'Canada', scaleMax: 4.3,
    grades: withPoints([4.3,4.0,3.7,3.3,3.0,2.7,2.3,2.0,1.7,1.3,1.0,0.7,0]) },

  { id: 'york', name: 'York University', country: 'Canada', scaleMax: 9,
    grades: rows([['A+',90,9],['A',80,8],['B+',75,7],['B',70,6],['C+',65,5],['C',60,4],['D+',55,3],['D',50,2],['E',40,1],['F',0,0]]) },

  { id: 'mcmaster', name: 'McMaster University', country: 'Canada', scaleMax: 12,
    grades: withPoints([12,11,10,9,8,7,6,5,4,3,2,1,0]) },

  { id: 'carleton', name: 'Carleton University', country: 'Canada', scaleMax: 12,
    grades: withPoints([12,11,10,9,8,7,6,5,4,3,2,1,0]) },

  { id: 'uottawa', name: 'University of Ottawa', country: 'Canada', scaleMax: 10,
    grades: rows([['A+',90,10],['A',85,9],['A-',80,8],['B+',75,7],['B',70,6],['C+',65,5],['C',60,4],['D+',55,3],['D',50,2],['E',40,1],['F',0,0]]) },

  { id: 'seneca', name: 'Seneca Polytechnic', country: 'Canada', scaleMax: 4.0,
    grades: rows([['A+',90,4.0],['A',80,4.0],['B+',75,3.5],['B',70,3.0],['C+',65,2.5],['C',60,2.0],['D+',55,1.5],['D',50,1.0],['F',0,0]]) },

  { id: 'humber', name: 'Humber Polytechnic', country: 'Canada', scaleMax: 4.0,
    grades: rows([['A+',90,4.0],['A',80,4.0],['B+',75,3.5],['B',70,3.0],['C+',65,2.5],['C',60,2.0],['D+',55,1.5],['D',50,1.0],['F',0,0]]) },

  { id: 'us-plusminus', name: 'US Standard 4.0 (with +/−)', country: 'United States', scaleMax: 4.0,
    grades: rows([['A+',97,4.0],['A',93,4.0],['A-',90,3.7],['B+',87,3.3],['B',83,3.0],['B-',80,2.7],['C+',77,2.3],['C',73,2.0],['C-',70,1.7],['D+',67,1.3],['D',63,1.0],['D-',60,0.7],['F',0,0]]) },

  { id: 'us-plain', name: 'US Standard 4.0 (letters only, no +/−)', country: 'United States', scaleMax: 4.0,
    grades: rows([['A',90,4.0],['B',80,3.0],['C',70,2.0],['D',60,1.0],['F',0,0]]) },
];

const DEFAULT_ID = 'default';
const byId = Object.fromEntries(UNIVERSITIES.map(u => [u.id, u]));

/** Public list (no grade rows) for the dropdown. */
function listUniversities() {
  return UNIVERSITIES.map(({ id, name, country, scaleMax }) => ({ id, name, country, scaleMax }));
}

function getUniversity(id) { return byId[id] || null; }

/**
 * Validate and normalise a student-defined scale.
 * Returns { scale } or { error }.
 */
function validateCustomScale(input) {
  if (!input || typeof input !== 'object') return { error: 'Provide a custom scale.' };
  const name = String(input.name || '').trim().slice(0, 80) || 'My custom scale';
  const raw = Array.isArray(input.grades) ? input.grades : [];
  if (raw.length < 2 || raw.length > 20) return { error: 'A custom scale needs between 2 and 20 grade rows.' };

  const seenLetters = new Set(), seenMins = new Set(), out = [];
  for (const r of raw) {
    const letter = String(r.letter ?? '').trim().toUpperCase();
    const min = Number(r.min), points = Number(r.points);
    if (!letter || letter.length > 4) return { error: 'Each grade needs a letter label (1–4 characters).' };
    if (!/^[A-Z0-9+\-]+$/.test(letter)) return { error: `"${letter}" is not a valid grade label.` };
    if (!Number.isFinite(min) || min < 0 || min > 100) return { error: `Minimum % for ${letter} must be between 0 and 100.` };
    if (!Number.isFinite(points) || points < 0 || points > 20) return { error: `Points for ${letter} must be between 0 and 20.` };
    if (seenLetters.has(letter)) return { error: `Grade "${letter}" is listed twice.` };
    if (seenMins.has(min)) return { error: `Two grades start at ${min}%. Each minimum % must be different.` };
    seenLetters.add(letter); seenMins.add(min);
    out.push({ letter, min, points });
  }
  if (!seenMins.has(0)) return { error: 'One grade must start at 0% so every percentage maps to a grade.' };
  out.sort((a, b) => b.min - a.min);
  const scaleMax = Math.max(...out.map(r => r.points));
  return { scale: { id: 'custom', name, country: 'Custom', scaleMax: scaleMax > 0 ? scaleMax : 4, grades: out } };
}

/** The scale in effect for a user document (falls back to the default). */
function scaleForUser(user) {
  if (user && user.universityId === 'custom' && user.customScale && Array.isArray(user.customScale.grades)) {
    const grades = [...user.customScale.grades].sort((a, b) => b.min - a.min);
    return { id: 'custom', name: user.customScale.name || 'My custom scale', country: 'Custom',
             scaleMax: Math.max(...grades.map(g => g.points), 0) || 4, grades };
  }
  return getUniversity(user && user.universityId) || getUniversity(DEFAULT_ID);
}

module.exports = { UNIVERSITIES, DEFAULT_ID, listUniversities, getUniversity, validateCustomScale, scaleForUser };
