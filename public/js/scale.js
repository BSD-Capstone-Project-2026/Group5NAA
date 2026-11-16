/* ==============================
   scale.js — University & grading scale (My Account)
   User Story #136: pick your university so GPA uses its exact scale
   ============================== */

const CUSTOM_ID = 'custom';
let _uniActive = -1;      // keyboard-highlighted option
let _uniItems  = [];      // currently rendered options

function fmtPts(n) { return Number(n).toFixed(2).replace(/\.?0+$/, ''); }

/* ── Render the whole card ── */
function renderScaleCard() {
  const input = document.getElementById('uni-search');
  if (!input) return;
  const scale = appState.scale;
  const isCustom = appState.user && appState.user.universityId === CUSTOM_ID;

  input.value = scale ? (isCustom ? `Custom — ${scale.name}` : scale.name) : '';
  document.getElementById('uni-current').textContent = scale
    ? `Applied to your GPA: ${scale.name} · max ${scale.scaleMax} points`
    : '';
  renderScalePreview(scale);
  if (!isCustom) closeCustomEditor();
  bindUniCombo();
}

function renderScalePreview(scale) {
  const el = document.getElementById('scale-preview');
  if (!el || !scale) { if (el) el.innerHTML = ''; return; }
  const rows = [...scale.grades].sort((a, b) => b.min - a.min).map((g, i, arr) => {
    const max = i === 0 ? 100 : (arr[i - 1].min - 0.01);
    return `<tr><td>${escHtml(g.letter)}</td><td>${g.min}${i === 0 ? '–100' : '–' + (Math.round(max * 100) / 100)}%</td><td>${fmtPts(g.points)}</td></tr>`;
  }).join('');
  el.innerHTML = `
    <div class="scale-table-wrap">
      <table class="scale-table">
        <thead><tr><th>Grade</th><th>Percent</th><th>Points</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="field-hint">Always confirm against your registrar’s current grading policy. Not listed? Choose “Custom” in the dropdown.</div>`;
}

/* ── Searchable dropdown ── */
let _comboBound = false;
function bindUniCombo() {
  if (_comboBound) return;
  _comboBound = true;
  const input = document.getElementById('uni-search');
  const list  = document.getElementById('uni-list');

  input.addEventListener('focus', () => { input.select(); openUniList(''); });
  input.addEventListener('input', () => openUniList(input.value));
  input.addEventListener('keydown', (e) => {
    if (list.classList.contains('hidden') && (e.key === 'ArrowDown' || e.key === 'Enter')) { openUniList(''); e.preventDefault(); return; }
    if (e.key === 'ArrowDown') { moveUniActive(1);  e.preventDefault(); }
    else if (e.key === 'ArrowUp') { moveUniActive(-1); e.preventDefault(); }
    else if (e.key === 'Enter') { if (_uniItems[_uniActive]) chooseUniversity(_uniItems[_uniActive].id); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'Escape') { closeUniList(); renderScaleCard(); e.stopPropagation(); }
  });
  // mousedown (not click) so it fires before the input loses focus
  list.addEventListener('mousedown', (e) => {
    const li = e.target.closest('li[data-id]');
    if (li) { e.preventDefault(); chooseUniversity(li.dataset.id); }
  });
  document.addEventListener('mousedown', (e) => {
    if (!document.getElementById('uni-combo').contains(e.target)) { closeUniList(); renderScaleCard(); }
  });
}

function openUniList(query) {
  const input = document.getElementById('uni-search');
  const list  = document.getElementById('uni-list');
  const q = query.trim().toLowerCase();
  const matches = appState.universities.filter(u =>
    !q || u.name.toLowerCase().includes(q) || u.country.toLowerCase().includes(q));
  _uniItems = [...matches, { id: CUSTOM_ID, name: 'Custom — my university isn’t listed', country: 'Define my own scale', scaleMax: null }];

  list.innerHTML = (matches.length === 0
    ? '<li class="combo-empty">No university matches your search.</li>' : '') +
    _uniItems.map((u, i) => `
      <li role="option" data-id="${escHtml(u.id)}" data-i="${i}" class="combo-opt${u.id === CUSTOM_ID ? ' combo-custom' : ''}">
        <span>${escHtml(u.name)}</span>
        <small>${escHtml(u.country)}${u.scaleMax ? ' · ' + fmtPts(u.scaleMax) + ' pt scale' : ''}</small>
      </li>`).join('');
  _uniActive = matches.length ? 0 : _uniItems.length - 1;
  paintUniActive();
  list.classList.remove('hidden');
  input.setAttribute('aria-expanded', 'true');
}

