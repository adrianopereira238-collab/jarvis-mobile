(() => {
  const STORAGE_KEY = "jarvis_active_reminder_v1";
  let reminderTimer = null;

  function loadReminder() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveReminder(reminder) {
    try {
      if (!reminder) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reminder));
      }
    } catch {
      // Ignora falhas de armazenamento privado
    }
  }

  function notifyReminder(reminder) {
    const label = reminder.text || "Lembrete";
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("J.A.R.V.I.S.", { body: label });
    }
    window.dispatchEvent(new CustomEvent("jarvis:reminder-due", { detail: reminder }));
  }

  function scheduleReminder(reminder) {
    if (reminderTimer) {
      clearTimeout(reminderTimer);
      reminderTimer = null;
    }
    if (!reminder || !reminder.dueAt) return;

    const remaining = reminder.dueAt - Date.now();
    if (remaining <= 0) {
      saveReminder(null);
      notifyReminder(reminder);
      return;
    }

    reminderTimer = setTimeout(() => {
      saveReminder(null);
      notifyReminder(reminder);
    }, Math.min(remaining, 2147483647));
  }

  function setLocalReminder(text, dueAt) {
    const reminder = { text, dueAt, createdAt: Date.now() };
    saveReminder(reminder);
    scheduleReminder(reminder);
    return reminder;
  }

  function clearLocalReminder() {
    if (reminderTimer) {
      clearTimeout(reminderTimer);
      reminderTimer = null;
 function parseReminderCommand(input) {
    if (!input) return null;
    const raw = String(input).trim();

    // Aceita: "lembrar 12:30 texto", "alarmar as 12:30", "alarme às 12h30 teste", "teste 12:30"
    let match = raw.match(/^(?:lembrar|alarmar|alarme|teste)(?:\s+(?:as|às|para|em))?\s+(\d{1,2})[:h](\d{2})(?:\s+(.*))?$/i);
    if (!match) {
      match = raw.match(/\b(\d{1,2})[:h](\d{2})\b/);
      if (!match || !/(lembr|alarm|test)/i.test(raw)) return null;
    }

    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return null;

    const now = new Date();
    const target = new Date(now);
    target.setHours(hours, minutes, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target.setDate(target.getDate() + 1);
    }

    const extraText = (match[3] || "").replace(/^(?:as|às|para|em)\s+/i, "").trim();
    const defaultLabel = /test/i.test(raw) ? "Alarme de teste" : "Lembrete local";

    return {
      text: extraText || defaultLabel,
      dueAt: target.getTime()
    };
  }
      text: (match[3] || "Lembrete local").trim(),
      dueAt: target.getTime()
    };
  }

  function syncReminder() {
    scheduleReminder(loadReminder());
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncReminder();
  });
  window.addEventListener("focus", syncReminder);

  window.JarvisReminders = {
    set: setLocalReminder,
    clear: clearLocalReminder,
    get: loadReminder,
    parseCommand: parseReminderCommand,
    sync: syncReminder
  };

  syncReminder();
})();
