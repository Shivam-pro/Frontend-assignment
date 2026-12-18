// Shows the "All work" page. Jobs come from data/work-items.json
// and are grouped by how urgent they are.

const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// The groups on the page, in the order they are shown
const groups = [
  { key: "late", label: "Late", hint: "Past the due date" },
  { key: "blocked", label: "Blocked", hint: "Stuck, needs someone to unblock" },
  { key: "today", label: "Due today", hint: "" },
  { key: "week", label: "Next 7 days", hint: "" },
  { key: "later", label: "Later", hint: "" },
  { key: "done", label: "Done", hint: "" },
];

// The four boxes at the top
const summaryCards = [
  { key: "late", label: "Late" },
  { key: "blocked", label: "Blocked" },
  { key: "today", label: "Due today" },
  { key: "urgent", label: "Urgent" },
];

let jobs = [];        // jobs from the JSON file
let today = "";       // "today" from the JSON file
let peopleNames = {}; // initials -> full name (optional)
let openGroups = {};  // remembers which groups the user opened or closed

const filters = {
  mode: "normal", // normal, empty or x5
  search: "",
  client: "",
  owner: "",
  priority: "",
  status: "",
  card: "",       // which summary box is selected
  showDone: false,
};

function e(id) {
  return document.getElementById(id);
}

// Stops text from being read as HTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso) {
  const parts = iso.split("-");
  const month = MONTHS[Number(parts[1]) - 1];
  return month + " " + Number(parts[2]);
}

// How many days from "today" the due date is (negative means late)
function daysFromToday(due) {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(due) - new Date(today)) / msPerDay);
}

// Adds the extra info the page needs to a job
function addInfo(job) {
  const daysLeft = daysFromToday(job.due);
  const isDone = job.status === "done";

  const isLate = !isDone && daysLeft < 0;
  const isBlocked = job.status === "blocked";
  const isDueToday = !isDone && daysLeft === 0;
  const isUrgent = !isDone && job.priority === "urgent";

  // Which group the job belongs in. A late job stays in Late,
  // even if it is also blocked.
  let group = "later";
  if (isDone) group = "done";
  else if (isLate) group = "late";
  else if (isBlocked) group = "blocked";
  else if (isDueToday) group = "today";
  else if (daysLeft <= 7) group = "week";

  return {
    ...job,
    daysLeft: daysLeft,
    group: group,
    matches: { late: isLate, blocked: isBlocked, today: isDueToday, urgent: isUrgent },
  };
}

// The jobs to show, depending on the data state
function getJobs() {
  if (filters.mode === "empty") {
    return [];
  }
  const list = jobs.map(addInfo);
  if (filters.mode === "normal") {
    return list;
  }
  // "x5": copy every job 5 times with a new id
  const big = [];
  for (let copy = 1; copy <= 5; copy++) {
    for (const job of list) {
      const id = copy === 1 ? job.id : job.id + "-" + copy;
      big.push({ ...job, id: id });
    }
  }
  return big;
}

// Does this job pass the filters?
function passesFilters(job) {
  if (filters.client && job.client !== filters.client) return false;
  if (filters.owner && !job.owners.includes(filters.owner)) return false;
  if (filters.priority && job.priority !== filters.priority) return false;
  if (filters.status && job.status !== filters.status) return false;
  if (filters.card && !job.matches[filters.card]) return false;

  // Done jobs are hidden unless asked for
  const wantsDone = filters.showDone || filters.status === "done";
  if (job.status === "done" && !wantsDone) return false;

  if (filters.search) {
    const text = job.id + " " + job.title + " " + job.client + " " + job.brand + " " + job.type;
    if (!text.toLowerCase().includes(filters.search)) return false;
  }
  return true;
}

