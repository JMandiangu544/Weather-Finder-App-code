const apiKey = "11b7ab33200718243fc5c9156edd895e";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const result = document.getElementById("weatherResult");

searchBtn.addEventListener("click", getWeather);

function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    result.textContent = "Please enter a city.";
    return;
  }

  result.textContent = "Loading...";

  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
  )
    .then(response => {
      if (!response.ok) {
        throw new Error("City not found");
      }
      return response.json();
    })
    .then(data => {
      result.innerHTML = `
        <p><b>${data.name}, ${data.sys.country}</b></p>
        <p>🌡 Temperature: ${data.main.temp} °C</p>
        <p>💧 Humidity: ${data.main.humidity}%</p>
        <p>🌥 Condition: ${data.weather[0].description}</p>
      `;
    })
    .catch(error => {
      result.textContent = error.message;
    });
}
