import "./style.css";

type AlertItem = {
  id: string;
  message: string;
  dueAt: Date;
  createdAt: Date;
  repeatMinutes?: number;
  playSound: boolean;
  volume: number;
  soundType: "A" | "B" | "C";
};

type AlertHistory = AlertItem & {
  historyId: string;
  firedAt: Date;
  missed?: boolean;
  acknowledged?: boolean;
};

type StoredAlert = Omit<AlertItem, "dueAt" | "createdAt"> & {
  dueAt: number;
  createdAt: number;
};

type StoredHistory = Omit<AlertHistory, "dueAt" | "createdAt" | "firedAt"> & {
  dueAt: number;
  createdAt: number;
  firedAt: number;
};

type StoredState = {
  upcoming: StoredAlert[];
  history: StoredHistory[];
};

const STORAGE_KEY = "rock808_game_alerts";
const NOTIFICATION_TOGGLE_KEY = "rock808_notifications_enabled";

const form = document.querySelector<HTMLFormElement>("#alert-form");
const upcomingList = document.querySelector<HTMLDivElement>("#upcoming-list");
const historyList = document.querySelector<HTMLDivElement>("#history-list");
const upcomingCount = document.querySelector<HTMLSpanElement>("#upcoming-count");
const historyCount = document.querySelector<HTMLSpanElement>("#history-count");
const toastZone = document.querySelector<HTMLDivElement>("#toast-zone");
const notificationButton =
  document.querySelector<HTMLButtonElement>("#notification-button");
const notificationStatus =
  document.querySelector<HTMLSpanElement>("#notification-status");
const appTitle = document.querySelector<HTMLHeadingElement>("#app-title");
const appVersion = document.querySelector<HTMLSpanElement>("#app-version");
const appVersionLarge =
  document.querySelector<HTMLParagraphElement>("#app-version-large");
const nowButton = document.querySelector<HTMLButtonElement>("#set-now");
const exactModeRadio = document.querySelector<HTMLInputElement>("#mode-exact");
const countdownModeRadio = document.querySelector<HTMLInputElement>("#mode-countdown");
const datetimeInput = document.querySelector<HTMLInputElement>("#alert-datetime");
const minutesInput = document.querySelector<HTMLInputElement>("#alert-minutes");
const clearPopupsButton = document.querySelector<HTMLButtonElement>("#clear-popups");
const clearHistoryButton = document.querySelector<HTMLButtonElement>("#history-clear");
const volumeInput = document.querySelector<HTMLInputElement>("#alert-volume");
const volumeLabel = document.querySelector<HTMLSpanElement>("#volume-label");
const soundTypeInput = document.querySelector<HTMLInputElement>("#alert-sound-type");
const soundButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>(".sound-btn"),
);

if (
  !form ||
  !upcomingList ||
  !historyList ||
  !upcomingCount ||
  !historyCount ||
  !toastZone
) {
  throw new Error("Missing required UI elements.");
}

const upcomingAlerts: AlertItem[] = [];
const alertHistory: AlertHistory[] = [];
const timeouts = new Map<string, number>();
let editingAlertId: string | null = null;
let notificationsEnabled = false;

declare const __APP_VERSION__: string;

const persistState = () => {
  const payload: StoredState = {
    upcoming: upcomingAlerts.map((alert) => ({
      ...alert,
      dueAt: alert.dueAt.getTime(),
      createdAt: alert.createdAt.getTime(),
    })),
    history: alertHistory.map((alert) => ({
      ...alert,
      dueAt: alert.dueAt.getTime(),
      createdAt: alert.createdAt.getTime(),
      firedAt: alert.firedAt.getTime(),
    })),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
};

const hydrateState = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return;
  }
  try {
    const stored = JSON.parse(raw) as StoredState;
    stored.upcoming?.forEach((alert) => {
      upcomingAlerts.push({
        ...alert,
        dueAt: new Date(alert.dueAt),
        createdAt: new Date(alert.createdAt),
        volume: alert.volume ?? 0.8,
        soundType: alert.soundType ?? "A",
      });
    });
    stored.history?.forEach((alert) => {
      alertHistory.push({
        ...alert,
        historyId: alert.historyId ?? crypto.randomUUID(),
        dueAt: new Date(alert.dueAt),
        createdAt: new Date(alert.createdAt),
        firedAt: new Date(alert.firedAt),
        volume: alert.volume ?? 0.8,
        soundType: alert.soundType ?? "A",
      });
    });
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
};

