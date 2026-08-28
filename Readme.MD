# 🌤 Clima — Weather App

App del clima que muestra las condiciones actuales de cualquier ciudad del mundo. Construida con HTML semántico, CSS (BEM + mobile-first) y JavaScript vanilla sin dependencias.

**[Ver demo en vivo](https://aemete8.github.io/App-clima/)** · **[Ver código](https://github.com/Aemete8/App-clima)**

---

## Vista previa

```
┌─────────────────────────────────────────┐
│  ☁ Clima   [  🔍 Bogotá...  ] [Buscar]  │  [°C] [°F]
└─────────────────────────────────────────┘

              Bogotá, CO
                        🌤  Cielo despejado
              14°C
              Sensación térmica: 12°C

    💧 Humedad   💨 Viento    👁 Visibilidad
       82%        13 km/h        10 km
```

---

## Funcionalidades

- Búsqueda de cualquier ciudad del mundo por nombre
- Temperatura actual y sensación térmica
- Condición climática con ícono representativo
- Humedad, velocidad del viento y visibilidad
- Toggle entre Celsius y Fahrenheit (conversión en frontend, sin nuevo fetch)
- Última ciudad buscada guardada en `localStorage` — carga automáticamente al volver
- Tema de color adaptativo según la condición climática (lluvia, sol, nubes, nieve, niebla)
- Cuatro estados visuales: bienvenida, carga, resultados y error
- Manejo de errores: ciudad no encontrada, input vacío, error de red, API key inválida
- Diseño responsive (mobile-first)
- Accesible: navegación por teclado, `aria-live`, `aria-pressed`, `prefers-reduced-motion`

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Estructura | HTML5 semántico |
| Estilos | CSS3 — BEM + Custom Properties + Mobile-first |
| Lógica | JavaScript vanilla (ES2020+) |
| Datos | [OpenWeatherMap API](https://openweathermap.org/api) |
| Fuente | [Inter](https://fonts.google.com/specimen/Inter) — Google Fonts |
| Deploy | GitHub Pages |

---

## Correrlo localmente

### 1. Clona el repositorio

```bash
git clone https://github.com/Aemete8/App-clima.git
cd App-clima
```

### 2. Obtén tu API key de OpenWeatherMap

1. Crea una cuenta gratuita en [openweathermap.org](https://openweathermap.org/appid)
2. Ve a **API keys** en tu perfil
3. Copia la key generada por defecto
4. Espera entre 10 y 60 minutos para que se active — es normal

> La cuenta gratuita incluye 60 llamadas/minuto al endpoint de clima actual.

### 3. Agrega tu API key

Abre `js/app.js` y reemplaza el placeholder en la primera línea:

```js
// ⚠️ Reemplaza con tu propia API key de OpenWeatherMap
const API_KEY = 'TU_API_KEY_AQUÍ';
```

### 4. Abre el proyecto

```bash
# Opción A: extensión Live Server de VS Code → clic en "Go Live"

# Opción B: servidor local con Node
npx serve .
```

> Usar un servidor local evita posibles restricciones de CORS al abrir el archivo directamente con `file://`.

---

## Estructura del proyecto

```
App-clima/
├── index.html        # Estructura semántica y cuatro estados del DOM
├── css/
│   └── styles.css    # Estilos BEM, mobile-first, temas de clima
├── js/
│   └── app.js        # Lógica: fetch, estado, DOM, localStorage
├── JS-GUIDE.md       # Guía de desarrollo del JavaScript (paso a paso)
├── .gitignore
└── README.md
```

---

## Arquitectura del JS

El código está organizado en capas con responsabilidades claras:

| Función | Responsabilidad |
|---------|----------------|
| `fetchWeather(city)` | Llamada a la API y manejo de errores HTTP |
| `renderData(data)` | Actualiza el DOM con los datos del clima |
| `updateState(data)` | Guarda las temperaturas en el estado global |
| `renderTemperature()` | Convierte y muestra la temperatura según la unidad activa |
| `applyTheme(id)` | Cambia el tema de color según la condición climática |
| `setUnit(unit)` | Alterna entre °C y °F sin nuevo fetch |
| `showState(estado)` | Controla qué estado visual es visible |
| `init()` | Registra listeners y decide el estado inicial |

---

## Notas de la API

Endpoint utilizado:

```
GET https://api.openweathermap.org/data/2.5/weather?q={ciudad}&appid={key}&units=metric&lang=es
```

Conversiones aplicadas en el frontend:

| Dato | Unidad API | Conversión | Unidad mostrada |
|------|-----------|------------|-----------------|
| Viento | m/s | × 3.6 | km/h |
| Visibilidad | metros | ÷ 1000 | km |
| Temperatura | °C | (°C × 9/5) + 32 | °F (opcional) |

---

## Seguridad de la API key

> ⚠️ En proyectos de frontend puro, la API key es visible en el código del cliente. No hay forma de ocultarla sin un backend.

Para uso en portfolio esto es aceptable. Si en el futuro se agrega un backend, las llamadas a la API deberían moverse al servidor.

---

## Autor

**Aemete** · [GitHub](https://github.com/Aemete8)