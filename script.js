const input = document.getElementById("searchInput");
const card = document.getElementById("weatherCard");
const errorDiv = document.getElementById("error");
const loader = document.getElementById("loader");
const suggestions = document.getElementById("suggestions");

let debounceTimer;

// 🔍 REAL AUTOCOMPLETE (API)
input.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
        const query = input.value.trim();

        if (!query) {
            suggestions.innerHTML = "";
            return;
        }

        try {
            const res = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=5`
            );

            const data = await res.json();
            suggestions.innerHTML = "";

            if (!data.results) return;

            data.results.forEach(city => {
                const li = document.createElement("li");
                li.textContent = `${city.name}, ${city.country}`;

                li.onclick = () => {
                    input.value = city.name;
                    suggestions.innerHTML = "";
                    fetchWeather(city.name);
                };

                suggestions.appendChild(li);
            });

        } catch {
            suggestions.innerHTML = "";
        }
    }, 400);
});

// close suggestions
document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-box")) {
        suggestions.innerHTML = "";
    }
});

// 🔎 SEARCH
document.getElementById("searchBtn").onclick = () => {
    const city = input.value.trim();
    if (!city) return;
    fetchWeather(city);
};

// 📍 LOCATION
document.getElementById("locBtn").onclick = () => {
    navigator.geolocation.getCurrentPosition(pos => {
        fetchCoords(pos.coords.latitude, pos.coords.longitude);
    });
};

// AUTO LOAD LOCATION
window.onload = () => {
    navigator.geolocation.getCurrentPosition(pos => {
        fetchCoords(pos.coords.latitude, pos.coords.longitude);
    });
};

// 🌦 FETCH WEATHER
function fetchWeather(city) {
    showLoader();
    fetch(`https://wttr.in/${city}?format=j1`)
        .then(res => res.json())
        .then(data => display(data, city))
        .catch(() => showError());
}

function fetchCoords(lat, lon) {
    showLoader();
    fetch(`https://wttr.in/${lat},${lon}?format=j1`)
        .then(res => res.json())
        .then(data => display(data, "Your Location"))
        .catch(() => showError());
}

// 🎯 DISPLAY
function display(data, cityName) {
    loader.classList.add("hidden");
    card.classList.remove("hidden");
    errorDiv.classList.add("hidden");

    const current = data.current_condition[0];

    document.getElementById("city").textContent = cityName;
    document.getElementById("temp").textContent = current.temp_C + "°C";
    document.getElementById("desc").textContent = current.weatherDesc[0].value;

    document.getElementById("humidity").textContent = current.humidity + "%";
    document.getElementById("wind").textContent = current.windspeedKmph + " km/h";
    document.getElementById("feels").textContent = current.FeelsLikeC + "°C";
    document.getElementById("pressure").textContent = current.pressure + " hPa";

    document.getElementById("icon").src = current.weatherIconUrl[0].value;

    document.getElementById("time").textContent =
        "Updated: " + new Date().toLocaleTimeString();
}

// UI STATES
function showLoader() {
    loader.classList.remove("hidden");
    card.classList.add("hidden");
    errorDiv.classList.add("hidden");
}

function showError() {
    loader.classList.add("hidden");
    errorDiv.textContent = "Error fetching weather";
    errorDiv.classList.remove("hidden");
}