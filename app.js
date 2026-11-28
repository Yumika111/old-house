// HERNÍ NASTAVENÍ: doplň souřadnice (desetinné stupně) a uprav úkoly i odpovědi.
// Souřadnice lze zjistit například v mapě; aplikace povolí splnění do 60 metrů.
// Dokud jsou souřadnice null, stanoviště je v režimu náhledu a GPS ověření je vypnuté.
const STOPS = [
  { title: "Začátek cesty", place: "Doplň název místa", lat: null, lon: null, task: "Mám stránky, ale nejsem kniha. Uchovávám příběhy, ale neumím číst. Co jsem?", answer: "album", hint: "Najdeš mě často na zdi nebo v zásuvce." },
  { title: "Starý strom", place: "Doplň název místa", lat: null, lon: null, task: "Čím jsem starší, tím mám více letokruhů. Co jsem?", answer: "strom", hint: "Má kořeny, kmen a korunu." },
  { title: "Tiché zákoutí", place: "Doplň název místa", lat: null, lon: null, task: "Nemám ústa, a přesto odpovídám. Nemám uši, a přesto slyším. Co jsem?", answer: "ozvena", hint: "Můžeš mě zaslechnout v horách nebo v prázdné místnosti." },
  { title: "Cesta dál", place: "Doplň název místa", lat: null, lon: null, task: "Co má klíče, ale žádné zámky, a přesto dokáže otevřít krásnou melodii?", answer: "klavir", hint: "Najdeš ho v hudební místnosti." },
  { title: "Tajemné místo", place: "Doplň název místa", lat: null, lon: null, task: "Jsem plná děr, a přesto dokážu udržet vodu. Co jsem?", answer: "houba", hint: "Roste v lese a používá se také v kuchyni." },
  { title: "Cíl výpravy", place: "Doplň název místa", lat: null, lon: null, task: "Co oběhne celý svět, ale zůstává stále v jednom rohu?", answer: "postovni znamka", hint: "Najdeš ji na obálce dopisu." }
];

const RADIUS_METERS = 60;
const STORAGE_KEY = "stopar-progress-v1";
const stopsElement = document.querySelector("#stops");
const progressCount = document.querySelector("#progress-count");
const progressFill = document.querySelector("#progress-fill");
const toast = document.querySelector("#toast");
let toastTimer;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length === STOPS.length) return saved.map(Boolean);
  } catch { /* Při nedostupném úložišti začne hra od začátku. */ }
  return STOPS.map(() => false);
}
let completed = loadProgress();