const formatDateTime = (value: Date) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);

const soundLabel = (soundType: AlertItem["soundType"]) => {
  switch (soundType) {
    case "B":
      return "Phone";
    case "C":
      return "Chime";
    default:
      return "Siren";
  }
};

const renderList = (container: HTMLDivElement, items: string[], emptyLabel: string) => {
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
        <div class="list-item__actions list-item__actions--right">
          <button class="icon-btn" data-action="edit" data-id="${alert.id}" aria-label="Edit">
            ✎
          </button>
          <button class="icon-btn" data-action="delete" data-id="${alert.id}" aria-label="Delete">
            ✕
          </button>
        </div>
        <div class="list-item__content">
          <strong>${alert.message}</strong>
          <span class="list-item__meta">Due ${formatDateTime(alert.dueAt)}</span>
          <span class="list-item__meta">${repeatLabel} · ${soundLabel(
            alert.soundType,
          )}</span>
        </div>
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
    const statusLabel = alert.missed ? "Missed" : "Completed";
    const acknowledged = alert.acknowledged ? "Acknowledged" : "Needs acknowledgement";
    const status = alert.missed ? `${statusLabel} · ${acknowledged}` : statusLabel;
    const classes = [
      "list-item",
      alert.missed ? "missed" : "",
      !alert.missed && !alert.acknowledged ? "pending" : "",
      alert.acknowledged ? "acknowledged" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return `
      <div class="${classes}">
        <div class="list-item__actions">
          <div class="list-item__actions-left">
            ${
              alert.acknowledged
                ? ""
                : `<button
                    class="ghost-btn small"
                    data-action="ack"
                    data-id="${alert.historyId}"
                    title="Acknowledge"
                    aria-label="Acknowledge"
                  >
                    Ack
                  </button>`
            }
          </div>
          <div class="list-item__actions-right">
            <button
              class="icon-btn history-icon-btn"
              data-action="delete-history-type"
              data-id="${alert.historyId}"
              title="Delete Type"
              aria-label="Delete Type"
            >
              XT
            </button>
            <button
              class="icon-btn history-icon-btn"
              data-action="delete-history"
              data-id="${alert.historyId}"
              aria-label="Delete"
            >
              ✕
            </button>
          </div>
        </div>
        <strong>${alert.message}</strong>
        <span class="list-item__meta">Fired ${formatDateTime(alert.firedAt)}</span>
        <span class="list-item__meta">${status} (${soundLabel(alert.soundType)})</span>
      </div>
    `;
  });
  renderList(historyList, markup, "No alerts fired yet.");
  updateCounts();
};

const playSiren = (volume: number) => {
  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = 420;
  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  const startTime = audioContext.currentTime;
  const ringDuration = 2;
  const sweepTime = 0.5;
  const ringEnd = startTime + ringDuration;

  gain.gain.setValueAtTime(0.2 * volume, startTime);

  let current = startTime;
  while (current < ringEnd) {
    oscillator.frequency.setValueAtTime(420, current);
    oscillator.frequency.linearRampToValueAtTime(820, current + sweepTime);
    oscillator.frequency.linearRampToValueAtTime(420, current + sweepTime * 2);
    current += sweepTime * 2;
  }

  oscillator.start(startTime);
  oscillator.stop(ringEnd + 0.05);
  oscillator.onended = () => {
    audioContext.close();
  };
};

