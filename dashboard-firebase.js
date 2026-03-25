function byId(id){ return document.getElementById(id); }

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig, firebasePaths } from "./firebase-config.js";

const config = {
  guestName: "Guest",
  trip: "Executive Ride",
  mode: "executive",
  chauffeurName: "Ayo",
  vehicleName: "Chevrolet Suburban",
  welcomeNote: "Your STYL luxury experience is ready.",
  bookingUrl: "https://stylblackcar.com/",
  vipFormUrl: "https://stylblackcar.com/contact/",
  youtubeLoungeUrl: "https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=0&rel=0",
  newsUrl: "https://www.youtube.com/embed/live_stream?channel=UCBi2mrWuNuyYy4gbM6fU18Q&autoplay=0",
  sportsModes: {
    network: {
      title: "Sports Network",
      description: "A YouTube-based sports stream setup for the best iframe compatibility.",
      embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCWJ2lWNubArHWmf3FIHbfcQ&autoplay=0",
      externalUrl: "https://www.youtube.com/@SportsGridTV/live"
    },
    talk: {
      title: "Sports Talk",
      description: "Sports talk and commentary in a YouTube-friendly setup.",
      embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCo_q6aOlvPH7M-j_XGWVgXg&autoplay=0",
      externalUrl: "https://www.youtube.com/results?search_query=live+sports+talk"
    },
    highlights: {
      title: "Highlights",
      description: "Sports highlights feed with strong YouTube compatibility.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59alGJcdc0BEZJb2p7IgkL0Oe",
      externalUrl: "https://www.youtube.com/results?search_query=sports+highlights"
    }
  },
  sportsMode: "network",
  musicModes: {
    executive: {
      title: "Executive Mode",
      description: "Smooth jazz, neo-soul, and refined lounge vibes for executive rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PL8F6B0753B2CCA128",
      externalUrl: "https://music.youtube.com/search?q=smooth+jazz+playlist"
    },
    vibe: {
      title: "Vibe Mode",
      description: "Afrobeats, R&B, and chill global sounds for everyday luxury rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI",
      externalUrl: "https://music.youtube.com/search?q=afrobeats+r%26b+playlist"
    },
    party: {
      title: "Party Mode",
      description: "Hip hop, afrobeats hits, and high-energy mixes for nightlife and group rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59amEA53azfP6qWD5F3eVQfmx",
      externalUrl: "https://music.youtube.com/search?q=hip+hop+afrobeats+mix"
    }
  },
  fallbackLocationName: "Dallas",
  weatherFallback: { temp: "--", icon: "☀️", text: "Weather unavailable" }
};

const orderedViews = ["home","youtube","news","sports","music","vip","book"];
const views = {
  home: document.getElementById("homeView"),
  youtube: document.getElementById("youtubeView"),
  news: document.getElementById("newsView"),
  sports: document.getElementById("sportsView"),
  music: document.getElementById("musicView"),
  vip: document.getElementById("vipView"),
  book: document.getElementById("bookView")
};
let currentView = "home";
let currentMusicMode = "executive";
let currentSportsMode = "network";
let speechRecognition = null;
let isListening = false;

