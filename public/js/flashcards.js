/* ==============================
   flashcards.js — AI flashcards from notes (#159)
   ============================== */

let generatedCards = [];     // not yet saved
let reviewDeck = [], reviewIdx = 0, reviewShowAnswer = false;

async function renderFlashcardsView() {
  refreshCourseSelects();
  try { appState.flashcards = await API.getFlashcards(); } catch (err) { toast(err.message, 'error'); }
  renderSavedFlashcards();
}

function showFcError(msg) {
  const el = document.getElementById('fc-error');
  el.textContent = msg || '';
  el.classList.toggle('hidden', !msg);
}

async function generateFlashcards() {
  const notes = document.getElementById('fc-notes').value.trim();
  showFcError('');
  if (!notes) { showFcError('Please enter some course notes first.'); return; }
  if (notes.length < 20) { showFcError('Your notes are too short to make flashcards from. Add a bit more detail.'); return; }

  setLoading('btn-fc-generate', true);
  try {
    const { cards, source } = await API.aiFlashcards(notes, parseInt(document.getElementById('fc-count').value, 10));
    generatedCards = cards;
    if (!cards.length) { showFcError('No flashcards could be generated from those notes. Try adding more detail.'); return; }
    document.getElementById('fc-source-note').textContent = source === 'basic'
      ? 'ℹ️ No AI key is configured (ANTHROPIC_API_KEY), so these were made with a basic offline generator. Review and edit them before saving.'
      : 'You can edit or remove any card before saving.';
    renderGeneratedCards();
    document.getElementById('fc-preview').classList.remove('hidden');
  } catch (err) {
    showFcError(err.message);
  } finally {
    setLoading('btn-fc-generate', false);
  }
}

function renderGeneratedCards() {
  document.getElementById('fc-preview-count').textContent = generatedCards.length;
  document.getElementById('fc-preview-list').innerHTML = generatedCards.map((c, i) => `
    <div class="gen-item">
      <div class="gen-fields">
        <div class="gen-label">Question</div>
        <input type="text" value="${escHtml(c.question)}" oninput="generatedCards[${i}].question = this.value"/>
        <div class="gen-label">Answer</div>
        <textarea rows="2" oninput="generatedCards[${i}].answer = this.value">${escHtml(c.answer)}</textarea>
      </div>
      <button class="btn btn-ghost btn-icon small" title="Remove" onclick="removeGeneratedCard(${i})">🗑</button>
    </div>`).join('');
}

function removeGeneratedCard(i) {
  generatedCards.splice(i, 1);
  if (!generatedCards.length) discardGeneratedFlashcards(); else renderGeneratedCards();
}

function discardGeneratedFlashcards() {
  generatedCards = [];
  document.getElementById('fc-preview').classList.add('hidden');
}

async function saveGeneratedFlashcards() {
  const courseId = document.getElementById('fc-course').value;
  if (!courseId) { toast('Choose a course to save the flashcards under.', 'error'); return; }
  const cards = generatedCards.filter(c => c.question.trim() && c.answer.trim());
  if (!cards.length) { toast('Every flashcard needs a question and an answer.', 'error'); return; }

  setLoading('btn-fc-save', true);
  try {
    const saved = await API.saveFlashcards(courseId, cards);
    appState.flashcards.push(...saved);
    toast(`${saved.length} flashcard(s) saved!`, 'success');
    discardGeneratedFlashcards();
    document.getElementById('fc-notes').value = '';
    document.getElementById('fc-filter-course').value = courseId;
    renderSavedFlashcards();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setLoading('btn-fc-save', false);
  }
}

function filteredFlashcards() {
  const courseId = document.getElementById('fc-filter-course')?.value || '';
  return appState.flashcards.filter(f => !courseId || f.courseId === courseId);
}

function renderSavedFlashcards() {
  const list = filteredFlashcards();
  document.getElementById('fc-saved-count').textContent = list.length;
  const box = document.getElementById('fc-saved-list');
  if (!list.length) {
    box.innerHTML = '<div class="empty-state" style="padding:30px 10px"><div class="empty-icon">🃏</div><p>No saved flashcards yet.</p></div>';
    return;
  }
  box.innerHTML = list.map(f => `
    <div class="saved-card">
      <div class="body">
        <div class="q">${escHtml(f.question)}</div>
        <div class="a">${escHtml(f.answer)}</div>
        <div style="margin-top:8px">${courseChipHtml(f.courseId)}</div>
      </div>
      <button class="btn btn-ghost btn-icon small" title="Delete" onclick="confirmDeleteFlashcard('${f._id}')">🗑</button>
    </div>`).join('');
}

function confirmDeleteFlashcard(id) {
  const f = appState.flashcards.find(x => x._id === id);
  if (!f) return;
  document.getElementById('confirm-message').textContent = `Delete the flashcard "${f.question}"?`;
  document.getElementById('confirm-btn').onclick = async () => {
    try {
      await API.deleteFlashcard(id);
      appState.flashcards = appState.flashcards.filter(x => x._id !== id);
      toast('Flashcard deleted.', 'success');
      closeAllModals();
      renderSavedFlashcards();
    } catch (err) { toast(err.message, 'error'); }
  };
  openModal('modal-confirm');
}

/* ── Review mode ── */
function startFlashcardReview() {
  const list = filteredFlashcards();
  if (!list.length) { toast('Save some flashcards first.', 'error'); return; }
  reviewDeck = [...list]; reviewIdx = 0; reviewShowAnswer = false;
  renderReviewCard();
  openModal('modal-fc-review');
}
function renderReviewCard() {
  const card = reviewDeck[reviewIdx];
  document.getElementById('fc-review-progress').textContent = `${reviewIdx + 1} / ${reviewDeck.length}`;
  document.getElementById('fc-review-label').textContent = reviewShowAnswer ? 'Answer' : 'Question';
  document.getElementById('fc-review-text').textContent = reviewShowAnswer ? card.answer : card.question;
  document.getElementById('fc-review-card').classList.toggle('answer', reviewShowAnswer);
}
function flipReviewCard() { reviewShowAnswer = !reviewShowAnswer; renderReviewCard(); }
function stepReview(dir) {
  reviewIdx = (reviewIdx + dir + reviewDeck.length) % reviewDeck.length;
  reviewShowAnswer = false;
  renderReviewCard();
}
function shuffleReview() {
  for (let i = reviewDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [reviewDeck[i], reviewDeck[j]] = [reviewDeck[j], reviewDeck[i]];
  }
  reviewIdx = 0; reviewShowAnswer = false;
  renderReviewCard();
}
