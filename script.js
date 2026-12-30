// === PARLOR SIGN & TEACUP PULL ===
const signCard = document.getElementById('signCard');
const statusText = document.getElementById('statusText');
const statusSubline = document.getElementById('statusSubline');
const promptTitle = document.getElementById('promptTitle');
const promptBody = document.getElementById('promptBody');
const statusPresetsEl = document.getElementById('statusPresets');
const flipToPromptBtn = document.getElementById('flipToPrompt');
const flipToStatusBtn = document.getElementById('flipToStatus');
const newPromptBtn = document.getElementById('newPromptBtn');
const pinPromptBtn = document.getElementById('pinPromptBtn');
const frameButtons = document.querySelectorAll('#frameToggles .parlor-chip');
const customStatusForm = document.getElementById('customStatusForm');
const customHeadlineInput = document.getElementById('customHeadlineInput');
const customSublineInput = document.getElementById('customSublineInput');

let parlorPrompts = [];
let currentPrompt = null;

function showPrompt(prompt) {
    if (!prompt) return;
    currentPrompt = prompt;
    promptTitle.textContent = prompt.title;
    promptBody.textContent = prompt.body;
    const pinnedId = localStorage.getItem('mandaland-pinned-prompt');
    pinPromptBtn.textContent = pinnedId === prompt.id ? 'Pinned ✓' : 'Pin for Today';
}

function applyStatus(status, activeBtn) {
    statusText.textContent = status.headline;
    statusSubline.textContent = status.subline;
    document.querySelectorAll('#statusPresets .parlor-chip').forEach((b) => b.classList.remove('is-active'));
    if (activeBtn) activeBtn.classList.add('is-active');
    localStorage.setItem('mandaland-status-id', status.id);
}

async function initParlorSign() {
    if (!signCard) return;

    // Load saved frame
    const savedFrame = localStorage.getItem('mandaland-sign-frame') || 'brass';
    signCard.dataset.frame = savedFrame;
    frameButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.frame === savedFrame);
        btn.addEventListener('click', () => {
            signCard.dataset.frame = btn.dataset.frame;
            localStorage.setItem('mandaland-sign-frame', btn.dataset.frame);
            frameButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
        });
    });

    // Flip buttons
    flipToPromptBtn.addEventListener('click', () => signCard.classList.add('is-flipped'));
    flipToStatusBtn.addEventListener('click', () => signCard.classList.remove('is-flipped'));

    // Custom status form
    if (customStatusForm) {
        customStatusForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const headline = customHeadlineInput.value.trim();
            if (!headline) return;

            const subline = customSublineInput.value.trim();
            const custom = { headline, subline };

            statusText.textContent = custom.headline;
            statusSubline.textContent = custom.subline;
            document.querySelectorAll('#statusPresets .parlor-chip').forEach((b) => b.classList.remove('is-active'));
            localStorage.setItem('mandaland-status-id', 'custom');
            localStorage.setItem('mandaland-custom-status', JSON.stringify(custom));
            signCard.classList.remove('is-flipped');
        });
    }

    // Pull another prompt
    newPromptBtn.addEventListener('click', () => {
        if (parlorPrompts.length === 0) return;
        let next = parlorPrompts[Math.floor(Math.random() * parlorPrompts.length)];
        if (parlorPrompts.length > 1 && currentPrompt && next.id === currentPrompt.id) {
            const idx = parlorPrompts.findIndex((p) => p.id === currentPrompt.id);
            next = parlorPrompts[(idx + 1) % parlorPrompts.length];
        }
        showPrompt(next);
    });

    // Pin prompt for today
    pinPromptBtn.addEventListener('click', () => {
        if (!currentPrompt) return;
        localStorage.setItem('mandaland-pinned-prompt', currentPrompt.id);
        pinPromptBtn.textContent = 'Pinned ✓';
    });

    // Fetch parlor.json
    try {
        const res = await fetch('./parlor.json', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        // Build status preset chips
        const savedStatusId = localStorage.getItem('mandaland-status-id');
        data.statuses.forEach((status, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'parlor-chip';
            btn.textContent = status.label;
            btn.addEventListener('click', () => applyStatus(status, btn));
            statusPresetsEl.appendChild(btn);

            if (status.id === savedStatusId || (!savedStatusId && i === 0)) {
                applyStatus(status, btn);
            }
        });

        // Restore saved custom status on reload
        if (savedStatusId === 'custom') {
            const savedCustom = JSON.parse(localStorage.getItem('mandaland-custom-status') || 'null');
            if (savedCustom && savedCustom.headline) {
                statusText.textContent = savedCustom.headline;
                statusSubline.textContent = savedCustom.subline || '';
                if (customHeadlineInput) customHeadlineInput.value = savedCustom.headline;
                if (customSublineInput) customSublineInput.value = savedCustom.subline || '';
            }
        }

        // Load prompts
        parlorPrompts = data.prompts || [];
        const pinnedId = localStorage.getItem('mandaland-pinned-prompt');
        const pinned = parlorPrompts.find((p) => p.id === pinnedId);
        showPrompt(pinned || parlorPrompts[0]);
    } catch (err) {
        console.error('Could not load parlor.json:', err);
    }
}

initParlorSign();