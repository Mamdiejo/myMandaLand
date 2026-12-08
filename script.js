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

