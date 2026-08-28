# Guía de desarrollo · app.js

> Esta guía **no te da el código**. Te da el mapa.  
> Cada sección te dice **qué construir**, **por qué** existe esa pieza,  
> y **qué preguntas hacerte** antes de escribir.

---

## Flujo completo de la app

```
Usuario abre la app
        │
        ▼
┌───────────────────┐
│  ¿Hay ciudad en   │──── SÍ ──▶ buscarCiudad(ciudad)
│   localStorage?   │                    │
└───────────────────┘                    │
        │                               │
       NO                               │
        │                               │
        ▼                               │
  mostrarEstado('initial')              │
        │                               │
        ▼                               ▼
  Usuario escribe   ──── submit ──▶ validarInput()
  ciudad + Enter/btn                    │
                               ┌────────┴────────┐
                              vacío           tiene texto
                               │                  │
                               ▼                  ▼
                        avisar al          mostrarEstado('loading')
                        usuario                   │
                                                  ▼
                                          fetchClima(ciudad)
                                                  │
                                       ┌──────────┴──────────┐
                                      OK                   Error
                                       │                     │
                                       ▼                     ▼
                               guardarEnStorage()    mostrarEstado('error')
                               renderizarResultados()  + mensaje específico
                               aplicarTema()
                               mostrarEstado('results')
                                       │
                                       ▼
                              Usuario cambia °C/°F
                                       │
                                       ▼
                               convertirTemp()
                               (sin nuevo fetch)
```

---



## Paso 1 — Configuración inicial



### Qué hacer

Al inicio del archivo van tres bloques de código antes de cualquier función:

**1a. La API key** (variable suelta, bien comentada)  
**1b. Los selectores del DOM** — todos los elementos que vas a tocar, guardados en constantes  
**1c. El estado de la app** — un objeto que guarda los datos del clima actual y la unidad seleccionada

### Por qué importa

Si esparces `document.getElementById(...)` por todo el archivo, cuando el HTML cambie tendrás que buscar en 20 lugares. Centralizar los selectores al inicio es mantenimiento fácil.

El objeto de estado es clave: es la "fuente de verdad" de tu app. En lugar de leer el DOM para saber la temperatura actual, la lees del estado.

### Qué debes tener al terminar este paso

```js
const API_KEY = '...';

const dom = {
  form:         ...,
  input:        ...,
  // estados
  stateInitial: ...,
  stateLoading: ...,
  stateResults: ...,
  stateError:   ...,
  // tarjeta principal
  cityName:     ...,
  weatherIcon:  ...,
  conditionText:...,
  tempValue:    ...,
  tempUnit:     ...,
  feelsLike:    ...,
  feelsUnit:    ...,
  // stats
  humidity:     ...,
  windSpeed:    ...,
  visibility:   ...,
  // error
  errorMessage: ...,
  errorHint:    ...,
  // toggle
  btnCelsius:   ...,
  btnFahrenheit:...,
};

const state = {
  tempCelsius:       null,   // número crudo de la API, siempre en °C
  feelsLikeCelsius:  null,
  unit:              'celsius',
  lastCity:          '',
};
```

> 💡 **Pregunta clave antes de escribir:** ¿Por qué guardar `tempCelsius` en lugar de la temperatura en la unidad actual? Piénsalo: si guardas `23`, ¿cómo sabes si son °C o °F cuando el usuario cambia el toggle?

---



## Paso 2 — La función `mostrarEstado(estado)`



### Qué hacer

Una función que recibe un string (`'initial'`, `'loading'`, `'results'`, `'error'`) y:

1. Oculta **todos** los estados (añade `.hidden`)
2. Muestra solo el que corresponde (quita `.hidden`)



### Por qué importa

Esta función es el "interruptor de visibilidad" de toda la app. Si no la centralizas, terminas con `.hidden` esparcido por todo el código y es muy fácil que un estado quede visible cuando no debería.

### Pista de implementación

Puedes guardar los nodos en un objeto donde la clave sea el nombre del estado:

```js
const estados = {
  initial: dom.stateInitial,
  loading: dom.stateLoading,
  results: dom.stateResults,
  error:   dom.stateError,
};
```

Así puedes iterar sobre todos para ocultarlos, y luego mostrar solo el correcto.

> 💡 **Pregunta clave:** ¿Qué pasa si llamas `mostrarEstado('typo')`? ¿Cómo lo detectarías en desarrollo?

---



## Paso 3 — La función `fetchClima(ciudad)`



### Qué hacer

Una función `async` que:

1. Llama al endpoint de OWM con `fetch`
2. Si la respuesta no es ok, lanza un error con un mensaje según el status code
3. Si es ok, parsea el JSON y retorna los datos



### El endpoint

```
https://api.openweathermap.org/data/2.5/weather
  ?q={ciudad}
  &appid={API_KEY}
  &units=metric
  &lang=es
```