const playPhone = (volume: number) => {
  const audioContext = new AudioContext();
  const oscillatorA = audioContext.createOscillator();
  const oscillatorB = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillatorA.type = "sine";
  oscillatorB.type = "sine";
  oscillatorA.frequency.value = 440;
  oscillatorB.frequency.value = 480;

  oscillatorA.connect(gain);
  oscillatorB.connect(gain);
  gain.connect(audioContext.destination);

  const startTime = audioContext.currentTime;
  const ringDuration = 2;
  const ringOn = 0.4;
  const ringOff = 0.2;
  const ringEnd = startTime + ringDuration;

  gain.gain.setValueAtTime(0, startTime);

  for (let t = 0; t < ringDuration; t += ringOn + ringOff) {
    const ringStart = startTime + t;
    const ringStop = Math.min(ringStart + ringOn, ringEnd);
    gain.gain.setValueAtTime(0, ringStart);
    gain.gain.linearRampToValueAtTime(0.18 * volume, ringStart + 0.02);
    gain.gain.setValueAtTime(0.18 * volume, ringStop);
    gain.gain.linearRampToValueAtTime(0, ringStop + 0.05);
  }

  oscillatorA.start(startTime);
  oscillatorB.start(startTime);
  oscillatorA.stop(ringEnd + 0.1);
  oscillatorB.stop(ringEnd + 0.1);

  oscillatorA.onended = () => {
    audioContext.close();
  };
};

const playChime = (volume: number) => {
  const audioContext = new AudioContext();
  const master = audioContext.createGain();
  master.connect(audioContext.destination);

  const startTime = audioContext.currentTime;
  const notes = [440, 880, 660, 440, 880, 660];
  const step = 0.25;
  const duration = 0.28;
  const attack = 0.02;
  const release = 0.06;

  master.gain.setValueAtTime(1, startTime);

  notes.forEach((freq, index) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(master);

    const noteStart = startTime + index * step;
    const noteEnd = noteStart + duration;
    gain.gain.setValueAtTime(0, noteStart);
    gain.gain.linearRampToValueAtTime(0.12 * volume, noteStart + attack);
    gain.gain.setValueAtTime(0.12 * volume, Math.max(noteStart, noteEnd - release));
    gain.gain.linearRampToValueAtTime(0, noteEnd + release);

    osc.start(noteStart);
    osc.stop(noteEnd + release + 0.03);
  });

  const sequenceEnd = startTime + notes.length * step + duration;
  master.gain.setValueAtTime(1, sequenceEnd);
  master.gain.linearRampToValueAtTime(0, sequenceEnd + 0.12);

  const endTime = sequenceEnd + 0.2;
  setTimeout(
    () => {
      audioContext.close();
    },
    Math.max(0, (endTime - audioContext.currentTime) * 1000),
  );
};

const playAlertSound = (alert: AlertItem, volume: number) => {
  if (alert.soundType === "B") {
    playPhone(volume);
    return;
  }
  if (alert.soundType === "C") {
    playChime(volume);
    return;
  }
  playSiren(volume);
};

const loadNotificationPreference = () => {
  if (!("Notification" in window)) {
    notificationsEnabled = false;
    return;
  }
  const stored = localStorage.getItem(NOTIFICATION_TOGGLE_KEY);
  if (stored === null) {
    notificationsEnabled = Notification.permission === "granted";
    return;
  }
  notificationsEnabled = stored === "true";
};

const updateNotificationStatus = () => {
  if (!notificationStatus || !notificationButton) {
    return;
  }
  if (!("Notification" in window)) {
    notificationStatus.textContent = "Not supported";
    notificationButton.textContent = "Notifications unavailable";
    notificationButton.disabled = true;
    return;
  }
  const permission = Notification.permission;
  if (permission === "denied") {
    notificationStatus.textContent = "Blocked";
    notificationButton.textContent = "Notifications blocked";
    notificationButton.disabled = true;
    notificationsEnabled = false;
    return;
  }

  notificationButton.disabled = false;
  if (permission === "granted") {
    const label = notificationsEnabled ? "On" : "Off";
    notificationStatus.textContent = label;
    notificationButton.textContent = notificationsEnabled
      ? "Disable desktop notifications"
      : "Enable desktop notifications";
    return;
  }

  notificationStatus.textContent = "Not enabled";
  notificationButton.textContent = "Enable desktop notifications";
};

