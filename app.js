// JARVIS Mobile PWA — JARVIS Classic male voice selector (English)
const $ = (id) => document.getElementById(id);
const state = $("systemState");
const label = $("listenLabel");
const hint = $("hint");
const heard = $("heard");
const response = $("response");
const voiceBtn = $("voiceBtn");
const voiceBtnText = $("voiceBtnText");
const reactor = $("reactor");
const micNote = $("micNote");

let recognition = null;
let listening = false;
let lastReply = "Welcome back, Sir. All systems are standing by.";
let restartTimer = null;
let availableVoices = [];
let selectedVoice = null;
let voiceSelect = null;
let voiceStatus = null;

const VOICE_PROFILE = {
  lang: "en-GB",
  rate: 0.90,
  pitch: 0.92,
  volume: 1
};
const STORAGE_KEY = "jarvisClassicVoiceURI";

function isEnglishVoice(voice) {
  return /^en([_-]|$)/i.test(voice.lang || "");
}

// Voice gender is not exposed consistently by the Web Speech API.
// These names are only hints; the user must audition and confirm the voice.
function looksLikeMaleVoice(voice) {
  return /\b(male|daniel|arthur|oliver|ryan|george|alfie|david|james|thomas|alex|fred|guy|aaron|liam|noah|lee)\b/i.test(voice.name || "");
}

function voiceKey(voice) {
  return voice ? (voice.voiceURI || `${voice.name}|${voice.lang}`) : "";
}

function setVoiceStatus(message) {
  if (voiceStatus) voiceStatus.textContent = message;
  if (micNote) micNote.textContent = message;
}

