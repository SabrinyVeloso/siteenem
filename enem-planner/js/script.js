const STORAGE_KEY = "enemPlannerDataV1";
const ENEM_DATE = new Date("2026-11-08T00:00:00");
const POMODORO_SECONDS = 25 * 60;

const schedule = [
  {
    day: "Domingo",
    contents: ["Matemática", "Redação"],
  },
  {
    day: "Segunda",
    contents: ["Ciências Humanas"],
  },
  {
    day: "Quarta",
    contents: ["Ciências da Natureza"],
  },
  {
    day: "Quinta",
    contents: ["Linguagens", "Revisão"],
  },
];

const contentItems = schedule.flatMap((dayEntry) =>
  dayEntry.contents.map((subject) => ({
    id: `${dayEntry.day.toLowerCase()}-${subject.toLowerCase().replace(/\s+/g, "-")}`,
    day: dayEntry.day,
    subject,
  }))
);

const defaultState = {
  statuses: {},
  theme: "light",
  essayTheme: "",
  essayText: "",
  completionCount: 0,
  activityDates: [],
};

let state = loadState();
let pomodoroSeconds = POMODORO_SECONDS;
let pomodoroInterval = null;

const studyGrid = document.getElementById("studyGrid");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const weeklyGoal = document.getElementById("weeklyGoal");
const daysCounter = document.getElementById("daysCounter");

const metricCompletion = document.getElementById("metricCompletion");
const metricStreak = document.getElementById("metricStreak");
const metricBestSubject = document.getElementById("metricBestSubject");
const metricReviewSubject = document.getElementById("metricReviewSubject");

const autoReviewList = document.getElementById("autoReviewList");
const lostSubjectsList = document.getElementById("lostSubjectsList");

const essayThemeInput = document.getElementById("essayTheme");
const essayTextInput = document.getElementById("essayText");

const themeToggle = document.getElementById("themeToggle");
const themeText = document.getElementById("themeText");

const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

const pomodoroDisplay = document.getElementById("pomodoroDisplay");
const startPomodoroBtn = document.getElementById("startPomodoro");
const resetPomodoroBtn = document.getElementById("resetPomodoro");

initialize();

function initialize() {
  applyTheme(state.theme);
  populateEssayFields();
  renderSchedule();
  updateCountdown();
  updateDashboard();
  updateBadges();
  updateStudyInsights();
  bindEvents();
  setInterval(updateCountdown, 1000 * 60 * 30);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...defaultState };
    }

    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      statuses: parsed.statuses || {},
      activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [],
    };
  } catch (error) {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderSchedule() {
  studyGrid.innerHTML = "";

  contentItems.forEach((item) => {
    const currentStatus = state.statuses[item.id] || "pending";

    const card = document.createElement("article");
    card.className = `study-card ${currentStatus}`;
    card.dataset.id = item.id;

    card.innerHTML = `
      <h3>${item.subject}</h3>
      <p>${item.day}</p>
      <div class="status-row">
        <button class="status-btn ${currentStatus === "studied" ? "active" : ""}" data-status="studied" type="button">✅ Estudado</button>
        <button class="status-btn ${currentStatus === "missed" ? "active" : ""}" data-status="missed" type="button">⚠️ Perdido</button>
        <button class="status-btn ${currentStatus === "pending" ? "active" : ""}" data-status="pending" type="button">⭕ Não estudado</button>
      </div>
    `;

    const statusButtons = card.querySelectorAll(".status-btn");
    statusButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const newStatus = button.dataset.status;
        setStatus(item.id, newStatus);
      });
    });

    studyGrid.appendChild(card);
  });
}

function setStatus(itemId, newStatus) {
  const previousStatus = state.statuses[itemId] || "pending";

  if (previousStatus === newStatus) {
    return;
  }

  state.statuses[itemId] = newStatus;

  if (newStatus === "studied" && previousStatus !== "studied") {
    state.completionCount += 1;
    registerStudyActivity();
  }

  saveState();
  renderSchedule();
  updateDashboard();
  updateBadges();
  updateStudyInsights();
}

function registerStudyActivity() {
  const today = toDateString(new Date());
  if (!state.activityDates.includes(today)) {
    state.activityDates.push(today);
  }
}

function updateDashboard() {
  const total = contentItems.length;
  const studied = contentItems.filter((item) => (state.statuses[item.id] || "pending") === "studied").length;
  const completion = Math.round((studied / total) * 100);

  progressPercent.textContent = `${completion}%`;
  progressFill.style.width = `${completion}%`;
  weeklyGoal.textContent = `${studied}/${total} conteúdos concluídos`;

  metricCompletion.textContent = `${completion}%`;
  metricStreak.textContent = `${calculateStreak()} dias`;
  metricBestSubject.textContent = getBestSubject();
  metricReviewSubject.textContent = getReviewSubject();
}

