/* ==============================
   breakdown.js — AI assignment breakdown (#160)
   ============================== */

let generatedTasks = [];

function renderBreakdownView() {
  refreshCourseSelects();
  const due = document.getElementById('bd-due');
  if (due) due.min = localTodayStr();
}

function showBdError(msg) {
  const el = document.getElementById('bd-error');
  el.textContent = msg || '';
  el.classList.toggle('hidden', !msg);
}

async function generateBreakdown() {
  const instructions = document.getElementById('bd-instructions').value.trim();
  const dueDate = document.getElementById('bd-due').value;
  showBdError('');
  if (!instructions) { showBdError('Please enter the assignment instructions first.'); return; }
  if (instructions.length < 15) { showBdError('The instructions are too short. Add more detail about the assignment.'); return; }
  if (dueDate && dueDate < localTodayStr()) { showBdError('The final due date is in the past.'); return; }

  setLoading('btn-bd-generate', true);
  try {
    const { tasks, source } = await API.aiBreakdown(instructions, dueDate || null);
    generatedTasks = tasks;
    document.getElementById('bd-source-note').textContent = source === 'basic'
      ? 'ℹ️ No AI key is configured (ANTHROPIC_API_KEY), so these were made with a basic offline generator. Review and edit them before saving.'
      : 'Review and edit the tasks and suggested deadlines, then save them to your task list.';
    renderGeneratedTasks();
    document.getElementById('bd-preview').classList.remove('hidden');
  } catch (err) {
    showBdError(err.message);
  } finally {
    setLoading('btn-bd-generate', false);
  }
}

function renderGeneratedTasks() {
  document.getElementById('bd-preview-count').textContent = generatedTasks.length;
  document.getElementById('bd-preview-list').innerHTML = generatedTasks.map((t, i) => `
    <div class="gen-item">
      <div class="gen-fields">
        <div class="gen-label">Title</div>
        <input type="text" value="${escHtml(t.title)}" oninput="generatedTasks[${i}].title = this.value"/>
        <div class="gen-label">Description</div>
        <textarea rows="2" oninput="generatedTasks[${i}].description = this.value">${escHtml(t.description)}</textarea>
        <div class="gen-row">
          <span class="gen-label">Suggested deadline</span>
          <input type="date" value="${escHtml(t.due)}" onchange="generatedTasks[${i}].due = this.value"/>
        </div>
      </div>
      <button class="btn btn-ghost btn-icon small" title="Remove" onclick="removeGeneratedTask(${i})">🗑</button>
    </div>`).join('');
}

function removeGeneratedTask(i) {
  generatedTasks.splice(i, 1);
  if (!generatedTasks.length) discardBreakdown(); else renderGeneratedTasks();
}

function discardBreakdown() {
  generatedTasks = [];
  document.getElementById('bd-preview').classList.add('hidden');
}

async function saveBreakdown() {
  for (const t of generatedTasks) {
    if (!t.title.trim()) { toast('Every task needs a title.', 'error'); return; }
    if (!t.due) { toast(`"${t.title}" needs a deadline.`, 'error'); return; }
  }
  setLoading('btn-bd-save', true);
  try {
    const saved = await API.saveTasksBulk(document.getElementById('bd-course').value || null, generatedTasks);
    appState.assignments.push(...saved);
    toast(`${saved.length} task(s) added to your task list!`, 'success');
    discardBreakdown();
    document.getElementById('bd-instructions').value = '';
    switchView('assignments', null);
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-bd-save', false);
  }
}
