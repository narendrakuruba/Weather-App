const $ = (id) => document.getElementById(id);

const codes = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Rime fog", 51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain", 71: "Light snow", 73: "Snow",
  75: "Heavy snow", 80: "Rain showers", 81: "Rain showers", 82: "Violent showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Severe thunderstorm"
};

async function getWeather(city) {
  $("error").textContent = "";
  try {
    const geo = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    ).then(r => r.json());

    if (!geo.results) throw new Error("City not found");
    const { latitude, longitude, name, country } = geo.results[0];

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
    const data = await fetch(url).then(r => r.json());

    render(name, country, data);
  } catch (e) {
    $("result").hidden = true;
    $("error").textContent = e.message || "Something went wrong";
  }
}

function render(name, country, data) {
  const c = data.current;
  $("place").textContent = `${name}, ${country}`;
  $("temp").textContent = `${Math.round(c.temperature_2m)}°C`;
  $("desc").textContent = codes[c.weather_code] || "Unknown";
  $("extra").textContent = `Humidity ${c.relative_humidity_2m}% · Wind ${c.wind_speed_10m} km/h`;

  $("forecast").innerHTML = data.daily.time.map((d, i) => `
    <div>
      <strong>${new Date(d).toLocaleDateString("en", { weekday: "short" })}</strong><br>
      ${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°
    </div>`).join("");

  $("result").hidden = false;
}

$("btn").addEventListener("click", () => getWeather($("city").value.trim()));
$("city").addEventListener("keydown", (e) => { if (e.key === "Enter") $("btn").click(); });
getWeather("Vijayawada"); // default city