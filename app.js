const cities = {
  "بغداد": { lat: 33.3152, lon: 44.3661 },
  "البصرة": { lat: 30.5085, lon: 47.7804 },
  "النجف": { lat: 31.9980, lon: 44.3396 },
  "كربلاء": { lat: 32.6160, lon: 44.0249 },
  "ديالى": { lat: 33.7448, lon: 44.6397 }
};

const citySelect = document.getElementById("citySelect");
const prayerTimesContainer = document.getElementById("prayerTimes");
const nextPrayerName = document.getElementById("nextPrayerName");
const nextPrayerTime = document.getElementById("nextPrayerTime");
const countdownEl = document.getElementById("countdown");

const prayerMap = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء"
};

Object.keys(cities).forEach(city => {
  const option = document.createElement("option");
  option.value = city;
  option.textContent = city;
  citySelect.appendChild(option);
});

citySelect.value = localStorage.getItem("city") || "بغداد";

citySelect.addEventListener("change", () => {
  localStorage.setItem("city", citySelect.value);
  loadPrayerTimes();
});

async function loadPrayerTimes() {
  const city = citySelect.value;
  const { lat, lon } = cities[city];

  try {
    const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=4`);
    const data = await res.json();
    const timings = data.data.timings;

    localStorage.setItem("timings", JSON.stringify(timings));
    displayPrayerTimes(timings);
  } catch {
    const stored = localStorage.getItem("timings");
    if (stored) displayPrayerTimes(JSON.parse(stored));
  }
}

function displayPrayerTimes(timings) {
  prayerTimesContainer.innerHTML = "";

  const now = new Date();
  let nextPrayer = null;

  Object.keys(prayerMap).forEach(prayer => {
    const time = timings[prayer].split(" ")[0];
    const [h, m] = time.split(":");
    const prayerDate = new Date();
    prayerDate.setHours(h, m, 0);

    const card = document.createElement("div");
    card.className = "prayer-card";
    card.innerHTML = `<span>${prayerMap[prayer]}</span><span>${time}</span>`;

    if (!nextPrayer && prayerDate > now) {
      nextPrayer = { name: prayerMap[prayer], time, date: prayerDate };
      card.classList.add("active");
    }

    prayerTimesContainer.appendChild(card);
  });

  if (nextPrayer) {
    nextPrayerName.textContent = nextPrayer.name;
    nextPrayerTime.textContent = nextPrayer.time;
    startCountdown(nextPrayer.date);
  }
}

function startCountdown(target) {
  setInterval(() => {
    const now = new Date();
    const diff = target - now;

    if (diff <= 0) return;

    const h = Math.floor(diff / 1000 / 60 / 60);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);

    countdownEl.textContent =
      `${h.toString().padStart(2,"0")}:` +
      `${m.toString().padStart(2,"0")}:` +
      `${s.toString().padStart(2,"0")}`;
  }, 1000);
}

loadPrayerTimes();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js');
}