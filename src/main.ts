import "./style.css";

type AlertItem = {
  id: string;
  message: string;
  dueAt: Date;
  createdAt: Date;
  repeatMinutes?: number;
  playSound: boolean;
};

type AlertHistory = AlertItem & {
  firedAt: Date;
};

const form = document.querySelector<HTMLFormElement>("#alert-form");
const upcomingList = document.querySelector<HTMLDivElement>("#upcoming-list");
const historyList = document.querySelector<HTMLDivElement>("#history-list");
const upcomingCount = document.querySelector<HTMLSpanElement>("#upcoming-count");
const historyCount = document.querySelector<HTMLSpanElement>("#history-count");
const toastZone = document.querySelector<HTMLDivElement>("#toast-zone");

if (!form || !upcomingList || !historyList || !upcomingCount || !historyCount || !toastZone) {
  throw new Error("Missing required UI elements.");
}

const upcomingAlerts: AlertItem[] = [];
const alertHistory: AlertHistory[] = [];
const timeouts = new Map<string, number>();

const formatDateTime = (value: Date) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);

const renderList = (
  container: HTMLDivElement,
  items: string[],
  emptyLabel: string,
) => {
  container.classList.toggle("empty", items.length === 0);
  container.innerHTML = items.length === 0 ? emptyLabel : items.join("");
};

const updateCounts = () => {
  upcomingCount.textContent = String(upcomingAlerts.length);
  historyCount.textContent = String(alertHistory.length);
};

const renderUpcoming = () => {
  const sorted = [...upcomingAlerts].sort(
    (a, b) => a.dueAt.getTime() - b.dueAt.getTime(),
  );
  const markup = sorted.map((alert) => {
    const repeatLabel = alert.repeatMinutes
      ? `Repeats every ${alert.repeatMinutes} min`
      : "One-time";
    return `
      <div class="list-item">
        <strong>${alert.message}</strong>
        <span class="list-item__meta">Due ${formatDateTime(alert.dueAt)}</span>
        <span class="list-item__meta">${repeatLabel}</span>
      </div>
    `;
  });
  renderList(upcomingList, markup, "No alerts yet.");
  updateCounts();
};

const renderHistory = () => {
  const sorted = [...alertHistory].sort(
    (a, b) => b.firedAt.getTime() - a.firedAt.getTime(),
  );
  const markup = sorted.map((alert) => {
    return `
      <div class="list-item">
        <strong>${alert.message}</strong>
        <span class="list-item__meta">Fired ${formatDateTime(alert.firedAt)}</span>
      </div>
    `;
  });
  renderList(historyList, markup, "No alerts fired yet.");
  updateCounts();
};

const playBeep = () => {
  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = 740;
  gain.gain.value = 0.12;
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.35);
  oscillator.onended = () => {
    audioContext.close();
  };
};

const showToast = (alert: AlertItem) => {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <div class="toast__header">
      <span class="toast__title">Alert Fired</span>
      <button class="toast__close" aria-label="Dismiss">✕</button>
    </div>
    <div>${alert.message}</div>
    <div class="list-item__meta">${formatDateTime(new Date())}</div>
  `;

  const closeButton = toast.querySelector<HTMLButtonElement>(".toast__close");
  closeButton?.addEventListener("click", () => {
    toast.remove();
  });

  toastZone.appendChild(toast);
};

const scheduleAlert = (alert: AlertItem) => {
  const delay = alert.dueAt.getTime() - Date.now();
  const timeoutId = window.setTimeout(() => {
    showToast(alert);
    if (alert.playSound) {
      playBeep();
    }

    alertHistory.unshift({ ...alert, firedAt: new Date() });
    renderHistory();

    if (alert.repeatMinutes) {
      alert.dueAt = new Date(Date.now() + alert.repeatMinutes * 60 * 1000);
      renderUpcoming();
      scheduleAlert(alert);
      return;
    }

    const index = upcomingAlerts.findIndex((item) => item.id === alert.id);
    if (index >= 0) {
      upcomingAlerts.splice(index, 1);
    }
    timeouts.delete(alert.id);
    renderUpcoming();
  }, Math.max(0, delay));

  timeouts.set(alert.id, timeoutId);
};

const createAlertFromForm = (formData: FormData): AlertItem | null => {
  const message = String(formData.get("message") || "").trim();
  const datetimeValue = String(formData.get("datetime") || "").trim();
  const minutesValue = String(formData.get("minutes") || "").trim();
  const repeatValue = String(formData.get("repeat") || "").trim();
  const playSound = formData.get("sound") !== null;

  if (!message) {
    window.alert("Please add a message for the alert.");
    return null;
  }

  let dueAt: Date | null = null;

  if (datetimeValue) {
    const parsed = new Date(datetimeValue);
    if (!Number.isNaN(parsed.getTime())) {
      dueAt = parsed;
    }
  } else if (minutesValue) {
    const minutes = Number(minutesValue);
    if (!Number.isNaN(minutes) && minutes > 0) {
      dueAt = new Date(Date.now() + minutes * 60 * 1000);
    }
  }

  if (!dueAt) {
    window.alert("Please choose an exact date/time or a countdown in minutes.");
    return null;
  }

  const repeatMinutes = repeatValue ? Number(repeatValue) : undefined;
  const validRepeat = repeatMinutes && repeatMinutes > 0 ? repeatMinutes : undefined;

  return {
    id: crypto.randomUUID(),
    message,
    dueAt,
    createdAt: new Date(),
    repeatMinutes: validRepeat,
    playSound,
  };
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const alert = createAlertFromForm(formData);
  if (!alert) {
    return;
  }

  upcomingAlerts.push(alert);
  scheduleAlert(alert);
  renderUpcoming();
  form.reset();

  const soundInput = document.querySelector<HTMLInputElement>("#alert-sound");
  if (soundInput) {
    soundInput.checked = true;
  }
});

renderUpcoming();
renderHistory();