function closeUniList() {
  document.getElementById('uni-list').classList.add('hidden');
  document.getElementById('uni-search').setAttribute('aria-expanded', 'false');
}

function moveUniActive(d) {
  if (!_uniItems.length) return;
  _uniActive = (_uniActive + d + _uniItems.length) % _uniItems.length;
  paintUniActive();
}

function paintUniActive() {
  document.querySelectorAll('#uni-list .combo-opt').forEach(li => {
    const on = Number(li.dataset.i) === _uniActive;
    li.classList.toggle('active', on);
    if (on) li.scrollIntoView({ block: 'nearest' });
  });
}

/* ── Choose ── */
async function chooseUniversity(id) {
  closeUniList();
  document.getElementById('uni-search').blur();
  if (id === CUSTOM_ID) { openCustomEditor(); return; }
  try {
    const r = await API.setGradingScale({ universityId: id });
    applyScaleResponse(r);
    toast(`Grading scale set to ${r.scale.name}.`, 'success');
  } catch (err) {
    toast(err.message, 'error');
    renderScaleCard();
  }
}

function applyScaleResponse(r) {
  appState.user = r.user;
  appState.scale = r.scale;
  appState.grades = r.grades;
  appState.gradeSummary = r.summary;
  renderScaleCard();
  if (document.getElementById('view-grades').classList.contains('active')) renderGrades();
}

/* ── Custom scale editor ── */
function openCustomEditor() {
  const base = (appState.user && appState.user.universityId === CUSTOM_ID && appState.scale)
    ? appState.scale
    : { name: '', grades: appState.scale ? appState.scale.grades : [] };
  document.getElementById('custom-scale-name').value = base.name || '';
  document.getElementById('custom-scale-rows').innerHTML = '';
  [...base.grades].sort((a, b) => b.min - a.min).forEach(g => addCustomScaleRow(g));
  hideEl(document.getElementById('custom-scale-error'));
  document.getElementById('custom-scale-editor').classList.remove('hidden');
  document.getElementById('custom-scale-name').focus();
}

function closeCustomEditor() {
  const ed = document.getElementById('custom-scale-editor');
  if (ed) ed.classList.add('hidden');
}

function addCustomScaleRow(g) {
  const wrap = document.getElementById('custom-scale-rows');
  const row = document.createElement('div');
  row.className = 'custom-row';
  row.innerHTML = `
    <input type="text"   class="cs-letter" maxlength="4" placeholder="A" value="${g ? escHtml(g.letter) : ''}"/>
    <input type="number" class="cs-min"    min="0" max="100" step="any" placeholder="90" value="${g ? g.min : ''}"/>
    <input type="number" class="cs-points" min="0" max="20"  step="any" placeholder="4.0" value="${g ? g.points : ''}"/>
    <button class="btn btn-ghost btn-icon small" title="Remove" type="button">✕</button>`;
  row.querySelector('button').onclick = () => row.remove();
  wrap.appendChild(row);
}

async function saveCustomScale() {
  const errEl = document.getElementById('custom-scale-error');
  hideEl(errEl);
  const grades = [...document.querySelectorAll('#custom-scale-rows .custom-row')].map(r => ({
    letter: r.querySelector('.cs-letter').value.trim(),
    min: r.querySelector('.cs-min').value,
    points: r.querySelector('.cs-points').value,
  }));
  setLoading('btn-save-custom-scale', true);
  try {
    const r = await API.setGradingScale({
      universityId: CUSTOM_ID,
      custom: { name: document.getElementById('custom-scale-name').value.trim(), grades },
    });
    applyScaleResponse(r);
    document.getElementById('custom-scale-editor').classList.remove('hidden'); // stay open to tweak
    toast('Custom grading scale saved.', 'success');
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-save-custom-scale', false);
  }
}