function calculateStreak() {
  const datesSet = new Set(state.activityDates);
  if (datesSet.size === 0) {
    return 0;
  }

  const today = new Date();
  let cursor = new Date(today);
  let streak = 0;

  if (!datesSet.has(toDateString(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (datesSet.has(toDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function getBestSubject() {
  const map = {};

  contentItems.forEach((item) => {
    if ((state.statuses[item.id] || "pending") === "studied") {
      map[item.subject] = (map[item.subject] || 0) + 1;
    }
  });

  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
  return sorted.length ? sorted[0][0] : "-";
}

function getReviewSubject() {
  const map = {};

  contentItems.forEach((item) => {
    if ((state.statuses[item.id] || "pending") === "missed") {
      map[item.subject] = (map[item.subject] || 0) + 1;
    }
  });

  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
  return sorted.length ? sorted[0][0] : "-";
}

function updateStudyInsights() {
  const missed = contentItems.filter((item) => (state.statuses[item.id] || "pending") === "missed");
  const pending = contentItems.filter((item) => (state.statuses[item.id] || "pending") === "pending");

  autoReviewList.innerHTML = "";
  lostSubjectsList.innerHTML = "";

  const reviewTargets = [...missed, ...pending].slice(0, 6);
  if (!reviewTargets.length) {
    autoReviewList.innerHTML = "<li>Sem pendências por enquanto. Excelente ritmo!</li>";
  } else {
    reviewTargets.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.subject} (${item.day})`;
      autoReviewList.appendChild(li);
    });
  }

  const missedMap = {};
  missed.forEach((item) => {
    missedMap[item.subject] = (missedMap[item.subject] || 0) + 1;
  });

  const missedSorted = Object.entries(missedMap).sort((a, b) => b[1] - a[1]);
  if (!missedSorted.length) {
    lostSubjectsList.innerHTML = "<li>Nenhuma matéria perdida nesta semana.</li>";
  } else {
    missedSorted.forEach(([subject, quantity]) => {
      const li = document.createElement("li");
      li.textContent = `${subject} (${quantity}x)`;
      lostSubjectsList.appendChild(li);
    });
  }
}

function updateBadges() {
  const streak = calculateStreak();
  const essayDone = state.essayText.trim().length >= 80;

  toggleBadge("badge-streak", streak >= 7);
  toggleBadge("badge-completion", state.completionCount >= 10);
  toggleBadge("badge-essay", essayDone);
}

function toggleBadge(id, unlocked) {
  const badge = document.getElementById(id);
  if (!badge) {
    return;
  }

  badge.classList.toggle("unlocked", unlocked);
  badge.classList.toggle("locked", !unlocked);
}

function updateCountdown() {
  const now = new Date();
  const diff = ENEM_DATE.getTime() - now.getTime();

  if (diff <= 0) {
    daysCounter.textContent = "Hoje e dia de ENEM!";
    return;
  }

  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  daysCounter.textContent = `Faltam ${days} dias para o ENEM`;
}

function bindEvents() {
  essayThemeInput.addEventListener("input", () => {
    state.essayTheme = essayThemeInput.value;
    saveState();
  });

  essayTextInput.addEventListener("input", () => {
    state.essayText = essayTextInput.value;
    saveState();
    updateBadges();
  });

  themeToggle.addEventListener("click", () => {
    const nextTheme = state.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    state.theme = nextTheme;
    saveState();
  });

  menuToggle.addEventListener("click", () => {
    mobileMenu.classList.toggle("open");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
    });
  });

  startPomodoroBtn.addEventListener("click", startPomodoro);
  resetPomodoroBtn.addEventListener("click", resetPomodoro);
}

function populateEssayFields() {
  essayThemeInput.value = state.essayTheme;
  essayTextInput.value = state.essayText;
}

function applyTheme(theme) {
  const dark = theme === "dark";
  document.body.classList.toggle("dark", dark);
  themeText.textContent = dark ? "Modo claro" : "Modo escuro";
}

function startPomodoro() {
  if (pomodoroInterval) {
    return;
  }

  startPomodoroBtn.disabled = true;
  pomodoroInterval = setInterval(() => {
    pomodoroSeconds -= 1;
    renderPomodoro();

    if (pomodoroSeconds <= 0) {
      clearInterval(pomodoroInterval);
      pomodoroInterval = null;
      startPomodoroBtn.disabled = false;
      alert("Pomodoro finalizado! Hora de uma pausa curta.");
    }
  }, 1000);
}

function resetPomodoro() {
  if (pomodoroInterval) {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
  }

  pomodoroSeconds = POMODORO_SECONDS;
  startPomodoroBtn.disabled = false;
  renderPomodoro();
}

function renderPomodoro() {
  const minutes = String(Math.floor(pomodoroSeconds / 60)).padStart(2, "0");
  const seconds = String(pomodoroSeconds % 60).padStart(2, "0");
  pomodoroDisplay.textContent = `${minutes}:${seconds}`;
}

function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

renderPomodoro();
