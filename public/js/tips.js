/* ==============================
   tips.js — Study Tips
   User Story: Receive tips for improving study efficiency based on past habits (bereketmulat)
   ============================== */

async function loadTips() {
  const container = document.getElementById('tips-container');
  const loading   = document.getElementById('tips-loading');
  if (!container) return;

  loading.classList.remove('hidden');
  container.innerHTML = '';

  try {
    const { tips, stats } = await API.getStudyTips();

    loading.classList.add('hidden');

    // Stats summary bar
    const statsHTML = stats.total > 0 ? `
      <div class="tips-stats-bar">
        <div class="tips-stat">
          <span class="tips-stat-val">${stats.total}</span>
          <span class="tips-stat-lbl">Sessions planned</span>
        </div>
        <div class="tips-stat">
          <span class="tips-stat-val">${stats.completed}</span>
          <span class="tips-stat-lbl">Completed</span>
        </div>
        <div class="tips-stat">
          <span class="tips-stat-val">${stats.rate !== null ? stats.rate + '%' : '—'}</span>
          <span class="tips-stat-lbl">Completion rate</span>
        </div>
      </div>` : `
      <div class="tips-onboard card" style="text-align:center;padding:32px 20px">
        <div style="font-size:48px;margin-bottom:12px">📅</div>
        <h3 style="margin-bottom:8px">No study data yet</h3>
        <p style="color:var(--text-muted);font-size:14px;margin-bottom:20px">
          Add some sessions in <strong>Study Schedule</strong> and complete them — then come back for personalised tips!
        </p>
        <button class="btn btn-primary" onclick="switchView('schedule',document.querySelector('[data-view=schedule]'))">Go to Schedule →</button>
      </div>`;

    const tipsHTML = tips.map((tip, i) => `
      <div class="tip-card card" style="animation-delay:${i * 60}ms">
        <div class="tip-icon">${tip.icon}</div>
        <div class="tip-body">
          <div class="tip-title">${escHtml(tip.title)}</div>
          <div class="tip-text">${escHtml(tip.body)}</div>
        </div>
      </div>`).join('');

    container.innerHTML = statsHTML + `<div class="tips-list">${tipsHTML}</div>`;
  } catch (err) {
    loading.classList.add('hidden');
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>${escHtml(err.message)}</p></div>`;
  }
}