function normalize(value) {
  return value.trim().toLocaleLowerCase("cs-CZ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ");
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3600);
}
function isConfigured(stop) {
  return Number.isFinite(stop.lat) && Number.isFinite(stop.lon) && stop.lat >= -90 && stop.lat <= 90 && stop.lon >= -180 && stop.lon <= 180;
}
function distanceMeters(aLat, aLon, bLat, bLon) {
  const rad = value => value * Math.PI / 180;
  const dLat = rad(bLat - aLat), dLon = rad(bLon - aLon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(completed)); }
  catch { showToast("Postup se nepodařilo uložit. Zkus povolit úložiště prohlížeče."); }
}
function render() {
  const doneCount = completed.filter(Boolean).length;
  progressCount.textContent = `${doneCount} / ${STOPS.length}`;
  progressFill.style.width = `${doneCount / STOPS.length * 100}%`;
  const activeIndex = completed.findIndex(done => !done);
  const gameFinished = activeIndex === -1;

  stopsElement.innerHTML = "";
  if (gameFinished) {
    const finish = document.createElement("article");
    finish.className = "finish-card";
    finish.innerHTML = '<div class="finish-icon">✦</div><p class="eyebrow">VÝPRAVA DOKONČENA</p><h3>Skvělá práce!</h3><p>Prošel/prošla jsi všech šest stanovišť a vyřešil/a všechny úkoly.</p>';
    stopsElement.append(finish);
    return;
  }

  STOPS.forEach((stop, index) => {
    const done = completed[index];
    const locked = !done && index !== activeIndex;
    const card = document.createElement("article");
    card.className = `stop-card${done ? " is-done" : ""}${locked ? " is-locked" : ""}`;
    card.dataset.index = index;
    const number = String(index + 1).padStart(2, "0");
    const status = done ? "Splněno" : locked ? "Zamčeno" : "Aktuální bod";
    card.innerHTML = `
      <div class="stop-marker ${done ? "marker-done" : ""}">${done ? "✓" : number}</div>
      <div class="stop-content">
        <div class="stop-topline"><span class="stop-status">${status}</span>${!locked && !done ? '<span class="active-pulse"></span>' : ""}</div>
        <h3>${escapeHTML(stop.title)}</h3>
        <p class="place-line"><span aria-hidden="true">⌖</span> ${escapeHTML(locked ? "Odemkne se po předchozím bodu" : stop.place)}</p>
        ${!locked && !done ? `
          <div class="task-box"><p class="task-label">ÚKOL / HÁDANKA</p><p class="task-text">${escapeHTML(stop.task)}</p>
            <button type="button" class="hint-button" data-action="hint">Potřebuješ nápovědu?</button>
            <p class="hint-text" hidden>${escapeHTML(stop.hint)}</p>
            <form class="answer-form" data-action="answer"><label class="sr-only" for="answer-${index}">Tvoje odpověď</label><input id="answer-${index}" name="answer" autocomplete="off" placeholder="Napiš odpověď…" required><button class="submit-button" type="submit" aria-label="Odeslat odpověď">→</button></form>
            <button type="button" class="location-button" data-action="location"><span aria-hidden="true">⌖</span> <span>Ověřit polohu</span></button>
            <p class="location-note">${isConfigured(stop) ? `Musíš být do ${RADIUS_METERS} m od stanoviště.` : "Ukázkový režim: před spuštěním doplň souřadnice v app.js."}</p>
          </div>` : ""}
      </div>
      <div class="card-chevron" aria-hidden="true">${done ? "✓" : locked ? "⌑" : "↗"}</div>`;
    stopsElement.append(card);
  });
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function completeStop(index) {
  completed[index] = true;
  persist();
  render();
  showToast(index === STOPS.length - 1 ? "Výprava dokončena! Výborně!" : "Splněno! Odemkl se ti další bod.");
  document.querySelector(".stop-card:not(.is-done):not(.is-locked)")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

stopsElement.addEventListener("submit", event => {
  if (!event.target.matches("[data-action='answer']")) return;
  event.preventDefault();
  const card = event.target.closest(".stop-card");
  const index = Number(card.dataset.index);
  const answer = normalize(new FormData(event.target).get("answer"));
  if (answer === normalize(STOPS[index].answer)) completeStop(index);
  else showToast("To není ono. Zkus to znovu, nebo si zobraz nápovědu.");
});
stopsElement.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const card = button.closest(".stop-card");
  const index = Number(card.dataset.index);
  if (button.dataset.action === "hint") {
    const hint = card.querySelector(".hint-text");
    hint.hidden = !hint.hidden;
    button.textContent = hint.hidden ? "Potřebuješ nápovědu?" : "Skrýt nápovědu";
  }
  if (button.dataset.action === "location") checkLocation(index, button);
});
function checkLocation(index, button) {
  const stop = STOPS[index];
  if (!isConfigured(stop)) {
    showToast("GPS zatím není nastavené. Doplň souřadnice stanoviště do seznamu STOPS v souboru app.js.");
    return;
  }
  if (!navigator.geolocation) {
    showToast("Tento prohlížeč nepodporuje zjištění polohy.");
    return;
  }
  button.disabled = true;
  button.querySelector("span:last-child").textContent = "Zjišťuji polohu…";
  navigator.geolocation.getCurrentPosition(position => {
    button.disabled = false;
    button.querySelector("span:last-child").textContent = "Ověřit polohu";
    const distance = distanceMeters(position.coords.latitude, position.coords.longitude, stop.lat, stop.lon);
    if (distance <= RADIUS_METERS) {
      cardLocationReady(index);
      showToast("Jsi na správném místě. Teď vyřeš hádanku!");
    } else {
      showToast(`Ještě jsi asi ${Math.round(distance)} m od stanoviště. Zkus to znovu, až budeš blíž.`);
    }
  }, error => {
    button.disabled = false;
    button.querySelector("span:last-child").textContent = "Ověřit polohu";
    const messages = { 1: "Povol přístup k poloze v nastavení prohlížeče.", 2: "Poloha není dostupná. Zkontroluj GPS signál.", 3: "Zjištění polohy trvalo příliš dlouho. Zkus to znovu." };
    showToast(messages[error.code] || "Polohu se nepodařilo zjistit.");
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
}
function cardLocationReady(index) {
  const card = document.querySelector(`.stop-card[data-index="${index}"]`);
  card?.classList.add("at-location");
}
document.querySelector("#reset-button").addEventListener("click", () => {
  if (!window.confirm("Opravdu chceš začít hru znovu? Tvůj dosavadní postup se smaže.")) return;
  completed = STOPS.map(() => false);
  persist();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast("Hra začíná znovu. Hodně štěstí!");
});
render();
