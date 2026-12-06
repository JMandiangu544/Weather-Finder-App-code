const apiKey = "11b7ab33200718243fc5c9156edd895e";

const searchBtn = document.getElementById("searchBtn");
const unitBtn = document.getElementById("unitBtn");
const cityInput = document.getElementById("cityInput");
const result = document.getElementById("weatherResult");

let units = "metric";

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", e => {
  if (e.key === "Enter") getWeather();
});

unitBtn.addEventListener("click", () => {
  units = units === "metric" ? "imperial" : "metric";
  unitBtn.textContent = units === "metric" ? "Switch to °F" : "Switch to °C";
  if (cityInput.value.trim()) getWeather();
});

const lastCity = localStorage.getItem("lastCity");
if (lastCity) {
  cityInput.value = lastCity;
  getWeather();
}

async function fetchJson(endpoint, city) {
  const url = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=${units}`;
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

async function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    result.textContent = "Please enter a city.";
    return;
  }

  result.innerHTML = '<div class="loader"></div>';

  try {
    const [current, forecast] = await Promise.all([
      fetchJson("weather", city),
      fetchJson("forecast", city)
    ]);

    localStorage.setItem("lastCity", city);
    showWeather(current, forecast);
    setBackground(current.weather[0].main);
  } catch (error) {
    result.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

function showWeather(data, forecast) {
  const symbol = units === "metric" ? "°C" : "°F";
  const speed = units === "metric" ? "m/s" : "mph";
  const icon = data.weather[0].icon;

  result.innerHTML = `
    <div class="fade-in">
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather icon" />
      <p class="city"><b>${data.name}, ${data.sys.country}</b></p>
      <p class="temp">${Math.round(data.main.temp)}${symbol}</p>
      <p class="desc">${data.weather[0].description}</p>
      <div class="details">
        <span>💧 ${data.main.humidity}%</span>
        <span>💨 ${data.wind.speed} ${speed}</span>
      </div>
      <h3 class="forecast-title">5-Day Forecast</h3>
      <div class="forecast">${buildForecast(forecast, symbol)}</div>
    </div>
  `;
}

function buildForecast(forecast, symbol) {
  const offset = forecast.city.timezone;
  const days = {};

  forecast.list.forEach(item => {
    const local = new Date((item.dt + offset) * 1000);
    const key = local.toISOString().slice(0, 10);
    const hour = local.getUTCHours();

    if (!days[key]) {
      days[key] = { date: local, min: item.main.temp_min, max: item.main.temp_max, icon: item.weather[0].icon, diff: Math.abs(hour - 12) };
    }
    const day = days[key];
    day.min = Math.min(day.min, item.main.temp_min);
    day.max = Math.max(day.max, item.main.temp_max);

    const diff = Math.abs(hour - 12);
    if (diff < day.diff) {
      day.diff = diff;
      day.icon = item.weather[0].icon;
    }
  });

  return Object.values(days)
    .slice(0, 5)
    .map((day, index) => {
      const name = index === 0
        ? "Today"
        : day.date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      return `
        <div class="day">
          <span class="day-name">${name}</span>
          <img src="https://openweathermap.org/img/wn/${day.icon}.png" alt="Forecast icon" />
          <span class="day-temp">${Math.round(day.max)}${symbol}</span>
          <span class="day-low">${Math.round(day.min)}${symbol}</span>
        </div>
      `;
    })
    .join("");
}

function setBackground(main) {
  const type = main.toLowerCase();
  const known = ["clear", "clouds", "rain", "drizzle", "thunderstorm", "snow"];
  document.body.className = known.includes(type) ? type : "default";
}