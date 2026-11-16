/* ==============================
   resources.js — Course resource links
   User Story #143: paste links to textbooks / videos under a course
   ============================== */

function renderResources() {
  const listEl  = document.getElementById('resource-list');
  const emptyEl = document.getElementById('resource-empty');
  const countEl = document.getElementById('resources-count');
  if (!listEl) return;
  hideEl(document.getElementById('resource-error'));

  const items = appState.resources.filter(r => r.courseId === currentCourseId);
  countEl.textContent = items.length;
  countEl.classList.toggle('zero', items.length === 0);
  emptyEl.classList.toggle('hidden', items.length > 0);

  listEl.innerHTML = items.map(r => {
    let host = '';
    try { host = new URL(r.url).hostname.replace(/^www\./, ''); } catch {}
    return `
      <div class="resource-item" data-id="${r._id}">
        ${/^https?:/i.test(r.favicon || '')
          ? `<img class="resource-icon" src="${escHtml(r.favicon)}" alt="" loading="lazy" referrerpolicy="no-referrer"/>`
          : '<span class="resource-icon-fb">🔗</span>'}
        <a class="resource-link" href="${escHtml(r.url)}" target="_blank" rel="noopener noreferrer" title="${escHtml(r.url)}">
          <span class="resource-title">${escHtml(r.title || host)}</span>
          <span class="resource-host">${escHtml(host)}</span>
        </a>
        <button class="btn btn-ghost btn-icon small" title="Remove link" onclick="deleteResource('${r._id}')">🗑</button>
      </div>`;
  }).join('');

  // broken favicon → fall back to an icon
  listEl.querySelectorAll('img.resource-icon').forEach(img => {
    img.addEventListener('error', () => {
      const fb = document.createElement('span');
      fb.className = 'resource-icon-fb'; fb.textContent = '🔗';
      img.replaceWith(fb);
    }, { once: true });
  });
}

async function addResource() {
  const input = document.getElementById('resource-url');
  const errEl = document.getElementById('resource-error');
  hideEl(errEl);
  const url = input.value.trim();
  if (!url) { showEl(errEl, 'Paste a link first.'); return; }
  if (!currentCourseId) return;

  setLoading('btn-add-resource', true);
  try {
    const created = await API.createResource({ courseId: currentCourseId, url });
    appState.resources.push(created);
    input.value = '';
    renderResources();
    toast('Link saved.', 'success');
  } catch (err) {
    showEl(errEl, err.message);     // invalid URLs are rejected with the server's message
  } finally {
    setLoading('btn-add-resource', false);
  }
}

async function deleteResource(id) {
  try {
    await API.deleteResource(id);
    appState.resources = appState.resources.filter(r => r._id !== id);
    renderResources();
    toast('Link removed.', 'success');
  } catch (err) {
    toast(err.message, 'error');
  }
}