function setActiveTopTab(id) {
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  const el = document.getElementById(id);
  if (el) el.classList.add("active");
}
function showView(name, title, activeTabId, subtitle = "Swipe left or right to switch sections.") {
  Object.values(views).forEach(v => v.classList.remove("active"));
  views[name].classList.add("active");
  currentView = name;
  if (byId("panelTitle")) byId("panelTitle").textContent = title;
  if (byId("panelSubtitle")) byId("panelSubtitle").textContent = subtitle;
  setActiveTopTab(activeTabId);
}
function nextView(delta) {
  const idx = orderedViews.indexOf(currentView);
  const next = (idx + delta + orderedViews.length) % orderedViews.length;
  const target = orderedViews[next];
  const mapping = {
    home: ["STYL Live Sync Home","homeBtn"],
    youtube: ["YouTube Lounge","youtubeBtn"],
    news: ["Watch News","newsBtn"],
    sports: ["Watch Sports","sportsBtn"],
    music: ["Play Music","musicBtn"],
    vip: ["Join Our VIP","vipBtn"],
    book: ["Book Next Ride","bookBtn"]
  };
  showView(target, mapping[target][0], mapping[target][1]);
}
function setMusicMode(key) {
  currentMusicMode = key;
  const mode = config.musicModes[key] || config.musicModes.executive;
  if (byId("musicModeTitle")) byId("musicModeTitle").textContent = mode.title;
  if (byId("musicModeCopy")) byId("musicModeCopy").textContent = mode.description;
  if (byId("musicFrame")) byId("musicFrame").src = mode.embedUrl;
  if (byId("tripModeText")) byId("tripModeText").textContent = `${mode.title} active.`;
  document.querySelectorAll(".music-mode-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.musicMode === key));
}
function setSportsMode(key) {
  currentSportsMode = key;
  const mode = config.sportsModes[key] || config.sportsModes.network;
  if (byId("sportsModeTitle")) byId("sportsModeTitle").textContent = mode.title;
  if (byId("sportsModeCopy")) byId("sportsModeCopy").textContent = mode.description;
  if (byId("sportsFrame")) byId("sportsFrame").src = mode.embedUrl;
  document.querySelectorAll(".sports-mode-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.sportsMode === key));
}
function updateSmartGreeting() {
  const hour = new Date().getHours();
  let prefix = "Welcome aboard";
  if (hour < 12) prefix = "Good morning";
  else if (hour < 18) prefix = "Good afternoon";
  else prefix = "Good evening";
  if (byId("smartGreetingText")) byId("smartGreetingText").textContent = `${prefix}, ${config.guestName}. Your STYL luxury experience is ready.`;
  if (byId("aiGreetingChip")) byId("aiGreetingChip").textContent = `${prefix}, ${config.guestName}`;
}


function updateGreetingHighlight() {
  const el = (typeof byId === "function") ? byId("greetingHighlight") : document.getElementById("greetingHighlight");
  if (!el) return;
  const hour = new Date().getHours();
  let prefix = "Good evening";
  if (hour < 12) prefix = "Good morning";
  else if (hour < 18) prefix = "Good afternoon";
  const guest = config.guestName || "Guest";
  el.textContent = `${prefix}, ${guest}`;
  el.classList.remove("entrance");
  void el.offsetWidth;
  el.classList.add("entrance");
}

function updateLuxuryScroll() {
  const el = (typeof byId === "function") ? byId("luxuryScrollText") : document.getElementById("luxuryScrollText");
  if (!el) return;
  const hour = new Date().getHours();
  let prefix = "Good evening";
  if (hour < 12) prefix = "Good morning";
  else if (hour < 18) prefix = "Good afternoon";
  const guest = config.guestName || "Guest";
  const chauffeur = config.chauffeurName || "Ayo";
  const segments = [
    `${prefix} ${guest}`,
    `Your STYL luxury experience is ready`,
    `${chauffeur} is your chauffeur today`,
    `Enjoy the ride in comfort and style`,
    `Join our VIP to receive exclusive discount offers`
  ];
  el.textContent = " • " + segments.join(" • ") + " • " + segments.join(" • ") + " • ";
}

function updateClock() {
  const now = new Date();
  if (byId("clockTime")) byId("clockTime").textContent = now.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
  if (byId("clockDate")) byId("clockDate").textContent = now.toLocaleDateString([], {weekday:"long", month:"long", day:"numeric"});
  const hour = now.getHours();
  let greeting = "Welcome aboard";
  let sub = config.welcomeNote || "Your STYL luxury experience is ready.";
  if (hour < 12) greeting = "Good morning";
  else if (hour < 18) greeting = "Good afternoon";
  else greeting = "Good evening";
  if (byId("greetingText")) byId("greetingText").textContent = greeting;
  if (byId("greetingSub")) byId("greetingSub").textContent = sub;
  updateSmartGreeting();
  updateGreetingHighlight();
  updateGreetingHighlight();
  updateLuxuryScroll();
}
function weatherCodeToText(code) {
  const map = {0:["Clear skies","☀️"],1:["Mostly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Foggy","🌫️"],48:["Foggy","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌧️"],61:["Light rain","🌧️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌦️"],82:["Heavy showers","⛈️"],95:["Thunderstorm","⛈️"]};
  return map[code] || ["Weather unavailable","☀️"];
}
function setWeatherDisplay(temp, icon, text) {
  if (byId("weatherTemp")) byId("weatherTemp").textContent = temp;
  if (byId("weatherIcon")) byId("weatherIcon").textContent = icon;
  if (byId("weatherText")) byId("weatherText").textContent = text;
}
async function fetchWeatherForPosition(latitude, longitude, locationName = "") {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&current=temperature_2m,weather_code&temperature_unit=fahrenheit`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Weather request failed");
  const data = await response.json();
  const current = data.current || {};
  const [textBase, icon] = weatherCodeToText(current.weather_code);
  const tempText = current.temperature_2m == null ? "--" : `${Math.round(current.temperature_2m)}°F`;
  const text = locationName ? `${textBase} · ${locationName}` : textBase;
  setWeatherDisplay(tempText, icon, text);
}
async function fetchWeatherFromIP() {
  const geoResponse = await fetch("https://ipapi.co/json/", { cache: "no-store" });
  if (!geoResponse.ok) throw new Error("IP geo failed");
  const geo = await geoResponse.json();
  if (geo.latitude == null || geo.longitude == null) throw new Error("Missing IP coords");
  const locationName = geo.city || geo.region || geo.country_name || "";
  await fetchWeatherForPosition(geo.latitude, geo.longitude, locationName);
}
function loadFallbackWeather() { const fb = config.weatherFallback; setWeatherDisplay(fb.temp, fb.icon, fb.text); }
async function requestBrowserWeather() {
  if ("geolocation" in navigator) {
    const geoResult = await new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        position => resolve({ok:true, latitude:position.coords.latitude, longitude:position.coords.longitude}),
        () => resolve({ok:false}),
        {enableHighAccuracy:false, timeout:10000, maximumAge:30*60*1000}
      );
    });
    if (geoResult.ok) { try { await fetchWeatherForPosition(geoResult.latitude, geoResult.longitude); return; } catch {} }
  }
  try { await fetchWeatherFromIP(); return; } catch {}
  loadFallbackWeather();
}
function handleVoiceCommand(command) {
  const c = command.toLowerCase();
  if (c.includes("open booking") || c.includes("book")) showView("book", "Book Next Ride", "bookBtn");
  else if (c.includes("sports")) showView("sports", "Watch Sports", "sportsBtn");
  else if (c.includes("music") || c.includes("play")) showView("music", "Play Music", "musicBtn");
  else if (c.includes("news")) showView("news", "Watch News", "newsBtn");
  else if (c.includes("youtube")) showView("youtube", "YouTube Lounge", "youtubeBtn");
  else if (c.includes("home")) showView("home", "STYL Live Sync Home", "homeBtn");
  updateGreetingHighlight();
  updateLuxuryScroll();
}
  const chip = document.getElementById("voiceStatusChip");
  chip.textContent = text;
  chip.classList.remove("listening", "error");
  btn.classList.remove("active-voice");
  if (state === "listening") { chip.classList.add("listening"); btn.classList.add("active-voice"); btn.textContent = "Stop Voice Control"; }
  else if (state === "error") { chip.classList.add("error"); btn.textContent = "Start Voice Control"; }
  else { btn.textContent = "Start Voice Control"; }
}
function initVoiceRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recog = new SR();
  recog.lang = "en-US";
  recog.continuous = true;
  recog.interimResults = false;
  recog.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript.trim();
    handleVoiceCommand(transcript);
  };
  return recog;
}
function toggleVoiceControl() {
  if (!speechRecognition) {
    speechRecognition = initVoiceRecognition();
    if (!speechRecognition) return;
  }
  if (isListening) speechRecognition.stop();
}
function initSwipe() {
  const panel = document.getElementById("panelBody");
  let startX = 0, startY = 0;
  panel.addEventListener("touchstart", e => { startX = e.changedTouches[0].clientX; startY = e.changedTouches[0].clientY; }, {passive:true});
  panel.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) nextView(1); if (dx > 0) nextView(-1); }
  }, {passive:true});
}
function renderProfile(data) {
  Object.assign(config, data || {});
  if (byId("chauffeurName")) byId("chauffeurName").textContent = config.chauffeurName || "Ayo";
  if (byId("vehicleName")) byId("vehicleName").textContent = config.vehicleName || "Chevrolet Suburban";
  if (byId("driverCard")) byId("driverCard").textContent = config.chauffeurName || "Ayo";
  if (byId("vehicleCard")) byId("vehicleCard").textContent = config.vehicleName || "Chevrolet Suburban";
  if (byId("youtubeFrame")) byId("youtubeFrame").src = config.youtubeLoungeUrl || config.youtubeLoungeUrl;
  if (byId("newsFrame")) byId("newsFrame").src = config.newsUrl;
  if (byId("bookFrame")) byId("bookFrame").src = config.bookingUrl;
  if (document.getElementById("vipFrame")) document.getElementById("vipFrame").src = config.vipFormUrl;
  if (byId("splitPrimaryFrame")) byId("splitPrimaryFrame").src = config.newsUrl;
  currentMusicMode = (config.mode || "executive").toLowerCase();
  if (!config.musicModes[currentMusicMode]) currentMusicMode = "executive";
  currentSportsMode = (config.sportsMode || "network").toLowerCase();
  if (!config.sportsModes[currentSportsMode]) currentSportsMode = "network";
  setMusicMode(currentMusicMode);
  setSportsMode(currentSportsMode);
  updateClock();
}
function initFirebaseSync() {
  const ready = firebaseConfig && firebaseConfig.projectId;
  if (!ready) {
    if (byId("aiGreetingChip")) byId("aiGreetingChip").textContent = "Firebase Not Configured";
    renderProfile({});
    return;
  }
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const liveDoc = doc(db, firebasePaths.collection, firebasePaths.doc);
  onSnapshot(liveDoc, (snap) => {
    const data = snap.exists() ? snap.data() : {};
    renderProfile(data);
  }, (err) => {
    console.error(err);
    if (byId("aiGreetingChip")) byId("aiGreetingChip").textContent = "Live Sync Error";
    renderProfile({});
  });
}
byId("homeBtn") && byId("homeBtn").addEventListener("click", () => showView("home", "STYL Live Sync Home", "homeBtn"));
byId("youtubeBtn") && byId("youtubeBtn").addEventListener("click", () => showView("youtube", "YouTube Lounge", "youtubeBtn"));
byId("newsBtn") && byId("newsBtn").addEventListener("click", () => showView("news", "Watch News", "newsBtn"));
byId("sportsBtn") && byId("sportsBtn").addEventListener("click", () => showView("sports", "Watch Sports", "sportsBtn", "Live sync updates sports mode instantly."));
byId("musicBtn") && byId("musicBtn").addEventListener("click", () => showView("music", "Play Music", "musicBtn"));
byId("bookBtn") && byId("bookBtn").addEventListener("click", () => showView("book", "Book Next Ride", "bookBtn"));
if (byId("vipBtn")) byId("vipBtn") && byId("vipBtn").addEventListener("click", () => showView("vip", "Join Our VIP", "vipBtn", "Guests can register for special discount offers."));
byId("openMusicBtn") && byId("openMusicBtn").addEventListener("click", () => window.open(config.musicModes[currentMusicMode].externalUrl, "_blank"));
byId("openSportsBtn") && byId("openSportsBtn").addEventListener("click", () => window.open(config.sportsModes[currentSportsMode].externalUrl, "_blank"));
byId("splitToggleBtn") && byId("splitToggleBtn").addEventListener("click", () => document.getElementById("splitPanel").classList.remove("hidden"));
byId("closeSplitBtn") && byId("closeSplitBtn").addEventListener("click", () => document.getElementById("splitPanel").classList.add("hidden"));
document.querySelectorAll(".music-mode-btn").forEach(btn => btn.addEventListener("click", () => setMusicMode(btn.dataset.musicMode)));
document.querySelectorAll(".sports-mode-btn").forEach(btn => btn.addEventListener("click", () => setSportsMode(btn.dataset.sportsMode)));
byId("openExternalBtn") && byId("openExternalBtn").addEventListener("click", () => {
  const currentTitle = byId("panelTitle").textContent;
  if (currentTitle === "YouTube Lounge") window.open("https://www.youtube.com/", "_blank");
  else if (currentTitle === "Watch News") window.open("https://www.youtube.com/@ABCNews/live", "_blank");
  else if (currentTitle === "Watch Sports") window.open(config.sportsModes[currentSportsMode].externalUrl, "_blank");
  else if (currentTitle === "Play Music") window.open(config.musicModes[currentMusicMode].externalUrl, "_blank");
  else if (currentTitle === "Join Our VIP") window.open(config.vipFormUrl, "_blank");
  else if (currentTitle === "Book Next Ride") window.open(config.bookingUrl, "_blank");
  else window.open(config.bookingUrl, "_blank");
});
window.addEventListener("load", function() {
  if (byId("splitSecondaryFrame")) byId("splitSecondaryFrame").src = config.musicModes.executive.embedUrl;
  initSwipe();
  updateClock();
  requestBrowserWeather();
  setInterval(updateClock, 30000);
  setInterval(requestBrowserWeather, 30 * 60 * 1000);
  showView("home", "STYL Live Sync Home", "homeBtn");
  updateGreetingHighlight();
  updateLuxuryScroll();
  initFirebaseSync();
  const splash = byId("welcomeSplash");
  setTimeout(() => splash.classList.add("hide"), 2400);
  setTimeout(() => splash.style.display = "none", 3400);
});
window.STYL_AI = { run(command) { handleVoiceCommand(command); } };
