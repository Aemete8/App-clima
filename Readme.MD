# 🌤 Clima — Weather App

App del clima que muestra las condiciones actuales de cualquier ciudad del mundo. Construida con HTML semántico, CSS (BEM + mobile-first) y JavaScript vanilla.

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
- Última ciudad buscada guardada en `localStorage`
- Tema de color adaptativo según la condición climática
- Manejo de errores: ciudad no encontrada, input vacío, error de red
- Diseño responsive (mobile-first)
- Accesible: navegación por teclado, `aria-live`, `aria-pressed`, motion reducido

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Estructura | HTML5 semántico |
| Estilos | CSS3 — BEM + Custom Properties + Mobile-first |
| Lógica | JavaScript vanilla (ES2020+) |
| Datos | [OpenWeatherMap API](https://openweathermap.org/api) |
| Fuente | [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts) |

---

## Cómo correrlo localmente

### 1. Clona el repositorio

```bash
git clone https://github.com/tu-usuario/weather-app.git
cd weather-app
```

### 2. Obtén tu API key de OpenWeatherMap

1. Crea una cuenta gratuita en [openweathermap.org](https://openweathermap.org/appid)
2. Ve a **API keys** en tu perfil
3. Copia la key generada por defecto (o crea una nueva)
4. Espera entre 10 y 60 minutos para que la key se active — es normal

> La cuenta gratuita incluye 60 llamadas/minuto al endpoint de clima actual, más que suficiente para este proyecto.

### 3. Agrega tu API key

Abre `app.js` y reemplaza el placeholder en la primera línea:

```js
// ⚠️ Reemplaza con tu propia API key de OpenWeatherMap
const API_KEY = 'TU_API_KEY_AQUÍ';
```

### 4. Abre el proyecto

Como es un proyecto de archivos estáticos, puedes abrirlo directamente en el browser:

```bash
# Opción A: abrir el archivo directamente
open index.html

# Opción B (recomendada): servidor local con VS Code
# Instala la extensión "Live Server" y haz clic en "Go Live"

# Opción C: servidor local con Node
npx serve .
```

> **¿Por qué un servidor local?** `fetch` tiene restricciones cuando el archivo se abre con `file://`. Un servidor local evita posibles problemas de CORS.

---

## Estructura del proyecto

```
weather-app/
├── index.html       # Estructura semántica y estados del DOM
├── styles.css       # Estilos BEM, mobile-first, temas de clima
├── app.js           # Lógica de la app (fetch, estado, DOM)
├── JS-GUIDE.md      # Guía de desarrollo del JavaScript
├── .gitignore
└── README.md
```

---

## Seguridad de la API key

> ⚠️ **La API key queda visible en el código del cliente** — esto es inevitable en proyectos de frontend puro sin backend.

Para un proyecto personal o de portfolio, las medidas razonables son:

- **No subas tu key a GitHub** (está en el código, no en `.env`, así que depende de ti)
- **Limita la key en OWM:** en tu panel de OpenWeatherMap puedes restringir el uso por dominio
- Si en el futuro agregas un backend, mueve las llamadas a la API al servidor y elimina la key del cliente

---

## Notas de la API

El endpoint usado es el de clima actual:

```
GET https://api.openweathermap.org/data/2.5/weather
  ?q={ciudad}
  &appid={API_KEY}
  &units=metric
  &lang=es
```

Parámetros:
- `units=metric` — temperaturas en °C, viento en m/s
- `lang=es` — descripciones del clima en español

Conversiones aplicadas en el frontend:
- Viento: `m/s × 3.6 = km/h`
- Visibilidad: `metros ÷ 1000 = km`
- Fahrenheit: `(°C × 9/5) + 32`

---

## Autor

Hecho como proyecto de práctica de desarrollo frontend.