const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    window.alert("Desktop notifications are not supported in this browser.");
    return false;
  }
  const result = await Notification.requestPermission();
  if (result === "granted") {
    notificationsEnabled = true;
    localStorage.setItem(NOTIFICATION_TOGGLE_KEY, "true");
  }
  updateNotificationStatus();
  return result === "granted";
};

const showSystemNotification = (alert: AlertItem) => {
  if (!("Notification" in window)) {
    return;
  }
  if (Notification.permission === "granted" && notificationsEnabled) {
    new Notification("Game Alert", {
      body: alert.message,
      tag: alert.id,
    });
  }
};

const showToast = (alert: AlertItem, historyId: string) => {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.dataset.historyId = historyId;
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
    const match = alertHistory.find((item) => item.historyId === historyId);
    if (match) {
      match.acknowledged = true;
      renderHistory();
      persistState();
    }
  });

  toastZone.appendChild(toast);
};

const scheduleAlert = (alert: AlertItem) => {
  const delay = alert.dueAt.getTime() - Date.now();
  const timeoutId = window.setTimeout(
    () => {
      const historyId = crypto.randomUUID();
      showToast(alert, historyId);
      showSystemNotification(alert);
      if (alert.playSound) {
        playAlertSound(alert, getCurrentVolume());
      }

      alertHistory.unshift({
        ...alert,
        historyId,
        firedAt: new Date(),
        acknowledged: false,
      });
      renderHistory();
      persistState();

      if (alert.repeatMinutes) {
        alert.dueAt = new Date(Date.now() + alert.repeatMinutes * 60 * 1000);
        renderUpcoming();
        persistState();
        scheduleAlert(alert);
        return;
      }

      const index = upcomingAlerts.findIndex((item) => item.id === alert.id);
      if (index >= 0) {
        upcomingAlerts.splice(index, 1);
      }
      timeouts.delete(alert.id);
      renderUpcoming();
      persistState();
    },
    Math.max(0, delay),
  );

  timeouts.set(alert.id, timeoutId);
};

const createAlertFromForm = (
  formData: FormData,
  options?: { id?: string; createdAt?: Date },
): AlertItem | null => {
  const message = String(formData.get("message") || "").trim();
  const datetimeValue = String(formData.get("datetime") || "").trim();
  const minutesValue = String(formData.get("minutes") || "").trim();
  const repeatValue = String(formData.get("repeat") || "").trim();
  const playSound = formData.get("sound") !== null;
  const volumeValue = String(formData.get("volume") || "").trim();
  const soundType = String(formData.get("soundType") || "A").trim() as "A" | "B" | "C";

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
  const volume = Number(volumeValue);
  const safeVolume = Number.isNaN(volume) ? 0.8 : Math.min(1, Math.max(0, volume / 100));

  return {
    id: options?.id ?? crypto.randomUUID(),
    message,
    dueAt,
    createdAt: options?.createdAt ?? new Date(),
    repeatMinutes: validRepeat,
    playSound,
    volume: safeVolume,
    soundType: ["A", "B", "C"].includes(soundType) ? soundType : "A",
  };
};

const formatDateTimeLocalValue = (value: Date) => {
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(
    value.getDate(),
  )}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
};

const setDefaultDateTime = () => {
  if (!datetimeInput) {
    return;
  }
  datetimeInput.value = formatDateTimeLocalValue(new Date());
};

const updateVolumeLabel = (value: number) => {
  if (!volumeLabel) {
    return;
  }
  if (value <= 0) {
    volumeLabel.textContent = "Volume: Mute";
    return;
  }
  volumeLabel.textContent = `Volume: ${value}%`;
};

