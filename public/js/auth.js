/* ==============================
   auth.js — Authentication
   ============================== */

async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pw    = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const sucEl = document.getElementById('login-success');
  hideEl(errEl); hideEl(sucEl);

  if (!email || !pw) return showEl(errEl, 'Please fill in all fields.');

  setLoading('btn-login', true);
  try {
    const { token, user } = await API.login(email, pw);
    localStorage.setItem('sf_token', token);
    await initApp(user);
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-login', false);
  }
}

async function handleRegister() {
  const name    = document.getElementById('reg-name').value.trim();
  const email   = document.getElementById('reg-email').value.trim();
  const pw      = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errEl   = document.getElementById('reg-error');
  hideEl(errEl);

  if (!name || !email || !pw || !confirm) return showEl(errEl, 'Please fill in all fields.');
  if (!isValidEmail(email)) return showEl(errEl, 'Please enter a valid email address.');
  if (pw.length < 8) return showEl(errEl, 'Password must be at least 8 characters.');
  if (pw !== confirm) return showEl(errEl, 'Passwords do not match.');

  setLoading('btn-register', true);
  try {
    const { token, user } = await API.register(name, email, pw);
    localStorage.setItem('sf_token', token);
    toast('Welcome, ' + user.name.split(' ')[0] + '!', 'success');
    await initApp(user);
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-register', false);
  }
}

async function handleForgot() {
  const email = document.getElementById('forgot-email').value.trim();
  const errEl = document.getElementById('forgot-error');
  hideEl(errEl);

  if (!email) return showEl(errEl, 'Please enter your email address.');
  if (!isValidEmail(email)) return showEl(errEl, 'Please enter a valid email address.');

  setLoading('btn-forgot', true);
  try {
    const res = await API.forgotPassword(email);
    // Show the token right on screen — no email needed
    document.getElementById('token-display').textContent = res.devToken;
    document.getElementById('forgot-step1').classList.add('hidden');
    document.getElementById('forgot-step2').classList.remove('hidden');
    document.getElementById('forgot-step2').dataset.email = email;
    // Auto-focus the token input
    setTimeout(() => document.getElementById('reset-token').focus(), 100);
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-forgot', false);
  }
}

async function handleResetPassword() {
  const step2   = document.getElementById('forgot-step2');
  const email   = step2.dataset.email;
  const token   = document.getElementById('reset-token').value.trim();
  const newPw   = document.getElementById('new-password').value;
  const confirm = document.getElementById('new-password-confirm').value;
  const errEl   = document.getElementById('forgot-error');
  hideEl(errEl);

  if (!token || !newPw || !confirm) return showEl(errEl, 'Please fill in all fields.');
  if (newPw.length < 8)             return showEl(errEl, 'Password must be at least 8 characters.');
  if (newPw !== confirm)            return showEl(errEl, 'Passwords do not match.');

  setLoading('btn-reset', true);
  try {
    await API.resetPassword(email, token, newPw);
    // Go back to login with success message
    showScreen('screen-login');
    const s = document.getElementById('login-success');
    showEl(s, '✓ Password reset! Sign in with your new password.');
    // Reset the forgot screen for next use
    document.getElementById('forgot-step1').classList.remove('hidden');
    document.getElementById('forgot-step2').classList.add('hidden');
    document.getElementById('forgot-email').value  = '';
    document.getElementById('reset-token').value   = '';
    document.getElementById('new-password').value  = '';
    document.getElementById('new-password-confirm').value = '';
  } catch (err) {
    showEl(errEl, err.message);
  } finally {
    setLoading('btn-reset', false);
  }
}

function handleLogout() {
  if (typeof resetStudySession === 'function') resetStudySession();   // stops timer + music
  localStorage.removeItem('sf_token');
  document.body.classList.add('auth-page');
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-login').classList.add('active');
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  hideEl(document.getElementById('login-error'));
  hideEl(document.getElementById('login-success'));
  // Clear app state
  appState.courses = [];
  appState.assignments = [];
  appState.resources = [];
  appState.recurring = []; appState.occurrences = []; appState.flashcards = [];
  toast('Signed out.', 'success');
}

/* ── Helpers ── */
function isValidEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
function showEl(el, msg) { el.textContent = msg; el.classList.remove('hidden'); }
function hideEl(el) { if (el) el.classList.add('hidden'); }

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.dataset.originalText = btn.dataset.originalText || btn.textContent;
  btn.textContent = loading ? 'Please wait…' : btn.dataset.originalText;
}

/* ── Password strength ── */
document.addEventListener('DOMContentLoaded', () => {
  const pwInput     = document.getElementById('reg-password');
  const strengthBar = document.getElementById('pw-strength');
  if (!pwInput || !strengthBar) return;
  pwInput.addEventListener('input', () => {
    const v = pwInput.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^a-zA-Z0-9]/.test(v)) score++;
    const colors = ['#f26b6b','#f0b429','#4da8f5','#3ecf6e'];
    const widths  = ['25%','50%','75%','100%'];
    strengthBar.style.width    = v.length === 0 ? '0' : widths[score-1] || widths[0];
    strengthBar.style.background = colors[score-1] || colors[0];
  });
});
