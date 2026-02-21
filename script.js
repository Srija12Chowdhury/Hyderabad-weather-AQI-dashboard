const apiKey = "3361667dbc5ed829395a8c1ed854efb6";  // Keep your real key

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim() || "Hyderabad";
  getWeather(city);
});

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

async function getWeather(city) {
  try {
    // Step 1: Get current weather (includes lat/lon)
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&units=metric&appid=${apiKey}`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    if (weatherData.cod !== 200) throw new Error(weatherData.message);

    // Fill weather UI
    document.getElementById("cityName").textContent = weatherData.name;
    document.getElementById("date").textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });
    document.getElementById("temp").textContent = Math.round(weatherData.main.temp);
    document.getElementById("description").textContent = weatherData.weather[0].description;
    document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`;

    // Extract lat/lon for AQI call
    const lat = weatherData.coord.lat;
    const lon = weatherData.coord.lon;

    // Step 2: Get Air Pollution data
    const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
    const aqiRes = await fetch(aqiUrl);
    const aqiData = await aqiRes.json();

    let aqiDisplay = "AQI loading...";
    let alertText = "";
    let colorClass = "text-gray-600";

    if (aqiData.list && aqiData.list.length > 0) {
      const aqi = aqiData.list[0].main.aqi;  // 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
      const components = aqiData.list[0].components;

      // Map AQI to text & color
      const aqiLevels = {
        1: { text: "Good", color: "text-green-600", bg: "bg-green-100" },
        2: { text: "Fair", color: "text-lime-600", bg: "bg-lime-100" },
        3: { text: "Moderate", color: "text-yellow-600", bg: "bg-yellow-100" },
        4: { text: "Poor", color: "text-orange-600", bg: "bg-orange-100" },
        5: { text: "Very Poor", color: "text-red-600", bg: "bg-red-100" }
      };

      const level = aqiLevels[aqi] || { text: "Unknown", color: "text-gray-600", bg: "bg-gray-100" };

      aqiDisplay = `
        <span class="font-bold ${level.color}">${level.text} (AQI ${aqi})</span><br>
        PM2.5: ${Math.round(components.pm2_5)} µg/m³ | PM10: ${Math.round(components.pm10)} µg/m³
      `;

      // Simple health alert
      if (aqi >= 4) {
        alertText = "⚠️ Air quality is poor — sensitive groups should limit outdoor activity.";
      }
    }

    // Update UI
    document.getElementById("aqi").innerHTML = aqiDisplay;
    const alertDiv = document.getElementById("alert");
    if (alertText || weatherData.main.temp > 35) {
      alertDiv.textContent = alertText || "🔥 Heat Alert: Stay hydrated!";
      alertDiv.className = "mt-6 text-center text-xl font-bold text-red-600";  // reset + show
    } else {
      alertDiv.className = "hidden";
    }

    document.getElementById("weatherInfo").classList.remove("hidden");

  } catch (err) {
    alert("❌ Error: " + err.message);
  }
}

// Load Hyderabad by default
window.onload = () => getWeather("Hyderabad");