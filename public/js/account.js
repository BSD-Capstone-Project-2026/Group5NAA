/* ==============================
   account.js — My Account view
   ============================== */

function renderAccount() {
  const user = appState.user;
  if (!user) return;

  // Header avatar/name/email
  document.getElementById('profile-avatar').textContent     = user.name.charAt(0).toUpperCase();
  document.getElementById('profile-name').textContent       = user.name;
  document.getElementById('profile-email').textContent      = user.email;
  document.getElementById('profile-name-input').value       = user.name;
  document.getElementById('profile-email-input').value      = user.email;

  // Stats
  const courses     = appState.courses.length;
  const total       = appState.assignments.length;
  const done        = appState.assignments.filter(a => a.done).length;
  const pct         = total > 0 ? Math.round((done / total) * 100) : 0;
  document.getElementById('account-stats').innerHTML = `
    <div class="account-stat">
      <div class="account-stat-value">${courses}</div>
      <div class="account-stat-label">Courses</div>
    </div>
    <div class="account-stat-divider"></div>
    <div class="account-stat">
      <div class="account-stat-value">${total}</div>
      <div class="account-stat-label">Assignments</div>
    </div>
    <div class="account-stat-divider"></div>
    <div class="account-stat">
      <div class="account-stat-value">${pct}%</div>
      <div class="account-stat-label">Completed</div>
    </div>
  `;

  renderScaleCard();

  // Clear password fields
  ['current-pw','new-pw','confirm-new-pw'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  hideEl(document.getElementById('pw-change-error'));
  hideEl(document.getElementById('pw-change-success'));
  hideEl(document.getElementById('edit-profile-error'));
  hideEl(document.getElementById('edit-profile-success'));
}

async function saveProfile() {
  const name  = document.getElementById('profile-name-input').value.trim();
  const email = document.getElementById('profile-email-input').value.trim();
  const errEl = document.getElementById('edit-profile-error');
  const sucEl = document.getElementById('edit-profile-success');
  hideEl(errEl); hideEl(sucEl);

  if (!name)  return showEl(errEl, 'Name cannot be empty.');
  if (!email) return showEl(errEl, 'Email cannot be empty.');
  if (!isValidEmail(email)) return showEl(errEl, 'Please enter a valid email.');

  setLoading('btn-save-profile', true);
  try {
    const updated = await API.put('/auth/profile', { name, email });
    appState.user = updated.user;
    // Update sidebar
    document.getElementById('user-name-display').textContent  = updated.user.name;
    document.getElementById('user-email-display').textContent = updated.user.email;
    document.getElementById('user-avatar').textContent        = updated.user.name.charAt(0).toUpperCase();
    renderAccount();
    showEl(sucEl, '✓ Profile updated successfully.');
    toast('Profile saved.', 'success');
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-save-profile', false);
  }
}

async function changePassword() {
  const current = document.getElementById('current-pw').value;
  const newPw   = document.getElementById('new-pw').value;
  const confirm = document.getElementById('confirm-new-pw').value;
  const errEl   = document.getElementById('pw-change-error');
  const sucEl   = document.getElementById('pw-change-success');
  hideEl(errEl); hideEl(sucEl);

  if (!current || !newPw || !confirm) return showEl(errEl, 'Please fill in all fields.');
  if (newPw.length < 8)               return showEl(errEl, 'New password must be at least 8 characters.');
  if (newPw !== confirm)              return showEl(errEl, 'New passwords do not match.');

  setLoading('btn-change-pw', true);
  try {
    await API.put('/auth/change-password', { currentPassword: current, newPassword: newPw });
    showEl(sucEl, '✓ Password changed successfully.');
    document.getElementById('current-pw').value      = '';
    document.getElementById('new-pw').value          = '';
    document.getElementById('confirm-new-pw').value  = '';
    toast('Password updated.', 'success');
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-change-pw', false);
  }
}
