const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY"; // Get free key from openweathermap.org
const BASE    = "https://api.openweathermap.org/data/2.5";
let isCelsius = true;
let lastData  = null;

const cityInput   = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");
const errorMsg    = document.getElementById("errorMsg");
const forecast    = document.getElementById("forecast");

document.getElementById("searchBtn").addEventListener("click", () => fetchWeather(cityInput.value.trim()));
cityInput.addEventListener("keydown", e => e.key === "Enter" && fetchWeather(cityInput.value.trim()));
document.getElementById("geoBtn").addEventListener("click", getByLocation);
document.getElementById("themeToggle").addEventListener("click", toggleTheme);
document.getElementById("celsiusBtn").addEventListener("click", () => { isCelsius = true; updateUnit(); });
document.getElementById("fahrenheitBtn").addEventListener("click", () => { isCelsius = false; updateUnit(); });

async function fetchWeather(city) {
  if (!city) return;
  try {
    const res  = await fetch(`${BASE}/weather?q=${city}&appid=${API_KEY}&units=metric`);
    const data = await res.json();
    if (data.cod !== 200) throw new Error();
    lastData = data;
    showWeather(data);
    fetchForecast(data.coord.lat, data.coord.lon);
    errorMsg.classList.add("hidden");
  } catch { showError(); }
}

function showWeather(data) {
  const temp = isCelsius ? data.main.temp : (data.main.temp * 9/5 + 32);
  document.getElementById("cityName").textContent    = `${data.name}, ${data.sys.country}`;
  document.getElementById("weatherDesc").textContent = data.weather[0].description;
  document.getElementById("temp").textContent        = `${Math.round(temp)}°${isCelsius ? "C" : "F"}`;
  document.getElementById("humidity").textContent    = `${data.main.humidity}%`;
  document.getElementById("wind").textContent        = `${data.wind.speed} m/s`;
  document.getElementById("visibility").textContent  = `${(data.visibility / 1000).toFixed(1)} km`;
  weatherCard.classList.remove("hidden");
}

async function fetchForecast(lat, lon) {
  const res  = await fetch(`${BASE}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
  const data = await res.json();
  const daily = {};
  data.list.forEach(item => {
    const day = new Date(item.dt * 1000).toLocaleDateString("en", { weekday: "short" });
    if (!daily[day]) daily[day] = item;
  });
  forecast.innerHTML = Object.entries(daily).slice(0, 5).map(([day, item]) => {
    const t = isCelsius ? item.main.temp : (item.main.temp * 9/5 + 32);
    return `<div class="forecast-item"><div class="day">${day}</div><div>${item.weather[0].main}</div><div class="f-temp">${Math.round(t)}°</div></div>`;
  }).join("");
}

async function getByLocation() {
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude: lat, longitude: lon } = pos.coords;
    const res  = await fetch(`${BASE}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
    const data = await res.json();
    lastData = data;
    showWeather(data);
    fetchForecast(lat, lon);
  });
}

function updateUnit() {
  document.getElementById("celsiusBtn").classList.toggle("active", isCelsius);
  document.getElementById("fahrenheitBtn").classList.toggle("active", !isCelsius);
  if (lastData) showWeather(lastData);
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
  document.getElementById("themeToggle").textContent =
    document.body.classList.contains("dark") ? "☀️ Light Mode" : "🌙 Dark Mode";
}

function showError() {
  errorMsg.classList.remove("hidden");
  weatherCard.classList.add("hidden");
  forecast.innerHTML = "";
}