const getCurrentVolume = () => {
  if (!volumeInput) {
    return 0.8;
  }
  const value = Number(volumeInput.value);
  if (Number.isNaN(value)) {
    return 0.8;
  }
  return Math.min(1, Math.max(0, value / 100));
};

const updateScheduleMode = () => {
  if (!exactModeRadio || !countdownModeRadio || !datetimeInput || !minutesInput) {
    return;
  }
  const isExact = exactModeRadio.checked;
  datetimeInput.disabled = !isExact;
  minutesInput.disabled = isExact;
  if (isExact) {
    minutesInput.value = "";
  } else {
    datetimeInput.value = "";
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const existing = editingAlertId
    ? upcomingAlerts.find((item) => item.id === editingAlertId)
    : null;
  const alert = createAlertFromForm(formData, {
    id: existing?.id,
    createdAt: existing?.createdAt,
  });
  if (!alert) {
    return;
  }

  if (existing) {
    const timeoutId = timeouts.get(existing.id);
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
    }
    const index = upcomingAlerts.findIndex((item) => item.id === existing.id);
    if (index >= 0) {
      upcomingAlerts.splice(index, 1, alert);
    }
    editingAlertId = null;
  } else {
    upcomingAlerts.push(alert);
  }
  scheduleAlert(alert);
  renderUpcoming();
  form.reset();
  persistState();
  setDefaultDateTime();

  const soundInput = document.querySelector<HTMLInputElement>("#alert-sound");
  if (soundInput) {
    soundInput.checked = true;
  }
  if (volumeInput) {
    volumeInput.value = "80";
    updateVolumeLabel(80);
  }
  if (soundTypeInput) {
    soundTypeInput.value = "A";
  }
  soundButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.sound === "A");
  });
  if (exactModeRadio) {
    exactModeRadio.checked = true;
  }
  if (countdownModeRadio) {
    countdownModeRadio.checked = false;
  }
  updateScheduleMode();
});

upcomingList.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const action = target.getAttribute("data-action");
  const id = target.getAttribute("data-id");
  if (!action || !id) {
    return;
  }
  const alert = upcomingAlerts.find((item) => item.id === id);
  if (!alert) {
    return;
  }

  if (action === "delete") {
    const timeoutId = timeouts.get(id);
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
    }
    const index = upcomingAlerts.findIndex((item) => item.id === id);
    if (index >= 0) {
      upcomingAlerts.splice(index, 1);
    }
    timeouts.delete(id);
    renderUpcoming();
    persistState();
    return;
  }

  if (action === "edit") {
    const messageInput = document.querySelector<HTMLInputElement>("#alert-message");
    const repeatInput = document.querySelector<HTMLInputElement>("#alert-repeat");
    const soundInput = document.querySelector<HTMLInputElement>("#alert-sound");

    if (messageInput) messageInput.value = alert.message;
    if (datetimeInput) {
      datetimeInput.value = formatDateTimeLocalValue(alert.dueAt);
    }
    if (minutesInput) minutesInput.value = "";
    if (repeatInput) repeatInput.value = alert.repeatMinutes?.toString() ?? "";
    if (soundInput) soundInput.checked = alert.playSound;
    if (volumeInput) {
      const nextValue = Math.round(alert.volume * 100);
      volumeInput.value = nextValue.toString();
      updateVolumeLabel(nextValue);
    }
    if (soundTypeInput) {
      soundTypeInput.value = alert.soundType;
    }
    soundButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.sound === alert.soundType);
    });
    if (exactModeRadio) {
      exactModeRadio.checked = true;
    }
    if (countdownModeRadio) {
      countdownModeRadio.checked = false;
    }
    updateScheduleMode();

    editingAlertId = alert.id;
    messageInput?.focus();
  }
});

