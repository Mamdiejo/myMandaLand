const themeToggle = document.getElementById("theme-toggle");
const root = document.documentElement;

function applyTheme(theme) {
    if (theme === "mist") {
        root.setAttribute("data-theme", "mist");
        themeToggle.textContent = "☾ Dusk";
        themeToggle.setAttribute("aria-label", "Switch to Twilight Dusk theme");
    } else {
        root.removeAttribute("data-theme");
        themeToggle.textContent = "☀ Dawn";
        themeToggle.setAttribute("aria-label", "Switch to Morning Mist theme");
    }
}

// 1. Load saved theme on page open (defaults to Twilight Dusk)
const savedTheme = localStorage.getItem("mymandaland-theme");
applyTheme(savedTheme);

// 2. Flip themes when the button is clicked
themeToggle.addEventListener("click", () => {
    const isMist = root.getAttribute("data-theme") === "mist";
    const nextTheme = isMist ? "dusk" : "mist";
    applyTheme(nextTheme);
    localStorage.setItem("mymandaland-theme", nextTheme);
});


// === CURIOSITY / APOTHECARY SHELF ===
const bottleButtons = document.querySelectorAll('.bottle-btn');
const loreLetter = document.getElementById('lore-letter');
const loreTitle = document.getElementById('lore-title');
const loreText = document.getElementById('lore-text');

bottleButtons.forEach((button) => {
    button.addEventListener('click', () => {
        bottleButtons.forEach((btn) => btn.classList.remove('is-active'));
        button.classList.add('is-active');

        loreLetter.textContent = `Bottle ${button.dataset.letter}`;
        loreTitle.textContent = button.dataset.title;
        loreText.textContent = button.dataset.lore;
    });
});

// === REMEDIES TOOL ===
const statusEl = document.getElementById('remedy-builder-status');
  const cardsEl = document.getElementById('remedy-cards');
  let remediesData = [];

  function createRemedyCard(remedy, index) {
    const card = document.createElement('article');
    card.className = 'remedy-card';

    const heading = document.createElement('h3');
    heading.textContent = remedy.title || remedy.name || `Remedy ${index + 1}`;
    card.appendChild(heading);

    const summaryText = remedy.description || remedy.notes || remedy.summary || '';
    if (summaryText) {
      const desc = document.createElement('p');
      desc.textContent = summaryText;
      card.appendChild(desc);
    }

    if (Array.isArray(remedy.ingredients) && remedy.ingredients.length > 0) {
      const list = document.createElement('ul');
      remedy.ingredients.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = typeof item === 'string' ? item : (item.name || JSON.stringify(item));
        list.appendChild(li);
      });
      card.appendChild(list);
    }

    return card;
  }

  function renderRemedies(items) {
    cardsEl.replaceChildren();
    items.forEach((remedy, index) => {
      cardsEl.appendChild(createRemedyCard(remedy, index));
    });
  }

  async function loadRemedies() {
    try {
      const response = await fetch('./remedies.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} (${response.statusText})`);
      }

      const data = await response.json();
      remediesData = Array.isArray(data) ? data : (data.remedies ?? []);

      //statusEl.textContent = `Loaded ${remediesData.length} remedies from remedies.json.`;
      //renderRemedies(remediesData);
    } catch (err) {
      statusEl.textContent = `Could not load remedies.json: ${err.message}`;
      console.error(err);
    }
  }

  loadRemedies();
