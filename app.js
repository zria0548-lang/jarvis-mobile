// JARVIS Mobile PWA — JARVIS Classic voice profile (English)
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

const VOICE_PROFILE = {
  lang: "en-GB",
  fallbackLang: "en",
  rate: 0.88,
  pitch: 0.82,
  volume: 1
};

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  availableVoices = window.speechSynthesis.getVoices();
  const selected = selectJarvisVoice();
  if (selected && micNote) {
    micNote.textContent = `JARVIS CLASSIC • ${selected.name} • ${selected.lang}. Microphone works while this page is open.`;
  }
}

function selectJarvisVoice() {
  if (!availableVoices.length) return null;
  const english = availableVoices.filter(v => /^en([_-]|$)/i.test(v.lang));
  if (!english.length) return null;

  const british = english.filter(v => /^en[-_]GB$/i.test(v.lang));
  const pool = british.length ? british : english;

  // Prefer a deeper-sounding English voice when the device exposes one.
  // Voice names are only hints; actual timbre is controlled by the OS TTS engine.
  const preferred = pool.find(v => /male|daniel|arthur|oliver|ryan|george|alfie/i.test(v.name));
  return preferred || pool.find(v => v.default) || pool[0];
}

if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  // Some Android browsers populate voices shortly after initial page load.
  setTimeout(loadVoices, 500);
  setTimeout(loadVoices, 1500);
}

function say(text) {
  lastReply = text;
  response.textContent = text;

  if (!("speechSynthesis" in window)) {
    if (micNote) micNote.textContent = "This browser does not provide speech synthesis.";
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = selectJarvisVoice();
  utterance.lang = voice?.lang || VOICE_PROFILE.lang;
  if (voice) utterance.voice = voice;
  utterance.rate = VOICE_PROFILE.rate;
  utterance.pitch = VOICE_PROFILE.pitch;
  utterance.volume = VOICE_PROFILE.volume;
  synth.speak(utterance);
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

  // Also accept direct commands while push-to-talk is enabled.
  runCommand(text);
}

function runCommand(text) {
  const t = text.toLowerCase();

  if (t.includes("time") || t.includes("what time") || t.includes("jam") || t.includes("waktu")) {
    const now = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return say(`The current time is ${now}, Sir.`);
  }

  if (t.includes("date") || t.includes("today") || t.includes("tanggal")) {
    const today = new Date().toLocaleDateString("en-GB", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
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

    recognition.onstart = () => {
      setListening(true);
      // Avoid speaking over the microphone as it starts listening.
    };

    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1][0].transcript;
      command(result);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        say("Microphone permission was denied. Please allow microphone access for this website.");
        stopListening();
      } else if (event.error === "language-not-supported") {
        say("British English speech recognition is unavailable. Check the speech language settings on your device.");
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
  $("dateLine").textContent = now.toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  }).toUpperCase();
}

updateClock();
setInterval(updateClock, 1000);

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

if (!window.isSecureContext && location.hostname !== "localhost") {
  micNote.textContent = "Microphone access requires HTTPS. Open this app through its GitHub Pages HTTPS address.";
}