historyList.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const action = target.getAttribute("data-action");
  const id = target.getAttribute("data-id");

  if (action === "ack" && id) {
    const match = alertHistory.find((item) => item.historyId === id);
    if (!match) {
      return;
    }
    match.acknowledged = true;
    renderHistory();
    persistState();
    return;
  }

  if (action === "delete-history" && id) {
    const index = alertHistory.findIndex((item) => item.historyId === id);
    if (index >= 0) {
      alertHistory.splice(index, 1);
    }
    renderHistory();
    persistState();
    return;
  }

  if (action === "delete-history-type" && id) {
    const match = alertHistory.find((item) => item.historyId === id);
    if (!match) {
      return;
    }
    const filtered = alertHistory.filter((item) => item.message !== match.message);
    alertHistory.length = 0;
    alertHistory.push(...filtered);
    renderHistory();
    persistState();
  }
});

notificationButton?.addEventListener("click", () => {
  if (!("Notification" in window)) {
    window.alert("Desktop notifications are not supported in this browser.");
    return;
  }
  if (Notification.permission === "granted") {
    notificationsEnabled = !notificationsEnabled;
    localStorage.setItem(
      NOTIFICATION_TOGGLE_KEY,
      notificationsEnabled ? "true" : "false",
    );
    updateNotificationStatus();
    return;
  }
  if (Notification.permission === "denied") {
    window.alert(
      "Notifications are blocked in your browser settings. Please unblock them to enable.",
    );
    return;
  }
  requestNotificationPermission();
});

clearPopupsButton?.addEventListener("click", () => {
  toastZone.innerHTML = "";
});

clearHistoryButton?.addEventListener("click", () => {
  alertHistory.length = 0;
  renderHistory();
  persistState();
});

nowButton?.addEventListener("click", () => {
  setDefaultDateTime();
});

exactModeRadio?.addEventListener("change", updateScheduleMode);
countdownModeRadio?.addEventListener("change", updateScheduleMode);

soundButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const sound = button.dataset.sound;
    if (!soundTypeInput || !sound) {
      return;
    }
    soundTypeInput.value = sound;
    soundButtons.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.sound === sound);
    });
  });
});

volumeInput?.addEventListener("input", (event) => {
  const target = event.target as HTMLInputElement;
  updateVolumeLabel(Number(target.value));
});

const reconcileMissedAlerts = () => {
  const now = Date.now();
  const missed: AlertHistory[] = [];
  const remaining: AlertItem[] = [];

  upcomingAlerts.forEach((alert) => {
    if (alert.dueAt.getTime() > now) {
      remaining.push(alert);
      return;
    }

    if (alert.repeatMinutes) {
      const interval = alert.repeatMinutes * 60 * 1000;
      const start = alert.dueAt.getTime();
      const missedCount = Math.max(1, Math.floor((now - start) / interval) + 1);
      for (let i = 0; i < missedCount; i += 1) {
        const firedAt = new Date(start + i * interval);
        missed.push({
          ...alert,
          historyId: crypto.randomUUID(),
          firedAt,
          missed: true,
          acknowledged: false,
        });
      }
      const nextDue = new Date(start + missedCount * interval);
      alert.dueAt = nextDue;
      remaining.push(alert);
    } else {
      missed.push({
        ...alert,
        historyId: crypto.randomUUID(),
        firedAt: alert.dueAt,
        missed: true,
        acknowledged: false,
      });
    }
  });

  upcomingAlerts.length = 0;
  upcomingAlerts.push(...remaining);
  if (missed.length > 0) {
    alertHistory.unshift(...missed);
  }
};

loadNotificationPreference();
updateNotificationStatus();
if (appTitle) {
  appTitle.textContent = "Game Alerts";
}
if (appVersion) {
  appVersion.textContent = `v${__APP_VERSION__}`;
}
if (appVersionLarge) {
  appVersionLarge.textContent = `v${__APP_VERSION__}`;
}
setDefaultDateTime();
updateScheduleMode();
if (volumeInput) {
  updateVolumeLabel(Number(volumeInput.value));
}
hydrateState();
reconcileMissedAlerts();
renderUpcoming();
renderHistory();
persistState();

upcomingAlerts.forEach((alert) => {
  scheduleAlert(alert);
});
