// Function to get weather icon based on condition
function getWeatherIcon(condition) {
    const icons = {
        'Sunny': '☀️',
        'Hot & Sunny': '🌞',
        'Partly Cloudy': '⛅',
        'Cloudy': '☁️',
        'Rainy': '🌧️',
        'Light Rain': '🌦️',
        'Heavy Rain': '🌧️',
        'Thunderstorms': '⛈️',
        'Humid & Sunny': '🌤️',
        'Humid & Partly Cloudy': '⛅',
        'Clear Sky': '☀️',
        'Hot & Humid': '🌡️',
        'Snow': '❄️',
        'Light Snow': '🌨️',
        'Heavy Snow': '❄️',
        'Snow Flurries': '🌨️'
    };
    return icons[condition] || '🌤️';
}

// Coordinates for live open-meteo queries (supported cities)
const cityCoordinates = {
    'london': { lat: 51.5074, lon: -0.1278 },
    'new york': { lat: 40.7128, lon: -74.0060 },
    'tokyo': { lat: 35.6762, lon: 139.6503 },
    'paris': { lat: 48.8566, lon: 2.3522 },
    'dubai': { lat: 25.2048, lon: 55.2708 },
    'sydney': { lat: -33.8688, lon: 151.2093 },
    'toronto': { lat: 43.6511, lon: -79.347015 },
    'singapore': { lat: 1.3521, lon: 103.8198 },
    'berlin': { lat: 52.5200, lon: 13.4050 },
    'mumbai': { lat: 19.0760, lon: 72.8777 },
    'los angeles': { lat: 34.0522, lon: -118.2437 }
};

let useLiveData = false; // start with mock data
let currentCity = 'london';

function getLiveForecastUrl(city) {
    return `https://weather.com/weather/today/l/${encodeURIComponent(city)}`;
}

async function fetchLiveWeather(city) {
    const coords = cityCoordinates[city];
    if (!coords) {
        return;
    }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&hourly=relativehumidity_2m,pressure_msl,visibility&timezone=auto`;
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network error');
        const d = await response.json();
        if (d.current_weather) {
            const cw = d.current_weather;
            document.getElementById('temperature').textContent = `${cw.temperature.toFixed(0)}°C`;
            document.getElementById('windSpeed').textContent = `${cw.windspeed.toFixed(1)}`;
            document.getElementById('pressure').textContent = d.hourly && d.hourly.pressure_msl ? d.hourly.pressure_msl[0].toFixed(0) : '';
            document.getElementById('humidity').textContent = d.hourly && d.hourly.relativehumidity_2m ? d.hourly.relativehumidity_2m[0].toFixed(0) : '';
            document.getElementById('visibility').textContent = d.hourly && d.hourly.visibility ? (d.hourly.visibility[0] / 1000).toFixed(1) : '';
            document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString();
        }
    } catch (err) {
        console.warn('Live weather update failed:', err);
    }
}

function searchWeather(city) {
    const data = weatherData[city];
    currentCity = city;
    if (data) {
        displayWeather(data);
        document.getElementById('error').classList.remove('show');
        document.getElementById('cityInput').value = '';
        if (useLiveData) {
            fetchLiveWeather(city);
        }
    } else {
        showError(`City "${city}" not found. Try: London, New York, Tokyo, Paris, Dubai, Sydney, Toronto, Singapore, Berlin, Mumbai, or Los Angeles`);
    }
}

function searchCity(cityName) {
    document.getElementById('cityInput').value = cityName;
    searchWeather(cityName.toLowerCase());
}

function displayWeather(data) {
    document.getElementById('cityName').textContent = data.city;
    document.getElementById('temperature').textContent = data.temp + '°C';
    document.getElementById('description').textContent = data.description;
    document.getElementById('humidity').textContent = data.humidity;
    document.getElementById('windSpeed').textContent = data.windSpeed;
    document.getElementById('pressure').textContent = data.pressure;
    document.getElementById('highTemp').textContent = data.highTemp + '°';
    document.getElementById('lowTemp').textContent = data.lowTemp + '°';
    document.getElementById('uvIndex').textContent = data.uvIndex;
    document.getElementById('visibility').textContent = data.visibility;
    document.getElementById('sunrise').textContent = data.sunrise;
    document.getElementById('sunset').textContent = data.sunset;

    const now = new Date();
    document.getElementById('lastUpdated').textContent = now.toLocaleTimeString();

    const forecastGrid = document.getElementById('forecastGrid');
    forecastGrid.innerHTML = '';

    data.forecast.forEach(forecast => {
        const colDiv = document.createElement('div');
        colDiv.className = 'col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2';

        const cardDiv = document.createElement('div');
        cardDiv.className = 'forecast-card text-center';

        const icon = getWeatherIcon(forecast.condition);

        cardDiv.innerHTML = `
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-day">${forecast.day}</div>
            <div class="forecast-temp">${forecast.temp}<span class="temp-unit">°C</span></div>
            <div class="forecast-condition">${forecast.condition}</div>
            <div class="forecast-high-low">
                <div class="forecast-high">${forecast.high}°</div>
                <div class="forecast-low">${forecast.low}°</div>
            </div>
        `;

        colDiv.appendChild(cardDiv);
        forecastGrid.appendChild(colDiv);
    });

    document.getElementById('weatherSection').classList.add('show');

    const link = document.getElementById('realForecastLink');
    link.href = getLiveForecastUrl(data.city);
    link.textContent = `Open live official forecast for ${data.city}`;
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
    document.getElementById('weatherSection').classList.remove('show');
}

function initApp() {
    const form = document.getElementById('weatherForm');
    const toggleBtn = document.getElementById('toggleDataBtn');

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const city = document.getElementById('cityInput').value.toLowerCase().trim();
        searchWeather(city);
    });

    toggleBtn.addEventListener('click', function () {
        useLiveData = !useLiveData;
        toggleBtn.textContent = useLiveData ? 'Use mock data' : 'Use live data';
        if (currentCity) {
            searchWeather(currentCity);
        }
    });

    searchWeather('london');
}

document.addEventListener('DOMContentLoaded', initApp);