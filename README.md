# 🚀 CosmoQuiz

Juego web estilo **Kahoot!** con temática espacial pensado para niños de 10 años.
Hecho con **Next.js 14 (App Router)**, **Tailwind CSS** y **framer-motion**.

Los niños eligen un avatar, despegan en una misión y responden 30 preguntas aleatorias de la colección elegida. Vidas, puntos, rachas, logros y ranking les motivan a seguir jugando mientras aprenden sin darse cuenta.

## ✨ Qué incluye

- **Pantalla de inicio** con el listado automático de colecciones de preguntas presentes en `/questions`.
- **Setup de piloto** con nombre y emoji.
- **Partida** de 30 preguntas aleatorias con:
  - 3 vidas iniciales (máx. 5).
  - 100 puntos por acierto + bonus por racha (×3, ×5, ×10).
  - Vida extra cada 1000 puntos.
  - Explicación educativa tras cada respuesta.
  - Traducción al español opcional (para preguntas en inglés).
- **Pantalla de victoria** con confeti y **pantalla de derrota** amable.
- **Ranking local** por colección (localStorage, top 10).
- **Sistema de logros** (9 insignias iniciales).
- **Mascota astronauta** animada que reacciona a aciertos y fallos.
- Tipos de pregunta soportados:
  - `so` → single option (una sola respuesta correcta)
  - `mo` → multi option (varias correctas)
  - `fill` → completar hueco (se elige de entre opciones)

## 🏁 Cómo arrancar

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Para producción:

```bash
npm run build
npm start
```

## 📚 Añadir tus propias preguntas

Hay **dos formas** de añadir una colección:

### 1. Desde la propia app (lo más cómodo)

Pulsa **➕ Añadir misión** en la pantalla de inicio (o entra a `/upload`). Desde ahí puedes:

- Arrastrar un `.json` a la zona de carga, o seleccionarlo con el botón.
- Pegar directamente el contenido JSON en el editor de texto.
- Usar **✨ Cargar ejemplo** como plantilla para empezar.

La app **valida en tiempo real** la estructura (tipos correctos, respuestas dentro de las opciones, etc.), te muestra una previsualización con el número de preguntas detectadas y los avisos, y al guardar escribe el fichero en `questions/`. Al volver al inicio la nueva misión aparece automáticamente.

> El slug (nombre del archivo) se genera a partir del campo `name`. Si ya existe una misión con ese slug, se añade un sufijo único para no sobrescribir.

### 2. Copiando el fichero directamente

Crea un fichero JSON dentro de `questions/`. El nombre del archivo (sin `.json`) se convierte en el identificador de la colección.

### Estructura del JSON

```json
{
  "name": "Nombre visible de la colección",
  "description": "Descripción breve",
  "emoji": "🧠",
  "color": "pink",
  "questions": [
    {
      "type": "so",
      "category": "Shops",
      "question": "Where can you buy a dress, trousers and a jumper?",
      "translation": "¿Dónde puedes comprar un vestido, pantalones y un jersey?",
      "options": ["clothes shop", "bookshop", "café", "baker's"],
      "answer": "clothes shop",
      "explain": "Dresses, trousers and jumpers are clothes. (Vestidos, pantalones y jerséis son ropa.)"
    }
  ]
}
```

Campos por pregunta:

- `type` (obligatorio): `"so"`, `"mo"` o `"fill"`.
- `category` (opcional): etiqueta que se muestra en la tarjeta.
- `question` (obligatorio): enunciado.
- `translation` (opcional): sólo para preguntas en inglés. Aparece un botón 🇪🇸 para mostrarla.
- `options` (obligatorio): array con al menos 2 opciones.
- `answer` (obligatorio):
  - Para `so` y `fill`: un **string** con la opción correcta.
  - Para `mo`: un **array** con todas las opciones correctas.
- `explain` (opcional pero muy recomendable): explicación breve para que el niño aprenda.

Campos de colección (`name`, `description`, `emoji`, `color`) son opcionales; si faltan se autocalculan. `color` admite: `pink`, `purple`, `blue`, `cyan`, `green`, `yellow`, `orange`.

### Ejemplo mínimo

```json
{
  "name": "Mi primera colección",
  "questions": [
    {
      "type": "so",
      "question": "¿Cuántos planetas hay en el Sistema Solar?",
      "options": ["8", "9", "7", "10"],
      "answer": "8",
      "explain": "Son 8 desde que Plutón pasó a planeta enano."
    }
  ]
}
```

## 🎮 Reglas del juego

- Partida de **30 preguntas** elegidas al azar de la colección.
- **3 vidas** iniciales; si llegas a 0 pierdes.
- **100 puntos** por acierto. Bonus por racha:
  - 3 seguidas → +50 pts extra
  - 5 seguidas → +150 pts extra
  - 10 seguidas → +400 pts extra
- Cada **1000 puntos** ganas una vida (máx. 5).
- Si completas las 30 sin quedarte sin vidas → **¡victoria!**

## 🧠 Por qué los niños querrán seguir jugando

- **Rachas** con llamitas y puntos bonus (recompensa inmediata).
- **Vidas extra** por acumular puntos (meta a medio plazo).
- **Logros** que se desbloquean entre partidas (meta a largo plazo).
- **Ranking local** con su nombre y avatar.
- **Explicación** tras cada pregunta: aprenden sin darse cuenta.
- **Mascota** que celebra con ellos y se anima cuando fallan.

## 🗂️ Estructura del proyecto

```
.
├── app/
│   ├── api/collections/       # API: GET lista, POST crea, DELETE borra
│   ├── badges/                # Página de logros
│   ├── help/                  # Cómo jugar
│   ├── highscores/            # Ranking local
│   ├── play/[slug]/           # Partida
│   ├── result/                # Victoria / derrota
│   ├── setup/[slug]/          # Nombre + emoji
│   ├── upload/                # Subida de nuevas colecciones
│   ├── layout.jsx
│   └── page.jsx               # Home con colecciones
├── components/                # Mascot, Hud, QuestionCard, etc.
├── lib/                       # game, badges, storage, questions, validateCollection
├── questions/                 # Colecciones de preguntas (añade las tuyas aquí)
├── tailwind.config.js
├── next.config.js
└── package.json
```

## 🔌 API

- `GET /api/collections` → lista de colecciones con metadatos y nº de preguntas.
- `GET /api/collections/[slug]` → contenido completo de una colección.
- `POST /api/collections` → crea una colección a partir de JSON. Body: `{ data: <colección>, slug?, overwrite? }` (o directamente el objeto colección).
- `DELETE /api/collections/[slug]` → borra una colección.