Parámetros importantes:

- `units=metric` → la API te devuelve temperaturas en °C directamente. Así el estado siempre guarda °C y tú haces la conversión en el frontend.
- `lang=es` → la descripción del clima viene en español.



### Errores que debes manejar distinto


| Status code    | Significado           | Mensaje al usuario                      |
| -------------- | --------------------- | --------------------------------------- |
| `404`          | Ciudad no encontrada  | "Ciudad no encontrada"                  |
| `401`          | API key inválida      | "Error de configuración"                |
| Cualquier otro | Problema del servidor | "Error del servidor, intenta más tarde" |
| Sin respuesta  | Error de red          | "Sin conexión a internet"               |


> 💡 **Pregunta clave:** `fetch` no lanza un error cuando el servidor responde con 404. Solo lanza un error si hay un fallo de red. ¿Cómo distingues un 404 de un 200?  
> Pista: revisa la propiedad `response.ok` y `response.status`.

---



## Paso 4 — La función `renderizarResultados(data)`



### Qué hacer

Recibe el objeto JSON que devolvió la API y actualiza el DOM con todos los datos.

### Estructura del objeto que devuelve OWM

Solo las partes que te interesan:

```js
data = {
  name: "Bogotá",               // nombre de la ciudad
  sys: {
    country: "CO"               // código de país (2 letras)
  },
  main: {
    temp: 14.2,                 // °C (porque pusiste units=metric)
    feels_like: 13.8,           // sensación térmica en °C
    humidity: 82                // porcentaje
  },
  weather: [{
    description: "cielo despejado",   // texto en español (lang=es)
    icon: "01d"                       // código del ícono
  }],
  wind: {
    speed: 3.6                  // m/s — ojo, no km/h
  },
  visibility: 10000             // metros — ojo, no km
}
```



### Conversiones que debes hacer en el frontend

- **Viento:** la API da `m/s`. Multiplica por `3.6` para obtener `km/h`.
- **Visibilidad:** la API da metros. Divide entre `1000` para obtener `km`. Redondea a 1 decimal.
- **Temperatura:** guarda el valor crudo en `state.tempCelsius` y llama a `renderizarTemperatura()` (Paso 5) para mostrarla según la unidad activa.
- **Ícono:** la URL es `https://openweathermap.org/img/wn/${icon}@2x.png`. El `@2x` da el tamaño doble, se ve mejor.

> 💡 **Pregunta clave:** ¿Por qué renderizar la temperatura en una función separada y no directamente aquí? Piensa en qué pasa cuando el usuario cambia entre °C y °F después de ver los resultados.

---



## Paso 5 — La función `renderizarTemperatura()`



### Qué hacer

Lee `state.tempCelsius`, `state.feelsLikeCelsius` y `state.unit`, y actualiza **solo** los elementos de temperatura en el DOM.

### La conversión

```
°F = (°C × 9/5) + 32
```

Redondea a un decimal con `Math.round()` o `toFixed(1)`. Sin decimales se ve más limpio: `Math.round(temp)`.

### Los elementos del DOM a actualizar

- `dom.tempValue` → el número grande
- `dom.tempUnit` → el texto `°C` o `°F`  
- `dom.feelsLike` → el número de sensación
- `dom.feelsUnit` → también cambia de unidad

> 💡 **Pregunta clave:** ¿Por qué esta función **no** toca `state.tempCelsius`? ¿Qué problema habría si la conversión modificara el valor guardado en estado?

---



## Paso 6 — La función `aplicarTema(weatherId)`



### Qué hacer

Recibe el `id` numérico del clima (`data.weather[0].id`) y aplica una clase en el `<body>`.

### Mapa de IDs a clases

```js
// Los rangos de códigos OWM:
// 2xx → tormenta
// 3xx → llovizna
// 5xx → lluvia
// 6xx → nieve
// 7xx → niebla/atmósfera
// 800 → despejado
// 801-804 → nublado

// Ejemplo de lógica:
if (id >= 200 && id < 600)  → 'theme--rain'
if (id >= 600 && id < 700)  → 'theme--snow'
if (id >= 700 && id < 800)  → 'theme--atmosphere'
if (id === 800)             → 'theme--clear'
if (id > 800)               → 'theme--clouds'
```



### El truco de limpiar antes de aplicar

Antes de añadir la nueva clase, debes quitar la que hubiera antes. Si no lo haces, el `<body>` acumula clases de temas anteriores.

```js
// Pista:
body.className = body.className
  .split(' ')
  .filter(c => !c.startsWith('theme--'))
  .join(' ');
```

> 💡 **Pregunta clave:** ¿Qué método del DOM usarías para añadir y quitar clases? Hay varias formas — algunas más limpias que otras.

---



## Paso 7 — localStorage



### Qué hacer

Dos funciones pequeñas:

`guardarUltimaCiudad(ciudad)` → guarda el string en localStorage  
`cargarUltimaCiudad()` → lo recupera (o retorna `null` si no hay nada)

### Cuándo llamarlas

- Guardar: justo **después** de que el fetch fue exitoso
- Cargar: al inicio de la app, antes de mostrar cualquier estado



### La clave de localStorage

Usa una clave descriptiva, por ejemplo `'weather_last_city'`.

> 💡 **Pregunta clave:** `localStorage.getItem()` retorna `null` si la clave no existe. ¿Cómo manejas ese caso al inicio para no hacer un fetch con `null` como ciudad?

---



## Paso 8 — El event listener del formulario



### Qué hacer

Escuchar el evento `submit` del formulario. Dentro:

1. Prevenir el comportamiento por defecto (recarga de página)
2. Leer y limpiar el valor del input (`.trim()`)
3. Validar que no esté vacío → si está vacío, muestra un aviso
4. Si tiene valor: mostrar loading, hacer fetch, renderizar o mostrar error



### El flujo completo dentro del listener

```
submit
  │
  ▼
e.preventDefault()
  │
  ▼
ciudad = input.value.trim()
  │
  ├── vacío → ??? (¿qué le muestras al usuario?)
  │
  └── tiene valor
        │
        ▼
    mostrarEstado('loading')
        │
        ▼
    fetchClima(ciudad)   ← async/await
        │
    ┌───┴───┐
   OK      Error
    │         │
    ▼         ▼
 guardar   mostrarEstado('error')
 render    + escribir mensaje
 tema
 estado('results')
```

> 💡 **Pregunta clave:** ¿Qué pasa si el usuario hace submit dos veces seguidas rápido? ¿Cómo lo manejarías?

---



## Paso 9 — El toggle °C / °F



### Qué hacer

Escuchar clicks en ambos botones del toggle. Al hacer click:

1. Actualizar `state.unit`
2. Actualizar `aria-pressed` en ambos botones
3. Actualizar la clase `--active` en ambos botones
4. Llamar a `renderizarTemperatura()` — sin fetch nuevo



### Lo que NO debes hacer

Hacer un nuevo `fetch`. Todos los datos ya están en `state`. Solo conviertes y actualizas el DOM.

> 💡 **Pregunta clave:** ¿Por qué actualizar `aria-pressed` además de la clase CSS? ¿Qué usuario lo necesita?

---



## Paso 10 — Inicialización



### Qué hacer

Al final del archivo, una función `init()` que se ejecuta inmediatamente:

1. Registra todos los event listeners
2. Intenta cargar la última ciudad de localStorage
3. Si existe, llama a `buscarCiudad(ciudad)` automáticamente
4. Si no existe, muestra el estado inicial

```js
function init() {
  // 1. listeners
  // 2. cargar localStorage
  // 3. mostrar estado inicial o buscar última ciudad
}

init();
```

---



## Orden de desarrollo recomendado

Desarrolla en este orden. Cada paso es testeable por sí solo.

```
[ ] 1. Configuración (API key, selectores DOM, estado)
[ ] 2. mostrarEstado() — prueba en consola que cambia el estado visual
[ ] 3. fetchClima() — prueba con console.log del objeto que devuelve
[ ] 4. renderizarResultados() — ve los datos en pantalla
[ ] 5. aplicarTema() — el fondo debe cambiar según el clima
[ ] 6. renderizarTemperatura() — prueba con valores fijos primero
[ ] 7. localStorage — abre y cierra el browser para verificar
[ ] 8. Toggle °C/°F — sin fetch nuevo
[ ] 9. init() + conectar todo
[ ] 10. Manejo de errores — prueba cada caso
```

---



## Herramientas de desarrollo que te van a salvar

**Para ver la respuesta completa de la API:**

```js
// En fetchClima(), antes de retornar:
console.log(JSON.stringify(data, null, 2));
```

**Para simular un error:**
Escribe una ciudad inexistente como `"xyzxyzxyz"` — OWM responde con 404.

**Para ver qué hay en localStorage:**
En DevTools → Application → Local Storage → `localhost`

**Para testear el toggle sin hacer fetch:**
En la consola del browser después de buscar una ciudad:

```js
state.tempCelsius = 25;  // si exportas state al scope global
```

---



## Errores comunes que vas a cometer (y está bien)

1. **Olvidar** `await` en el fetch → obtienes una Promise, no los datos
2. **Modificar** `state.tempCelsius` en la conversión → pierdes el valor original
3. **No hacer** `.trim()` al input → `"  "` pasa la validación como ciudad válida
4. **No limpiar la clase del tema anterior** → el body acumula clases
5. **Confundir** `response.json()` **con los datos** → `json()` también es una Promise

---

*Cuando termines un paso y no sepas cómo seguir, pregunta. Muestra el código que escribiste y explicamos juntos qué falta.*