function speakWithVoice(text, voice) {
  if (!voice || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang || VOICE_PROFILE.lang;
  utterance.rate = VOICE_PROFILE.rate;
  utterance.pitch = VOICE_PROFILE.pitch;
  utterance.volume = VOICE_PROFILE.volume;
  synth.speak(utterance);
  return true;
}

function buildVoicePicker() {
  if (!micNote || $("jarvisVoicePicker")) return;
  const panel = document.createElement("div");
  panel.id = "jarvisVoicePicker";
  panel.style.cssText = "margin-top:12px;padding:12px;border:1px solid rgba(65,210,245,.35);background:rgba(3,24,38,.72);border-radius:8px;color:#b9eaf5;font:inherit;";
  panel.innerHTML = `
    <div style="font-size:12px;letter-spacing:1.5px;margin-bottom:8px;color:#52dfff;">JARVIS CLASSIC • VOICE SELECTION</div>
    <select id="jarvisVoiceSelect" aria-label="Choose English voice" style="box-sizing:border-box;width:100%;padding:11px;border:1px solid #278aa5;border-radius:6px;background:#071b29;color:#e8fbff;font-size:14px;">
      <option value="">Loading available English voices…</option>
    </select>
    <button id="jarvisVoiceTest" type="button" style="margin-top:9px;width:100%;padding:11px;border:1px solid #35c9ef;border-radius:6px;background:#075d7a;color:white;font-weight:600;">TEST SELECTED VOICE</button>
    <div id="jarvisVoiceStatus" aria-live="polite" style="font-size:12px;line-height:1.5;margin-top:8px;color:#9abac5;">Choose a voice and listen to the preview. Voice gender is not reliably labelled by Android.</div>
  `;
  micNote.insertAdjacentElement("afterend", panel);
  voiceSelect = $("jarvisVoiceSelect");
  voiceStatus = $("jarvisVoiceStatus");

  voiceSelect.addEventListener("change", () => {
    const index = Number(voiceSelect.value);
    selectedVoice = Number.isInteger(index) ? availableVoices[index] || null : null;
    if (selectedVoice) {
      try { localStorage.setItem(STORAGE_KEY, voiceKey(selectedVoice)); } catch (_) {}
      setVoiceStatus(`Selected: ${selectedVoice.name} (${selectedVoice.lang}). Press TEST SELECTED VOICE and confirm it sounds male.`);
    } else {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      setVoiceStatus("No voice selected. Choose an English voice to preview.");
    }
  });

  $("jarvisVoiceTest").addEventListener("click", () => {
    if (!selectedVoice) {
      setVoiceStatus("Please select an English voice first.");
      return;
    }
    const ok = speakWithVoice("Good evening, Sir. All systems are standing by. How may I assist you?", selectedVoice);
    if (ok) setVoiceStatus(`Previewing ${selectedVoice.name}. If this is the male voice you want, keep this selection.`);
  });
}

function loadVoices() {
  if (!("speechSynthesis" in window)) {
    setVoiceStatus("This browser does not support speech synthesis.");
    return;
  }
  availableVoices = window.speechSynthesis.getVoices().filter(isEnglishVoice);
  buildVoicePicker();
  if (!voiceSelect) return;

  const savedKey = (() => { try { return localStorage.getItem(STORAGE_KEY) || ""; } catch (_) { return ""; } })();
  const savedIndex = availableVoices.findIndex(v => voiceKey(v) === savedKey);
  const hintedMaleIndex = availableVoices.findIndex(looksLikeMaleVoice);

  voiceSelect.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = availableVoices.length ? "Select an English voice…" : "No English voices reported by this engine";
  voiceSelect.appendChild(placeholder);

  availableVoices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} — ${voice.lang}${voice.default ? " (default)" : ""}`;
    voiceSelect.appendChild(option);
  });

  let chosenIndex = savedIndex >= 0 ? savedIndex : hintedMaleIndex;
  if (chosenIndex >= 0) {
    voiceSelect.value = String(chosenIndex);
    selectedVoice = availableVoices[chosenIndex];
    if (!savedKey) {
      try { localStorage.setItem(STORAGE_KEY, voiceKey(selectedVoice)); } catch (_) {}
    }
    setVoiceStatus(`Selected candidate: ${selectedVoice.name} (${selectedVoice.lang}). Test it to verify that it is male.`);
  } else {
    selectedVoice = null;
    voiceSelect.value = "";
    setVoiceStatus(availableVoices.length
      ? "No clearly identifiable male voice was found by name. Preview the English options and select a male-sounding voice yourself."
      : "No English voices are currently exposed. Install/download an English male voice in your Android TTS engine, then reload this page.");
  }
}

buildVoicePicker();
if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  setTimeout(loadVoices, 500);
  setTimeout(loadVoices, 1500);
  setTimeout(loadVoices, 3000);
}

function say(text) {
  lastReply = text;
  response.textContent = text;
  if (!("speechSynthesis" in window)) {
    setVoiceStatus("This browser does not support speech synthesis.");
    return;
  }
  if (!selectedVoice) {
    setVoiceStatus("No confirmed voice selected. Choose an English voice below and press TEST SELECTED VOICE. JARVIS will not silently use the default voice.");
    return;
  }
  speakWithVoice(text, selectedVoice);
}

function setListening(on) {
  listening = on;
  voiceBtn.classList.toggle("active", on);
  reactor.classList.toggle("listening", on);
  state.textContent = on ? "LISTENING" : "STANDBY";
  label.textContent = on ? "VOICE ENGINE ACTIVE" : "SYSTEM READY";
  hint.textContent = on
    ? 'Say "Hey JARVIS" followed by a command.'
    : "Press the microphone to speak to JARVIS.";
  voiceBtnText.textContent = on ? "DEACTIVATE MICROPHONE" : "ACTIVATE MICROPHONE";
}

function command(raw) {
  const text = raw.toLowerCase().trim();
  heard.textContent = raw;
  const wakeWords = ["hey jarvis", "hi jarvis", "hello jarvis"];
  const wakeWord = wakeWords.find(w => text.includes(w));
  if (wakeWord) {
    const clean = text.replace(wakeWord, "").trim();
    if (!clean) return say("Yes, Sir. How may I assist you?");
    return runCommand(clean);
  }
  runCommand(text);
}

function runCommand(text) {
  const t = text.toLowerCase();
  if (t.includes("time") || t.includes("what time") || t.includes("jam") || t.includes("waktu")) {
    const now = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return say(`The current time is ${now}, Sir.`);
  }
  if (t.includes("date") || t.includes("today") || t.includes("tanggal")) {
    const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return say(`Today is ${today}, Sir.`);
  }
  if (t.includes("youtube")) {
    say("Opening YouTube for you, Sir.");
    window.open("https://www.youtube.com/", "_blank", "noopener");
    return;
  }
  if (t.includes("google") || t.includes("search")) {
    say("Opening Google search, Sir.");
    window.open("https://www.google.com/", "_blank", "noopener");
    return;
  }
  if (t.includes("system status") || t.includes("status") || t.includes("systems")) {
    return say("All local interface systems are operational. AI network connection has not been configured yet, Sir.");
  }
  if (t.includes("stop listening") || t.includes("deactivate microphone") || t === "stop") {
    stopListening();
    return say("Voice interface deactivated. Standing by, Sir.");
  }
  if (t.includes("hello") || t.includes("how are you")) {
    return say("I'm functioning within normal parameters. Thank you for asking, Sir.");
  }
  say(`I heard: ${text}. My AI conversation service has not been connected yet, Sir.`);
}

function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    say("Speech recognition is not available in this browser. Please use an up-to-date version of Chrome on Android.");
    return;
  }
  try {
    recognition = new SR();
    recognition.lang = "en-GB";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1][0].transcript;
      command(result);
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        say("Microphone permission was denied. Please allow microphone access for this website.");
        stopListening();
      } else if (event.error === "language-not-supported") {
        say("British English speech recognition is unavailable. Check your speech language settings.");
      }
    };
    recognition.onend = () => {
      if (listening) {
        clearTimeout(restartTimer);
        restartTimer = setTimeout(() => {
          try { if (recognition && listening) recognition.start(); } catch (_) {}
        }, 700);
      }
    };
    recognition.start();
  } catch (_) {
    say("I could not start the microphone. Please try again, Sir.");
  }
}

function stopListening() {
  listening = false;
  clearTimeout(restartTimer);
  const activeRecognition = recognition;
  recognition = null;
  try { activeRecognition && activeRecognition.stop(); } catch (_) {}
  setListening(false);
}

voiceBtn.addEventListener("click", () => listening ? stopListening() : startListening());
$("speakBtn").addEventListener("click", () => say(lastReply));
document.querySelectorAll("[data-command]").forEach(btn => {
  btn.addEventListener("click", () => runCommand(btn.dataset.command));
});

function updateClock() {
  const now = new Date();
  $("clock").textContent = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  $("dateLine").textContent = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
}
updateClock();
setInterval(updateClock, 1000);

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
if (!window.isSecureContext && location.hostname !== "localhost") {
  setVoiceStatus("Microphone access requires HTTPS. Open this app through its GitHub Pages HTTPS address.");
}
