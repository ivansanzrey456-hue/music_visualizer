# 🎵 Music Visualizer — Web Audio API

Visualizador de música en tiempo real construido con **Web Audio API** y **Canvas 2D**. Sin dependencias externas, funciona directamente en el navegador.

![preview](https://img.shields.io/badge/Demo-Live-7F77DD?style=flat-square) ![license](https://img.shields.io/badge/License-MIT-1D9E75?style=flat-square) ![html](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=flat-square&logo=html5&logoColor=white) ![js](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## ✨ Características

- 🎙️ **Entrada en vivo** desde micrófono del dispositivo
- 🎵 **Reproducción de archivos** MP3, WAV, OGG, FLAC, etc.
- 📊 **4 modos de visualización** completamente distintos
- 🎚️ **Control de sensibilidad** en tiempo real
- 📈 **Estadísticas de audio** (volumen, graves, medios, agudos)
- 🌙 **Dark mode nativo** (respeta `prefers-color-scheme`)
- 📱 **Responsive** — funciona en móvil y escritorio
- ⚡ **Cero dependencias** — HTML + CSS + JS puro

---

## 🎨 Modos de Visualización

| Modo | Descripción |
|------|-------------|
| **Barras** | Espectro de frecuencias clásico con gradiente de color y reflejo |
| **Onda** | Forma de onda en tiempo real combinada con espectro de frecuencias |
| **Círculo** | Visualización radial que pulsa al ritmo de los graves |
| **Espectrograma** | Mapa de calor que muestra la evolución del espectro en el tiempo |

---

## 🚀 Uso

```bash
# Clona el repositorio
git clone https://github.com/tu-usuario/music-visualizer.git
cd music-visualizer

# Abre directamente en el navegador
open index.html

# O sirve con cualquier servidor local (recomendado para micrófono)
npx serve .
# ó
python3 -m http.server 8080
```

> **Nota:** Para el acceso al micrófono, el navegador requiere que la página se sirva sobre `https://` o `localhost`. Abrir el archivo directamente con `file://` puede no funcionar para esa función.

---

## 🏗️ Estructura del Proyecto

```
music-visualizer/
├── index.html       # Estructura HTML y layout
├── style.css        # Estilos, dark mode, responsive
├── visualizer.js    # Motor de audio y render (Web Audio API + Canvas)
└── README.md
```

---

## 🔧 Cómo Funciona

### Flujo de Audio

```
Micrófono / Archivo de audio
        ↓
  AudioContext
        ↓
  AnalyserNode  (FFT size: 2048, smoothing: 0.82)
        ↓
getByteFrequencyData()  →  Espectro de frecuencias
getByteTimeDomainData() →  Forma de onda
        ↓
  Canvas 2D + requestAnimationFrame
```

### APIs Utilizadas

- [`AudioContext`](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext) — contexto principal de procesamiento de audio
- [`AnalyserNode`](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode) — análisis de frecuencias en tiempo real (FFT)
- [`MediaStreamSource`](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamAudioSourceNode) — entrada desde micrófono
- [`MediaElementSource`](https://developer.mozilla.org/en-US/docs/Web/API/MediaElementAudioSourceNode) — entrada desde elemento `<audio>`
- [`Canvas 2D`](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) — renderizado gráfico frame a frame

---

## ⚙️ Personalización

En `visualizer.js` puedes ajustar:

```js
analyser.fftSize = 2048;             // Resolución FFT (potencia de 2: 256–32768)
analyser.smoothingTimeConstant = 0.82; // Suavizado (0 = reactivo, 1 = muy suave)

const count = 128; // Número de barras en modo "Barras"
```

---

## 🌐 Compatibilidad

| Navegador | Soporte |
|-----------|---------|
| Chrome 66+ | ✅ Completo |
| Firefox 76+ | ✅ Completo |
| Safari 14.1+ | ✅ Completo |
| Edge 79+ | ✅ Completo |
| Opera 53+ | ✅ Completo |

---




## 📄 Licencia

MIT © 2024 — Libre para uso personal y comercial.

---

## 🙌 Referencias

- [Web Audio API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [AnalyserNode — MDN](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode)
- [Canvas API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

# Music Visualizer

## 🌐 Demo en vivo:

- [Vizualizador en tiempo real](https://ivansanzrey456-hue.github.io/music_visualizer/) 