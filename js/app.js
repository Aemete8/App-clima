/**
 * @fileoverview Lógica principal de la Weather App.
 * Consulta el clima actual de cualquier ciudad usando la API de OpenWeatherMap.
 * Gestiona cuatro estados visuales: inicial, carga, resultados y error.
 *
 * @author Tu nombre
 * @version 1.0.0
 */

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURACIÓN
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Clave de autenticación para la API de OpenWeatherMap.
 * Reemplaza este valor con tu propia key obtenida en openweathermap.org
 *
 * @constant {string}
 */
const API_KEY = "08478a4a473e1c7d1b71d01fcf3f0b73";

/**
 * Construye la URL del endpoint de clima actual con los parámetros necesarios.
 *
 * @param {string} city - Nombre de la ciudad a consultar.
 * @returns {string} URL completa lista para usar en fetch.
 *
 * @example
 * getApiUrl("Bogotá")
 * // → "https://api.openweathermap.org/data/2.5/weather?q=Bogotá&appid=...&units=metric&lang=es"
 */
const getApiUrl = (city) =>
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=es`;

// ─────────────────────────────────────────────────────────────────────────────
// LOCAL STORAGE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Clave usada para guardar y recuperar la última ciudad en localStorage.
 *
 * @constant {string}
 */
const STORAGE_KEY = "weather_last_city";

// ─────────────────────────────────────────────────────────────────────────────
// SELECTORES DEL DOM
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Referencias a los elementos del DOM que la app manipula.
 * Centralizadas aquí para evitar querySelector dispersos por el código.
 *
 * @namespace
 * @property {HTMLBodyElement}      body           - El elemento <body>, usado para aplicar temas de clima.
 * @property {HTMLFormElement}      form           - Formulario de búsqueda.
 * @property {HTMLInputElement}     input          - Campo de texto donde el usuario escribe la ciudad.
 * @property {HTMLElement}          stateInitial   - Sección del estado de bienvenida.
 * @property {HTMLElement}          stateLoading   - Sección del estado de carga.
 * @property {HTMLElement}          stateResults   - Sección del estado de resultados.
 * @property {HTMLElement}          stateError     - Sección del estado de error.
 * @property {HTMLElement}          cityName       - Elemento donde se muestra "Ciudad, País".
 * @property {HTMLImageElement}     weatherIcon    - Ícono representativo del clima.
 * @property {HTMLElement}          conditionText  - Descripción textual del clima.
 * @property {HTMLElement}          tempValue      - Número grande de temperatura.
 * @property {HTMLElement}          tempUnit       - Unidad de temperatura (°C / °F).
 * @property {HTMLElement}          feelsLike      - Valor de sensación térmica.
 * @property {HTMLElement}          feelsUnit      - Unidad de sensación térmica.
 * @property {HTMLElement}          humidity       - Porcentaje de humedad.
 * @property {HTMLElement}          windSpeed      - Velocidad del viento en km/h.
 * @property {HTMLElement}          visibility     - Visibilidad en km.
 * @property {HTMLElement}          errorMessage   - Mensaje principal de error.
 * @property {HTMLElement}          errorHint      - Mensaje secundario de error.
 * @property {HTMLButtonElement}    btnCelsius     - Botón del toggle para Celsius.
 * @property {HTMLButtonElement}    btnFahrenheit  - Botón del toggle para Fahrenheit.
 */
const dom = {
    body: document.querySelector("#body"),
    form: document.querySelector("#search-form"),
    input: document.querySelector("#city-input"),
    // estados
    stateInitial: document.querySelector("#state-initial"),
    stateLoading: document.querySelector("#state-loading"),
    stateResults: document.querySelector("#state-results"),
    stateError: document.querySelector("#state-error"),
    // tarjeta principal
    cityName: document.querySelector("#city-name"),
    weatherIcon: document.querySelector("#weather-icon"),
    conditionText: document.querySelector("#condition-text"),
    tempValue: document.querySelector("#temp-value"),
    tempUnit: document.querySelector("#temp-unit"),
    feelsLike: document.querySelector("#feels-like-value"),
    feelsUnit: document.querySelector("#feels-like-unit"),
    // stats
    humidity: document.querySelector("#humidity"),
    windSpeed: document.querySelector("#wind-speed"),
    visibility: document.querySelector("#visibility"),
    // error
    errorMessage: document.querySelector("#error-message"),
    errorHint: document.querySelector("#error-hint"),
    // toggle
    btnCelsius: document.querySelector("#btn-celsius"),
    btnFahrenheit: document.querySelector("#btn-fahrenheit"),
};

/**
 * Mapa de nombres de estado a sus elementos del DOM correspondientes.
 * Usado por showState() para ocultar/mostrar secciones.
 *
 * @type {Object.<string, HTMLElement>}
 */
const states = {
    initial: dom.stateInitial,
    loading: dom.stateLoading,
    results: dom.stateResults,
    error: dom.stateError,
};

// ─────────────────────────────────────────────────────────────────────────────
// ESTADO DE LA APLICACIÓN
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Estado global de la app en memoria durante la sesión.
 * Actúa como fuente de verdad para los datos del clima activo.
 * Las temperaturas siempre se guardan en Celsius para poder
 * convertir a Fahrenheit sin perder el valor original.
 *
 * @type {Object}
 * @property {number|null} tempCelsius      - Temperatura actual en °C (cruda de la API).
 * @property {number|null} feelsLikeCelsius - Sensación térmica en °C (cruda de la API).
 * @property {string}      unit             - Unidad activa: "celsius" o "fahrenheit".
 * @property {string}      lastCity         - Última ciudad buscada exitosamente.
 */
const state = {
    tempCelsius: null,
    feelsLikeCelsius: null,
    unit: "celsius",
    lastCity: "",
};

/**
 *
 */
const ERROR_MESSAGES = {
    404: "Ciudad no encontrada",
    401: "API key inválida",
    default: "Error del servidor",
};

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIONES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Controla qué estado visual es visible en pantalla.
 * Oculta todos los estados y muestra únicamente el indicado.
 *
 * @param {("initial"|"loading"|"results"|"error")} estado - Nombre del estado a mostrar.
 * @returns {void}
 */
function showState(estado) {
    Object.values(states).forEach((el) => el.classList.add("hidden"));
    states[estado].classList.remove("hidden");
}

/**
 * Consulta el clima actual de una ciudad a la API de OpenWeatherMap.
 * Gestiona los estados de carga, éxito y error.
 * En caso de éxito, renderiza los datos y guarda la ciudad en localStorage.
 *
 * @async
 * @param {string} city - Nombre de la ciudad a consultar.
 * @returns {Promise<void>}
 *
 * @throws Muestra el estado de error si la respuesta no es ok o hay fallo de red.
 */
async function fetchWeather(city) {
    try {
        showState("loading");
        const response = await fetch(getApiUrl(city));

        if (!response.ok) {
            dom.errorHint.textContent =
                ERROR_MESSAGES[response.status] || ERROR_MESSAGES.default;
            showState("error");
            return;
        }

        const data = await response.json();
        renderData(data);
        saveLastCity(city);
        showState("results");
    } catch (error) {
        showState("error");
    }
}

/**
 * Actualiza el DOM con los datos del clima recibidos de la API.
 * Aplica conversiones de unidades (viento a km/h, visibilidad a km),
 * actualiza el estado global con las temperaturas, aplica el tema
 * de color según la condición climática y renderiza la temperatura.
 *
 * @param {Object} data                       - Objeto de respuesta de la API de OWM.
 * @param {string} data.name                  - Nombre de la ciudad.
 * @param {Object} data.sys                   - Datos del sistema.
 * @param {string} data.sys.country           - Código de país (ej: "CO").
 * @param {Object} data.main                  - Datos principales del clima.
 * @param {number} data.main.temp             - Temperatura actual en °C.
 * @param {number} data.main.feels_like       - Sensación térmica en °C.
 * @param {number} data.main.humidity         - Humedad relativa en %.
 * @param {Array}  data.weather               - Array de condiciones climáticas.
 * @param {string} data.weather[].description - Descripción textual del clima.
 * @param {string} data.weather[].icon        - Código del ícono de OWM.
 * @param {number} data.weather[].id          - ID numérico de la condición climática.
 * @param {Object} data.wind                  - Datos del viento.
 * @param {number} data.wind.speed            - Velocidad del viento en m/s.
 * @param {number} data.visibility            - Visibilidad en metros.
 * @returns {void}
 */
function renderData(data) {
    dom.cityName.textContent = `${data.name}, ${data.sys.country}`;
    dom.weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    dom.weatherIcon.alt = data.weather[0].description;
    dom.conditionText.textContent = `${data.weather[0].description}`;

    dom.humidity.textContent = `${data.main.humidity}%`;
    dom.windSpeed.textContent = `${(data.wind.speed * 3.6).toFixed(0)} km/h`;
    dom.visibility.textContent = `${(data.visibility / 1000).toFixed(0)} km`;

    updateState(data);
    applyTheme(data.weather[0].id);
    renderTemperature();
}

/**
 * Actualiza el estado global de la app con los datos crudos de la API.
 * Siempre guarda las temperaturas en Celsius como fuente de verdad.
 *
 * @param {Object} data                 - Objeto de respuesta de la API de OWM.
 * @param {Object} data.main            - Datos principales del clima.
 * @param {number} data.main.temp       - Temperatura actual en °C.
 * @param {number} data.main.feels_like - Sensación térmica en °C.
 * @returns {void}
 */
function updateState(data) {
    state.tempCelsius = data.main.temp;
    state.feelsLikeCelsius = data.main.feels_like;
}

/**
 * Actualiza los elementos de temperatura en el DOM según la unidad activa en state.unit.
 * Si la unidad es Fahrenheit, convierte desde el valor original en Celsius guardado en state.
 * Esta función NO modifica state.tempCelsius — solo lee el valor y convierte en una variable local.
 *
 * @returns {void}
 *
 * @example
 * // Con state.unit = "fahrenheit" y state.tempCelsius = 20:
 * renderTemperature();
 * // → dom.tempValue muestra "68", dom.tempUnit muestra "°F"
 */
function renderTemperature() {
    const isCelsius = state.unit === "celsius";

    const temp = isCelsius
        ? state.tempCelsius.toFixed(0)
        : ((state.tempCelsius * 9) / 5 + 32).toFixed(0);
    const feelLike = isCelsius
        ? state.feelsLikeCelsius.toFixed(0)
        : ((state.feelsLikeCelsius * 9) / 5 + 32).toFixed(0);
    const unit = isCelsius ? "°C" : "°F";

    dom.tempValue.textContent = temp;
    dom.tempUnit.textContent = unit;
    dom.feelsLike.textContent = feelLike;
    dom.feelsUnit.textContent = unit;
}

/**
 * Aplica una clase de tema al <body> según el ID de condición climática de OWM.
 * Elimina cualquier tema previo antes de aplicar el nuevo.
 *
 * Rangos de IDs de OWM:
 * - 2xx: Tormenta  → theme--rain
 * - 3xx: Llovizna  → theme--rain
 * - 5xx: Lluvia    → theme--rain
 * - 6xx: Nieve     → theme--snow
 * - 7xx: Atmósfera → theme--atmosphere
 * - 800: Despejado → theme--clear
 * - 80x: Nublado   → theme--clouds
 *
 * @param {number} weatherId - ID numérico de la condición climática (data.weather[0].id).
 * @returns {void}
 */
function applyTheme(weatherId) {
    dom.body.className = dom.body.className
        .split(" ")
        .filter((c) => !c.startsWith("theme--"))
        .join(" ");

    if (weatherId >= 200 && weatherId < 600) {
        dom.body.classList.add("theme--rain");
    } else if (weatherId >= 600 && weatherId < 700) {
        dom.body.classList.add("theme--snow");
    } else if (weatherId >= 700 && weatherId < 800) {
        dom.body.classList.add("theme--atmosphere");
    } else if (weatherId === 800) {
        dom.body.classList.add("theme--clear");
    } else if (weatherId > 800) {
        dom.body.classList.add("theme--clouds");
    }
}

/**
 * Guarda el nombre de la última ciudad buscada exitosamente en localStorage
 * y actualiza el estado global.
 *
 * @param {string} city - Nombre de la ciudad a guardar.
 * @returns {void}
 */
function saveLastCity(city) {
    state.lastCity = city;
    localStorage.setItem(STORAGE_KEY, city);
}

/**
 * Recupera la última ciudad guardada en localStorage.
 *
 * @returns {string|null} Nombre de la ciudad, o null si no hay ninguna guardada.
 */
function loadLastCity() {
    return localStorage.getItem(STORAGE_KEY);
}

/**
 * Cambia la unidad de temperatura activa y actualiza el toggle en el DOM.
 * No realiza ningún fetch — solo convierte los valores ya guardados en state.
 *
 * @param {("celsius"|"fahrenheit")} unit - Unidad a activar.
 * @returns {void}
 */
function setUnit(unit) {
    state.unit = unit;
    const isCelsius = unit === "celsius";

    dom.btnCelsius.classList.toggle("unit-toggle__btn--active", isCelsius);
    dom.btnFahrenheit.classList.toggle("unit-toggle__btn--active", !isCelsius);

    dom.btnCelsius.setAttribute("aria-pressed", String(isCelsius));
    dom.btnFahrenheit.setAttribute("aria-pressed", String(!isCelsius));

    renderTemperature();
}

// ─────────────────────────────────────────────────────────────────────────────
// INICIALIZACIÓN
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Inicializa la aplicación.
 * Registra todos los event listeners y decide el estado inicial:
 * si hay una ciudad guardada en localStorage la carga automáticamente,
 * de lo contrario muestra la pantalla de bienvenida.
 *
 * @returns {void}
 */
function init() {
    dom.btnFahrenheit.addEventListener("click", () => setUnit("fahrenheit"));
    dom.btnCelsius.addEventListener("click", () => setUnit("celsius"));

    dom.form.addEventListener("submit", (event) => {
        event.preventDefault();

        const textoInput = dom.input.value.trim();
        if (!textoInput) {
            showState("error");
            dom.errorHint.textContent =
                "Escribe un nombre de una ciudad válido";
            return;
        }

        showState("loading");
        fetchWeather(textoInput);
    });

    const lastCity = loadLastCity();
    if (lastCity) {
        fetchWeather(lastCity);
    } else {
        showState("initial");
    }
}

init();