function makeRow(job) {
  // Text for the due column
  let when = formatDate(job.due);
  if (job.status === "done") when = "Done";
  else if (job.daysLeft < 0) when = -job.daysLeft + "d late";
  else if (job.daysLeft === 0) when = "Today";
  else if (job.daysLeft === 1) when = "Tomorrow";

  // Show the real date underneath when the text above is not a date
  let smallDate = "";
  if (job.status === "done" || job.daysLeft <= 1) {
    smallDate = formatDate(job.due);
  }

  let whenClass = "";
  if (job.matches.late) whenClass = "late";
  else if (job.matches.today) whenClass = "today";

  let priorityChip = "";
  if (job.priority === "urgent" || job.priority === "high") {
    priorityChip = '<span class="chip p-' + job.priority + '">' + job.priority + "</span>";
  }

  let owners = "";
  for (const initials of job.owners) {
    const name = peopleNames[initials];
    owners += '<abbr title="' + escapeHtml(name) + '">' + escapeHtml(initials) + "</abbr>";
  }

  const blockedClass = job.status === "blocked" ? "is-blocked" : "";

  return `
    <article class="row ${job.group} ${blockedClass}">
      <div class="what">
        <h3>${escapeHtml(job.title)}</h3>
        <p class="meta">${escapeHtml(job.client)} / ${escapeHtml(job.brand)} / ${escapeHtml(job.type)}
          <span class="id">${escapeHtml(job.id)}</span></p>
      </div>
      <div class="tags">
        <span class="chip s-${job.status}">${STATUS_LABELS[job.status]}</span>${priorityChip}
      </div>
      <div class="owners">${owners}</div>
      <div class="when ${whenClass}">${when}<small>${smallDate}</small></div>
    </article>`;
}

function renderSummary(allJobs) {
  let html = "";
  for (const card of summaryCards) {
    const count = allJobs.filter((job) => job.matches[card.key]).length;
    html += `
      <button type="button" class="card ${card.key} ${count === 0 ? "zero" : ""}"
        data-card="${card.key}" aria-pressed="${filters.card === card.key}">
        <b>${count}</b><span>${card.label}</span>
      </button>`;
  }
  e("strip").innerHTML = html;
}

function renderGroups(shownJobs) {
  let html = "";
  for (const group of groups) {
    const rows = shownJobs.filter((job) => job.group === group.key);
    if (rows.length === 0) continue;

    // Most overdue first, then the highest priority
    rows.sort((a, b) => a.daysLeft - b.daysLeft || priorityOrder[a.priority] - priorityOrder[b.priority]);

    // Open by default. Done is closed, and so are the long
    let openByDefault = true;
    if (group.key === "done") openByDefault = false;
    if (filters.mode === "x5" && (group.key === "week" || group.key === "later")) openByDefault = false;

    const isOpen = openGroups[group.key] !== undefined ? openGroups[group.key] : openByDefault;

    html += `
      <details class="group ${group.key}" data-group="${group.key}" ${isOpen ? "open" : ""}>
        <summary>
          <span class="g-name">${group.label}</span>
          <b>${rows.length}</b>
          <span class="g-hint">${group.hint}</span>
        </summary>
        ${rows.map(makeRow).join("")}
      </details>`;
  }
  e("list").innerHTML = html;
}

function render() {
  const allJobs = getJobs();
  const shownJobs = allJobs.filter(passesFilters);
  const clientCount = new Set(allJobs.map((job) => job.client)).size;

  // Subtitle
  if (allJobs.length === 0) {
    e("subtitle").textContent = "Nothing to show";
  } else {
    let text = allJobs.length + " items across " + clientCount + " clients";
    if (shownJobs.length !== allJobs.length) text += " · showing " + shownJobs.length;
    e("subtitle").textContent = text + " · as of " + formatDate(today);
  }

  renderSummary(allJobs);

  // Empty state: there is no data at all
  if (allJobs.length === 0) {
    e("list").innerHTML = `
      <div class="empty">
        <h2>No work yet</h2>
        <p>New jobs will appear here, grouped by what needs attention first.</p>
      </div>`;
    return;
  }

  // Empty state: the filters hide everything
  if (shownJobs.length === 0) {
    e("list").innerHTML = `
      <div class="empty">
        <h2>No jobs match these filters</h2>
        <p>Try removing a filter or searching for something else.</p>
        <button class="btn" data-clear type="button">Clear filters</button>
      </div>`;
    return;
  }

  renderGroups(shownJobs);
}

// Makes the filter inputs show the current filter values
function updateInputs() {
  e("q").value = filters.search;
  e("f-client").value = filters.client;
  e("f-owner").value = filters.owner;
  e("f-priority").value = filters.priority;
  e("f-status").value = filters.status;
  e("f-done").checked = filters.showDone;

  // Highlight the selected client in the sidebar
  for (const link of document.querySelectorAll(".sidebar [data-client]")) {
    link.classList.toggle("is-active", link.dataset.client === filters.client);
  }
}

