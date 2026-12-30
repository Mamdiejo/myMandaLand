/* =========================================
   Onboarding Portal — Shared Logic (app.js)
   ========================================= */

const STORAGE_KEY = "onboarding-portal-progress";

function loadCompletedTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? new Set(JSON.parse(saved)) : new Set();
  } catch {
    return new Set();
  }
}

function saveCompletedTasks(completedSet) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completedSet]));
}

function renderFilterButtons(container, items, activeValue, onSelect) {
  container.innerHTML = "";
  items.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn${item === activeValue ? " is-active" : ""}`;
    btn.textContent = item;
    btn.addEventListener("click", () => onSelect(item));
    container.appendChild(btn);
  });
}

function bindResetButton(onReset) {
  const btn = document.getElementById("reset-progress-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    onReset();
  });
}

/* ---------- 1. Dashboard ---------- */

function initDashboard(data) {
  const completed = loadCompletedTasks();
  const tasks = data.tasks;
  const doneCount = tasks.filter((t) => completed.has(t.id)).length;
  const totalCount = tasks.length;
  const percent = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const percentEl = document.getElementById("progress-percent");
  const fillEl = document.getElementById("progress-fill");
  const wrapEl = document.getElementById("progress-bar-wrap");
  const summaryEl = document.getElementById("progress-summary");
  const nextContainer = document.getElementById("next-task-container");

  percentEl.textContent = `${percent}%`;
  fillEl.style.width = `${percent}%`;
  wrapEl.setAttribute("aria-valuenow", String(percent));
  summaryEl.textContent =
    doneCount === totalCount
      ? `All ${totalCount} Week 1 tasks complete!`
      : `${doneCount} of ${totalCount} tasks completed.`;

  const nextTask = tasks.find((t) => !completed.has(t.id));
  if (nextTask) {
    nextContainer.innerHTML = `
      <span class="tag">${nextTask.group}</span>
      <p><strong>${nextTask.title}</strong></p>
      <p class="muted">Due ${nextTask.due} · Est. ${nextTask.estimate}</p>
    `;
  } else {
    nextContainer.innerHTML = `
      <span class="tag">All Clear</span>
      <p><strong>You're all caught up on your Week 1 checklist!</strong></p>
      <p class="muted">Use Reset Demo Progress anytime to test from 0%.</p>
    `;
  }

  bindResetButton(() => initDashboard(data));
}

/* ---------- 2. Checklist ---------- */

function initChecklist(data) {
  const completed = loadCompletedTasks();
  const filtersEl = document.getElementById("checklist-filters");
  const containerEl = document.getElementById("checklist-container");
  const progressEl = document.getElementById("checklist-progress");
  const departments = ["All", ...new Set(data.tasks.map((t) => t.department).filter((d) => d !== "All"))];
  let activeDept = "All";

  function updateSummary() {
    if (!progressEl) return;
    const doneCount = data.tasks.filter((t) => completed.has(t.id)).length;
    const totalCount = data.tasks.length;
    const percent = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
    progressEl.textContent =
      doneCount === totalCount
        ? `All ${totalCount} tasks complete (${percent}%)!`
        : `${doneCount} of ${totalCount} tasks completed (${percent}%)`;
  }

  function render() {
    updateSummary();
    renderFilterButtons(filtersEl, departments, activeDept, (dept) => {
      activeDept = dept;
      render();
    });

    const visibleTasks =
      activeDept === "All"
        ? data.tasks
        : data.tasks.filter((t) => t.department === activeDept || t.department === "All");

    const groups = [...new Set(visibleTasks.map((t) => t.group))];
    containerEl.innerHTML = "";

    groups.forEach((groupName) => {
      const section = document.createElement("section");
      section.className = "card checklist-group";

      const heading = document.createElement("h2");
      heading.textContent = groupName;
      section.appendChild(heading);

      const list = document.createElement("ul");
      list.className = "task-list";

      visibleTasks
        .filter((t) => t.group === groupName)
        .forEach((task) => {
          const isDone = completed.has(task.id);
          const li = document.createElement("li");
          li.className = `task-item${isDone ? " is-done" : ""}`;

          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.id = task.id;
          checkbox.checked = isDone;
          checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
              completed.add(task.id);
            } else {
              completed.delete(task.id);
            }
            saveCompletedTasks(completed);
            li.classList.toggle("is-done", checkbox.checked);
            updateSummary();
          });

          const label = document.createElement("label");
          label.htmlFor = task.id;
          label.innerHTML = `
            <span class="task-title">${task.title}</span>
            <span class="task-meta">Due ${task.due} · ${task.estimate} · ${task.department}</span>
          `;

          li.append(checkbox, label);
          list.appendChild(li);
        });

      section.appendChild(list);
      containerEl.appendChild(section);
    });
  }

  bindResetButton(() => {
    completed.clear();
    render();
  });

  render();
}

/* ---------- 3. Resources ---------- */

function initResources(data) {
  const searchEl = document.getElementById("resource-search");
  const filtersEl = document.getElementById("resource-filters");
  const containerEl = document.getElementById("resources-container");
  const categories = ["All", ...new Set(data.resources.map((r) => r.category))];
  let activeCategory = "All";
  let query = "";

  function render() {
    renderFilterButtons(filtersEl, categories, activeCategory, (cat) => {
      activeCategory = cat;
      render();
    });

    const filtered = data.resources.filter((res) => {
      const matchesCat = activeCategory === "All" || res.category === activeCategory;
      const hay = `${res.title} ${res.description} ${res.category}`.toLowerCase();
      return matchesCat && hay.includes(query);
    });

    if (!filtered.length) {
      containerEl.innerHTML = `<p class="muted">No resources match your search.</p>`;
      return;
    }

    containerEl.innerHTML = filtered
      .map(
        (res) => `
        <article class="card resource-card">
          <span class="tag">${res.category}</span>
          <h3>${res.title}</h3>
          <p>${res.description}</p>
          <div class="card-footer-action">
            <a href="${res.url}" class="btn btn-secondary">Open Guide</a>
          </div>
        </article>
      `
      )
      .join("");
  }

  searchEl.addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    render();
  });

  render();
}

/* ---------- 4. Team Directory ---------- */

function initTeam(data) {
  const filtersEl = document.getElementById("team-filters");
  const containerEl = document.getElementById("team-container");
  const departments = ["All", ...new Set(data.team.map((m) => m.department))];
  let activeDept = "All";

  function render() {
    renderFilterButtons(filtersEl, departments, activeDept, (dept) => {
      activeDept = dept;
      render();
    });

    const filtered =
      activeDept === "All"
        ? data.team
        : data.team.filter((m) => m.department === activeDept);

    containerEl.innerHTML = "";
    filtered.forEach((member) => {
      const card = document.createElement("article");
      card.className = "card team-card";
      card.innerHTML = `
        <span class="tag">${member.department}</span>
        <h3>${member.name}</h3>
        <p><strong>${member.role}</strong><br><span class="muted">${member.timezone}</span></p>
        <p>${member.focus}</p>
        <div class="card-footer-action">
          <button type="button" class="btn btn-secondary copy-email-btn">Copy Email</button>
        </div>
      `;

      const copyBtn = card.querySelector(".copy-email-btn");
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(member.email);
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = "Copy Email";
          }, 1500);
        } catch {
          copyBtn.textContent = member.email;
        }
      });

      containerEl.appendChild(card);
    });
  }

  render();
}

/* ---------- Bootstrap ---------- */

async function initPortal() {
  const page = document.body.dataset.page;
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    if (page === "dashboard") initDashboard(data);
    if (page === "checklist") initChecklist(data);
    if (page === "resources") initResources(data);
    if (page === "team") initTeam(data);
  } catch (err) {
    console.error("Failed to load onboarding data:", err);
  }
}

initPortal();