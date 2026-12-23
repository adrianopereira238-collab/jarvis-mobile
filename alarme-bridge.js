(() => {
  if (window.JarvisAlarmBridge) return;

  let audioCtx = null;
  let stopTimer = null;
  let pulseTimer = null;

  function stopAlarm() {
    clearTimeout(stopTimer);
    clearInterval(pulseTimer);
    stopTimer = null;
    pulseTimer = null;

    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
    }
    if ("speechSynthesis" in window) {
      try { speechSynthesis.cancel(); } catch {}
    }
    const banner = document.getElementById("jarvis-alarm-banner");
    if (banner) banner.remove();
  }

  function playLongBeep(durationMs = 8000) {
    stopAlarm();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      audioCtx = new AudioContextClass();
      const triggerPulse = () => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 880;
        gain.gain.value = 0.18;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        setTimeout(() => {
          try { osc.stop(); } catch {}
        }, 700);
      };

      triggerPulse();
      pulseTimer = setInterval(triggerPulse, 1000);
      stopTimer = setTimeout(stopAlarm, durationMs);
    } catch {}
  }

  function showBanner(text) {
    let banner = document.getElementById("jarvis-alarm-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "jarvis-alarm-banner";
      banner.style.cssText = [
        "position:fixed",
        "top:16px",
        "left:50%",
        "transform:translateX(-50%)",
        "z-index:99999",
        "background:#071b26",
        "color:#e6f7ff",
        "border:1px solid #00d8ff",
        "padding:14px 18px",
        "border-radius:10px",
        "box-shadow:0 8px 24px rgba(0,0,0,.5)",
        "font-family:sans-serif",
        "display:flex",
        "gap:12px",
        "align-items:center",
        "max-width:92vw"
      ].join(";");
      document.body.appendChild(banner);
    }

    banner.innerHTML = "";
    const msg = document.createElement("span");
    msg.textContent = "LEMBRETE: " + text;

    const btn = document.createElement("button");
    btn.textContent = "Silenciar";
    btn.style.cssText = [
      "background:#00d8ff",
      "color:#031017",
      "border:none",
      "padding:6px 12px",
      "border-radius:6px",
      "font-weight:700",
      "cursor:pointer"
    ].join(";");
    btn.onclick = stopAlarm;

    banner.append(msg, btn);
  }

  window.addEventListener("jarvis:reminder-due", (e) => {
    const text = (e.detail && e.detail.text) || "Compromisso";
    showBanner(text);
    playLongBeep(8000);

    if ("speechSynthesis" in window) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "pt-BR";
        speechSynthesis.speak(utter);
      } catch {}
    }
  });

  window.JarvisAlarmBridge = { stop: stopAlarm, test: (t = "Teste de alarme") => {
    window.dispatchEvent(new CustomEvent("jarvis:reminder-due", { detail: { text: t } }));
  }};
})();