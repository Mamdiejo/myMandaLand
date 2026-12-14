const STORAGE_KEY = 'mymandaland_schedule_tasks_v1';

// Grab HTML elements
const boardList = document.getElementById('board-list');
const searchInput = document.getElementById('search-input');
const dayFilter = document.getElementById('day-filter');
const categoryFilter = document.getElementById('category-filter');
const statusFilter = document.getElementById('status-filter');
const copyBtn = document.getElementById('copy-summary-btn');
const resetBtn = document.getElementById('reset-demo-btn');
const addTaskForm = document.getElementById('add-task-form');

let allTasks = [];
let visibleTasks = [];

// Save current tasks to browser localStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
}

// Load tasks (from localStorage if edited, otherwise fetch tasks.json)
async function loadTasks(forceDefault = false) {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && !forceDefault) {
            allTasks = JSON.parse(saved);
        } else {
            const response = await fetch('tasks.json');
            allTasks = await response.json();
            saveTasks();
        }
        applyFilters();
    } catch (error) {
        boardList.innerHTML = '<p>Could not load tasks.json. Check file path or Live Server.</p>';
        console.error(error);
    }
}

// Cycle task status when clicked
function cycleStatus(taskId) {
    const order = ['Pending', 'In Progress', 'Complete'];
    const task = allTasks.find((item) => item.id === taskId);
    if (!task) return;

    const nextIndex = (order.indexOf(task.status) + 1) % order.length;
    task.status = order[nextIndex];
    saveTasks();
    applyFilters();
}

// Delete a task
function deleteTask(taskId) {
    allTasks = allTasks.filter((item) => item.id !== taskId);
    saveTasks();
    applyFilters();
}

// Render cards
function renderTasks(tasksToShow) {
    boardList.innerHTML = '';

    if (tasksToShow.length === 0) {
        boardList.innerHTML = '<p>No matching tasks found.</p>';
        return;
    }

    tasksToShow.forEach((task) => {
        const card = document.createElement('article');
        card.className = 'project-card';
        if (task.status === 'Complete') {
            card.style.opacity = '0.75';
        }

        card.innerHTML = `
            <div class="project-card-body">
                <span class="project-tag">${task.day} &bull; ${task.category}</span>
                <h3>${task.title}</h3>
                <p>${task.notes}</p>
                <p><strong>Status:</strong> ${task.status} | <strong>Priority:</strong> ${task.priority}</p>
                <div class="project-links" style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.75rem;">
                    <button type="button" class="project-btn status-toggle-btn" data-id="${task.id}">
                        Advance Status
                    </button>
                    <button type="button" class="back-link delete-task-btn" data-id="${task.id}" style="margin: 0; cursor: pointer;">
                        Remove
                    </button>
                </div>
            </div>
        `;

        boardList.appendChild(card);
    });

    // Wire up card buttons
    document.querySelectorAll('.status-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => cycleStatus(btn.dataset.id));
    });

    document.querySelectorAll('.delete-task-btn').forEach((btn) => {
        btn.addEventListener('click', () => deleteTask(btn.dataset.id));
    });
}

// Filter tasks
function applyFilters() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedDay = dayFilter.value;
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    visibleTasks = allTasks.filter((task) => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            task.notes.toLowerCase().includes(searchText);
        const matchesDay = selectedDay === 'all' || task.day === selectedDay;
        const matchesCategory = selectedCategory === 'all' || task.category === selectedCategory;
        const matchesStatus = selectedStatus === 'all' || task.status === selectedStatus;

        return matchesSearch && matchesDay && matchesCategory && matchesStatus;
    });

    renderTasks(visibleTasks);
}

// Add new task on form submit
addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const newTask = {
        id: 'task-' + Date.now(),
        title: document.getElementById('new-title').value.trim(),
        day: document.getElementById('new-day').value,
        category: document.getElementById('new-category').value,
        priority: document.getElementById('new-priority').value,
        status: 'Pending',
        notes: document.getElementById('new-notes').value.trim()
    };

    allTasks.unshift(newTask); // Puts the newest task right at the top
    saveTasks();
    addTaskForm.reset();
    applyFilters();
});

// Filter & button listeners
searchInput.addEventListener('input', applyFilters);
dayFilter.addEventListener('change', applyFilters);
categoryFilter.addEventListener('change', applyFilters);
statusFilter.addEventListener('change', applyFilters);

copyBtn.addEventListener('click', () => {
    const summaryLines = visibleTasks.map(
        (task) => `• [${task.day}] ${task.title} (${task.category}) — ${task.status}`
    );
    navigator.clipboard.writeText(summaryLines.join('\n')).then(() => {
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => (copyBtn.textContent = originalText), 1500);
    });
});

resetBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    loadTasks(true);
});

loadTasks();
