const QUIZ_STEPS = [
  {
    id: 'mood',
    prompt: '1. State of mind needed most?',
    options: [
      { value: 'calm', label: 'Quiet & Grounded' },
      { value: 'focus', label: 'Clear & Curious' },
      { value: 'rest', label: 'Soft & Unwound' }
    ]
  },
  {
    id: 'time',
    prompt: '2. When does this blend work best?',
    options: [
      { value: 'morning', label: 'Morning Light' },
      { value: 'afternoon', label: 'Midday Drift' },
      { value: 'evening', label: 'Twilight & Night' }
    ]
  },
  {
    id: 'scent',
    prompt: '3. Which scent profile pulls you in?',
    options: [
      { value: 'herbal', label: 'Crisp Herbal' },
      { value: 'earthy', label: 'Moss & Woods' },
      { value: 'citrus', label: 'Bright Citrus' },
      { value: 'floral', label: 'Twilight Floral' }
    ]
  }
];

const MOOD_ACCENTS = {
  calm: '#b8a4d4',
  focus: '#e5b567',
  rest: '#8fa8c8'
};

const builderEl = document.getElementById('remedy-builder');
const remedyStatusEl = document.getElementById('remedy-builder-status');
const remedyCardsEl = document.getElementById('remedy-cards');

const state = {
  remedies: [],
  answers: { mood: null, time: null, scent: null },
  cart: []
};

let quizEl = null;
let bagEl = null;

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function scoreRemedy(remedy) {
  let score = 0;
  if (state.answers.mood && remedy.mood === state.answers.mood) score += 3;
  if (state.answers.time && remedy.time === state.answers.time) score += 2;
  if (state.answers.scent && remedy.scent === state.answers.scent) score += 2;
  return score;
}

function getRankedRemedies() {
  return [...state.remedies].sort((a, b) => scoreRemedy(b) - scoreRemedy(a));
}

function addToCart(remedyId) {
  const remedy = state.remedies.find((r) => r.id === remedyId);
  if (!remedy) return;

  const found = state.cart.find((item) => item.remedy.id === remedyId);
  if (found) found.qty += 1;
  else state.cart.push({ remedy, qty: 1 });

  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  setStatus(`Added ${remedy.name} (${count} in bag).`);
  renderBag();
}

function updateQty(remedyId, delta) {
  const idx = state.cart.findIndex((item) => item.remedy.id === remedyId);
  if (idx === -1) return;

  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  renderBag();
}

function renderQuiz() {
  if (!builderEl || !cardsEl) return;
  if (!quizEl) {
    quizEl = document.createElement('div');
    quizEl.className = 'remedy-quiz';
    builderEl.insertBefore(quizEl, cardsEl);
  }
  quizEl.innerHTML = '';

  QUIZ_STEPS.forEach((step) => {
    const fs = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = step.prompt;
    fs.appendChild(legend);

    step.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      const selected = state.answers[step.id] === opt.value;
      if (selected) btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', String(selected));
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        state.answers[step.id] = selected ? null : opt.value;
        setStatus(`Updated ${step.id} selection.`);
        renderAll();
      });
      fs.appendChild(btn);
    });

    quizEl.appendChild(fs);
  });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'quiz-reset';
  resetBtn.textContent = 'Reset Quiz';
  resetBtn.addEventListener('click', () => {
    state.answers = { mood: null, time: null, scent: null };
    setStatus('Quiz reset.');
    renderAll();
  });
  quizEl.appendChild(resetBtn);
}

function renderCards() {
  if (!cardsEl) return;
  cardsEl.innerHTML = '';

  const hasAnswers = Object.values(state.answers).some(Boolean);
  const ranked = getRankedRemedies();

  ranked.forEach((remedy, i) => {
    const isTop = hasAnswers && i === 0 && scoreRemedy(remedy) > 0;
    const card = document.createElement('article');
    card.className = isTop ? 'remedy-card remedy-card--top' : 'remedy-card';
    card.style.setProperty('--accent', MOOD_ACCENTS[remedy.mood] || '#b8a4d4');

    const img = document.createElement('img');
    img.src = remedy.bottle;
    img.alt = `${remedy.name} bottle`;
    img.className = 'remedy-bottle';

    const h3 = document.createElement('h3');
    h3.textContent = isTop ? `${remedy.name} (Top Match)` : remedy.name;

    const meta = document.createElement('p');
    meta.className = 'remedy-meta';
    meta.textContent = `${remedy.mood} · ${remedy.time} · ${remedy.scent} · $${remedy.price}`;

    const desc = document.createElement('p');
    desc.textContent = remedy.description;

    const list = document.createElement('ul');
    const liNotes = document.createElement('li');
    liNotes.textContent = remedy.notes;
    list.appendChild(liNotes);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'remedy-add-btn';
    btn.textContent = `Add to Bag — $${remedy.price}`;
    btn.addEventListener('click', () => addToCart(remedy.id));

    card.append(img, h3, meta, desc, list, btn);
    cardsEl.appendChild(card);
  });
}

function renderBag() {
  if (!builderEl) return;
  if (!bagEl) {
    bagEl = document.createElement('aside');
    bagEl.className = 'apothecary-bag';
    bagEl.setAttribute('aria-label', 'Apothecary Bag');
    builderEl.appendChild(bagEl);
  }
  bagEl.innerHTML = '';

  const h3 = document.createElement('h3');
  h3.textContent = 'Apothecary Bag';
  bagEl.appendChild(h3);

  if (state.cart.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'Your bag is empty.';
    bagEl.appendChild(p);
    return;
  }

  const ul = document.createElement('ul');
  let subtotal = 0;

  state.cart.forEach(({ remedy, qty }) => {
    subtotal += remedy.price * qty;
    const li = document.createElement('li');
    li.textContent = `${remedy.name} × ${qty} ($${remedy.price * qty}) `;

    const dec = document.createElement('button');
    dec.type = 'button';
    dec.textContent = '−';
    dec.addEventListener('click', () => updateQty(remedy.id, -1));

    const inc = document.createElement('button');
    inc.type = 'button';
    inc.textContent = '+';
    inc.addEventListener('click', () => updateQty(remedy.id, 1));

    li.append(dec, inc);
    ul.appendChild(li);
  });

  const total = document.createElement('p');
  total.textContent = `Subtotal: $${subtotal}`;

  const checkout = document.createElement('button');
  checkout.type = 'button';
  checkout.className = 'bag-checkout-btn';
  checkout.textContent = 'Complete Demo Order';
  checkout.addEventListener('click', () => {
    const items = state.cart.map((x) => `${x.qty}× ${x.remedy.name}`).join(', ');
    setStatus(`Demo order complete: ${items} ($${subtotal}).`);
    state.cart = [];
    renderBag();
  });

  bagEl.append(ul, total, checkout);
}

function renderAll() {
  renderQuiz();
  renderCards();
  renderBag();
}

async function init() {
  setStatus('Loading remedies…');
  try {
    const res = await fetch('remedies.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.remedies = await res.json();
    setStatus(`Loaded ${state.remedies.length} remedies.`);
    renderAll();
  } catch (err) {
    setStatus(`Failed to load remedies.json (${err.message}).`);
  }
}

init();