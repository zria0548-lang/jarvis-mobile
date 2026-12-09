const $ = (id) => document.getElementById(id);
const state = $("systemState");
const label = $("listenLabel");
const hint = $("hint");
const heard = $("heard");
const response = $("response");
const voiceBtn = $("voiceBtn");
const voiceBtnText = $("voiceBtnText");
const reactor = $("reactor");

let recognition = null;
let listening = false;
let lastReply = "Selamat datang. Sistem siap menerima instruksi.";
let restartTimer = null;

function say(text) {
  lastReply = text;
  response.textContent = text;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }
}
function setListening(on) {
  listening = on;
  voiceBtn.classList.toggle("active", on);
  reactor.classList.toggle("listening", on);
  state.textContent = on ? "LISTENING" : "STANDBY";
  label.textContent = on ? "VOICE ENGINE ACTIVE" : "SYSTEM READY";
  hint.textContent = on ? 'Ucapkan "Hey JARVIS" lalu perintahmu' : "Tekan tombol mikrofon untuk mulai berbicara";
  voiceBtnText.textContent = on ? "MATIKAN MIKROFON" : "AKTIFKAN MIKROFON";
}
function command(raw) {
  const text = raw.toLowerCase().trim();
  heard.textContent = raw;
  if (text.includes("hey jarvis") || text.includes("hei jarvis") || text.includes("hai jarvis")) {
    const clean = text.replace(/hey jarvis|hei jarvis|hai jarvis/g, "").trim();
    if (!clean) return say("Saya mendengarkan. Apa yang bisa saya bantu?");
    return runCommand(clean);
  }
  // Quick command buttons can pass commands without wake phrase.
  runCommand(text);
}
function runCommand(text) {
  if (text.includes("jam") || text.includes("waktu")) {
    const now = new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});
    return say(`Sekarang pukul ${now}.`);
  }
  if (text.includes("tanggal")) {
    return say(new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));
  }
  if (text.includes("youtube")) {
    say("Membuka YouTube.");
    window.open("https://www.youtube.com/","_blank","noopener");
    return;
  }
  if (text.includes("google") || text.includes("cari")) {
    say("Membuka pencarian Google.");
    window.open("https://www.google.com/","_blank","noopener");
    return;
  }
  if (text.includes("status") || text.includes("sistem")) {
    const battery = navigator.getBattery ? "Informasi baterai tersedia pada browser ini." : "Status browser aktif.";
    return say(`Sistem JARVIS berjalan. ${battery}`);
  }
  if (text.includes("berhenti") || text.includes("stop")) {
    stopListening();
    return say("Mode suara dinonaktifkan.");
  }
  say(`Perintah diterima: ${text}. Koneksi AI belum dikonfigurasi.`);
}
function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    say("Browser ini belum mendukung pengenalan suara. Gunakan Chrome Android terbaru.");
    return;
  }
  recognition = new SR();
  recognition.lang = "id-ID";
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
      say("Izin mikrofon ditolak. Aktifkan izin mikrofon untuk situs ini.");
      stopListening();
    }
  };
  recognition.onend = () => {
    if (listening) {
      clearTimeout(restartTimer);
      restartTimer = setTimeout(() => {
        try { recognition && recognition.start(); } catch (_) {}
      }, 700);
    }
  };
  try { recognition.start(); }
  catch (_) { say("Tidak dapat memulai mikrofon. Coba lagi."); }
}
function stopListening() {
  listening = false;
  clearTimeout(restartTimer);
  try { recognition && recognition.stop(); } catch (_) {}
  recognition = null;
  setListening(false);
}
voiceBtn.addEventListener("click", () => listening ? stopListening() : startListening());
$("speakBtn").addEventListener("click", () => say(lastReply));
document.querySelectorAll("[data-command]").forEach(btn => {
  btn.addEventListener("click", () => runCommand(btn.dataset.command));
});
function updateClock() {
  const now = new Date();
  $("clock").textContent = now.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});
  $("dateLine").textContent = now.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}).toUpperCase();
}
updateClock();
setInterval(updateClock,1000);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
if (!window.isSecureContext && location.hostname !== "localhost") {
  $("micNote").textContent = "Mikrofon browser memerlukan koneksi HTTPS. Setelah dipublikasikan melalui hosting HTTPS, izinkan akses mikrofon.";
}