function clearFilters() {
  filters.search = "";
  filters.client = "";
  filters.owner = "";
  filters.priority = "";
  filters.status = "";
  filters.card = "";
  filters.showDone = false;
  updateInputs();
  render();
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  e("theme").textContent = theme === "dark" ? "Light" : "Dark";
  localStorage.setItem("theme", theme);
}

// Optional: full names for the owner initials
async function loadPeople() {
  try {
    const res = await fetch("data/people-and-clients.json");
    const data = await res.json();
    const people = data.people;
    for (const person of people) {
      peopleNames[person.initials] = person.name;
    }
  } catch (e) {}
}

function fillDropdowns() {
  const clients = [...new Set(jobs.map((job) => job.client))];
  const owners = [...new Set(jobs.flatMap((job) => job.owners))].sort();

  let clientOptions = '<option value="">All clients</option>';
  let sidebarLinks = "";
  for (const client of clients) {
    clientOptions += '<option value="' + escapeHtml(client) + '">' + escapeHtml(client) + "</option>";
    sidebarLinks += '<a class="nav-link" href="#" data-client="' + escapeHtml(client) + '">' + escapeHtml(client) + "</a>";
  }

  let ownerOptions = '<option value="">Anyone</option>';
  for (const initials of owners) {
    const label = peopleNames[initials] ? initials + " · " + peopleNames[initials] : initials;
    ownerOptions += '<option value="' + escapeHtml(initials) + '">' + escapeHtml(label) + "</option>";
  }

  e("f-client").innerHTML = clientOptions;
  e("f-owner").innerHTML = ownerOptions;
  e("client-links").innerHTML = sidebarLinks;
}

function setUpEvents() {
  e("q").addEventListener("input", (e) => {
    filters.search = e.target.value.trim().toLowerCase();
    render();
  });

  e("f-client").addEventListener("change", (e) => {
    filters.client = e.target.value;
    updateInputs();
    render();
  });
  e("f-owner").addEventListener("change", (e) => {
    filters.owner = e.target.value;
    render();
  });
  e("f-priority").addEventListener("change", (e) => {
    filters.priority = e.target.value;
    render();
  });
  e("f-status").addEventListener("change", (e) => {
    filters.status = e.target.value;
    render();
  });
  e("f-done").addEventListener("change", (e) => {
    filters.showDone = e.target.checked;
    render();
  });

  e("mode").addEventListener("change", (e) => {
    filters.mode = e.target.value;
    openGroups = {};
    render();
  });

  e("clear").addEventListener("click", clearFilters);

  e("theme").addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    setTheme(isDark ? "light" : "dark");
  });

  // Click a summary box to filter, click it again to remove the filter
  e("strip").addEventListener("click", (e) => {
    const button = e.target.closest("[data-card]");
    if (!button) return;
    filters.card = filters.card === button.dataset.card ? "" : button.dataset.card;
    render();
  });

  // The "Clear filters" button inside the empty message
  e("list").addEventListener("click", (e) => {
    if (e.target.closest("[data-clear]")) clearFilters();
  });

  // Remember which groups the user opened or closed
  e("list").addEventListener("toggle", (e) => {
    openGroups[e.target.dataset.group] = e.target.open;
  }, true);
  
  document.querySelector(".brand").addEventListener("click", () => {
  document.querySelector(".sidebar nav").classList.toggle("open");
});

  // Sidebar: pick a client (the first link has an empty data-client = all work)
  document.querySelector(".sidebar").addEventListener("click", (e) => {
    const link = e.target.closest("[data-client]");
    if (!link) return;
    e.preventDefault();
    filters.client = link.dataset.client;
    updateInputs();
    render();
  });
}

async function main() {
  let savedTheme = null;
  savedTheme = localStorage.getItem("theme");
  setTheme(savedTheme);

  const res = await fetch("data/work-items.json");
  const data = await res.json();
  today = data.today;
  jobs = data.items;

  await loadPeople();
  fillDropdowns();
  setUpEvents();
  render();
}

main();
