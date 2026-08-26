// src/app.js

const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const resultEl = document.getElementById('result');
const currentEl = document.getElementById('current');
const forecastEl = document.getElementById('forecast');
const errorEl = document.getElementById('error');

searchBtn.addEventListener('click', () => {
  const q = cityInput.value.trim();
  if (!q) return showError('Please enter a city name.');
  searchCity(q);
});

cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
  resultEl.classList.add('hidden');
}

function clearError() {
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

async function searchCity(name) {
  clearError();
  try {
    // Geocoding (Open-Meteo)
    const geoResp = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5`);
    if (!geoResp.ok) throw new Error('Geocoding request failed');
    const geo = await geoResp.json();
    if (!geo.results || geo.results.length === 0) {
      return showError('No location found. Try a different query.');
    }

    const place = geo.results[0];
    const lat = place.latitude;
    const lon = place.longitude;

    // Weather (current + daily)
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
    const wResp = await fetch(weatherUrl);
    if (!wResp.ok) throw new Error('Weather request failed');
    const data = await wResp.json();

    renderResult(place, data);
  } catch (err) {
    console.error(err);
    showError('An error occurred while fetching data. See console for details.');
  }
}

function renderResult(place, data) {
  resultEl.classList.remove('hidden');
  clearError();

  // Current weather
  const cw = data.current_weather;
  const locName = `${place.name}${place.admin1 ? ', ' + place.admin1 : ''}${place.country ? ', ' + place.country : ''}`;
  currentEl.innerHTML = `
    <div>
      <div class="location">${escapeHtml(locName)}</div>
      <div class="desc">${weatherCodeToText(cw.weathercode)} ${weatherCodeToEmoji(cw.weathercode)}</div>
    </div>
    <div class="temp">${Math.round(cw.temperature)}°C</div>
  `;

  // Forecast
  forecastEl.innerHTML = '';
  const days = data.daily.time;
  for (let i = 0; i < days.length; i++) {
    const day = days[i];
    const max = data.daily.temperature_2m_max[i];
    const min = data.daily.temperature_2m_min[i];
    const code = data.daily.weathercode[i];

    const dayEl = document.createElement('div');
    dayEl.className = 'day';
    dayEl.innerHTML = `
      <div class="d">${day}</div>
      <div class="emoji">${weatherCodeToEmoji(code)}</div>
      <div class="t">${Math.round(max)}° / ${Math.round(min)}°</div>
      <div class="w">${weatherCodeToText(code)}</div>
    `;
    forecastEl.appendChild(dayEl);
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>\"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));
}

// Minimal mapping of Open-Meteo weather codes to text & emoji
function weatherCodeToText(code) {
  // see https://open-meteo.com/en/docs
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  };
  return map[code] || 'Unknown';
}

function weatherCodeToEmoji(code) {
  if (code === 0) return '☀️';
  if (code === 1 || code === 2) return '🌤️';
  if (code === 3) return '☁️';
  if ([45,48].includes(code)) return '🌫️';
  if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return '🌧️';
  if ([71,73,75,77,85,86].includes(code)) return '🌨️';
  if ([95,96,99].includes(code)) return '⛈️';
  return '❓';
}
