const apiKey = "9722eb3c322f7a882834fcddb18ae709";


// Al cargar, intentar obtener ubicación automáticamente
window.onload = getLocation;

function getWeather() {
  const cityInput = document.getElementById("city");
  const city = cityInput.value.trim(); // Elimina espacios accidentales antes y después
  
  if (!city) return;

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=es`)
    .then(res => {
      if (!res.ok) {
        // Si el código es 401, es que la llave aún se está activando
        if (res.status === 401) {
          throw new Error("Activando llave...");
        }
        throw new Error("Ciudad no encontrada");
      }
      return res.json();
    })
    .then(data => {
      showWeather(data);
      getForecast(data.coord.lat, data.coord.lon);
    })
    .catch(err => {
      if (err.message === "Activando llave...") {
        alert("La base de datos de OpenWeather está activando tu cuenta. Intenta de nuevo en unos minutos.");
      } else {
        alert("No se encontró la ciudad. Intenta con un nombre más sencillo (ej: Londres).");
      }
      console.error(err);
    });
}

function showWeather(data) {
  const weatherDiv = document.getElementById("weather");
  const container = document.getElementById("main-container");
  weatherDiv.classList.remove("hidden");

  const mainWeather = data.weather[0].main;
  const colors = {
    Clear: "bg-gradient-to-br from-orange-400 to-red-500",
    Clouds: "bg-gradient-to-br from-blue-400 to-gray-500",
    Rain: "bg-gradient-to-br from-indigo-800 to-blue-900",
    Drizzle: "bg-gradient-to-br from-cyan-600 to-blue-800",
    Thunderstorm: "bg-gradient-to-br from-gray-800 to-black",
    Snow: "bg-gradient-to-br from-blue-100 to-blue-300 text-blue-900"
  };
  
  container.className = `min-h-screen transition-bg p-6 text-white ${colors[mainWeather] || "bg-blue-600"}`;

  weatherDiv.innerHTML = `
    <h2 class="text-2xl font-bold">${data.name}</h2>
    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png" class="mx-auto w-28">
    <h1 class="text-6xl font-black mb-1">${Math.round(data.main.temp)}°C</h1>
    <p class="text-lg capitalize mb-4 opacity-90">${data.weather[0].description}</p>
    <div class="flex justify-around border-t border-white/20 pt-4 text-sm">
        <div><p class="opacity-70">Humedad</p><p class="font-bold">${data.main.humidity}%</p></div>
        <div><p class="opacity-70">Viento</p><p class="font-bold">${data.wind.speed} m/s</p></div>
    </div>
  `;

  generateAISuggestion(data.main.temp, mainWeather.toLowerCase(), data.main.humidity);
}

function generateAISuggestion(temp, condition, humidity) {
    const aiDiv = document.getElementById("ai-suggestion");
    const aiText = document.getElementById("ai-text");
    aiDiv.classList.remove("hidden");

    let advice = "";
    if (temp > 28) {
        advice = "¡Calor intenso! Usa ropa ligera, bloqueador y bebe mucha agua.";
    } else if (temp > 18) {
        advice = "Clima perfecto. Una playera y jeans están bien para hoy.";
    } else if (temp > 10) {
        advice = "Está fresco. Te recomiendo usar una sudadera o chamarra ligera.";
    } else {
        advice = "Mucho frío. Abrígate bien con chamarra gruesa y bufanda.";
    }

    if (condition.includes("rain") || condition.includes("drizzle") || condition.includes("thunderstorm")) {
        advice += " 🌧️ No olvides tu paraguas, hay lluvia cerca.";
    }
    aiText.innerText = advice;
}

function getForecast(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=es`)
    .then(res => res.json())
    .then(data => {
      const forecastDiv = document.getElementById("forecast");
      document.getElementById("forecast-section").classList.remove("hidden");
      forecastDiv.innerHTML = "";

      const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

      daily.forEach(day => {
        const fecha = new Date(day.dt * 1000);
        const opciones = { weekday: 'short' };
        forecastDiv.innerHTML += `
          <div class="glass min-w-[90px] p-3 rounded-2xl text-center shadow-lg border border-white/10">
            <p class="text-[10px] font-bold uppercase opacity-80">${fecha.toLocaleDateString('es-ES', opciones)}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" class="mx-auto w-10">
            <p class="text-lg font-black">${Math.round(day.main.temp)}°</p>
          </div>
        `;
      });
    });
}

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric&lang=es`)
        .then(res => res.json())
        .then(data => {
          showWeather(data);
          getForecast(latitude, longitude);
        });
    }, (error) => {
        console.log("Esperando entrada manual o activación de GPS.");
    });
  }
}