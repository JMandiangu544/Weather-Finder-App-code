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

function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    result.textContent = "Please enter a city.";
    return;
  }

  result.innerHTML = '<div class="loader"></div>';

  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=${units}`
  )
    .then(response => {
      if (!response.ok) {
        throw new Error("City not found. Try again.");
      }
      return response.json();
    })
    .then(data => {
      localStorage.setItem("lastCity", city);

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
        </div>
      `;

      setBackground(data.weather[0].main);
    })
    .catch(error => {
      result.innerHTML = `<p class="error">${error.message}</p>`;
    });
}

function setBackground(main) {
  const type = main.toLowerCase();
  const known = ["clear", "clouds", "rain", "drizzle", "thunderstorm", "snow"];
  document.body.className = known.includes(type) ? type : "default";
}