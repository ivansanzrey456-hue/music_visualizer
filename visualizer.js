/**
 * Music Visualizer — Web Audio API
 * Modos: barras, onda, círculo, espectrograma
 */

const canvas    = document.getElementById('vis-canvas');
const ctx       = canvas.getContext('2d');
const btnMic    = document.getElementById('btn-mic');
const btnStop   = document.getElementById('btn-stop');
const fileInput = document.getElementById('file-input');
const volSlider = document.getElementById('vol-slider');
const volOut    = document.getElementById('vol-val');
const statusEl  = document.getElementById('status');

// ─── State ────────────────────────────────────────────────────────────────────
let audioCtx, analyser, animId;
let mode        = 'bars';
let sensitivity = 2;
let spectroData = [];

// Resize canvas to match its CSS display size
function resizeCanvas() {
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ─── Controls ─────────────────────────────────────────────────────────────────
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    mode = btn.dataset.mode;
    spectroData = [];
  });
});

volSlider.addEventListener('input', () => {
  sensitivity = parseFloat(volSlider.value);
  volOut.textContent = sensitivity.toFixed(1);
});

// ─── Audio init ───────────────────────────────────────────────────────────────
function initAudio(source) {
  if (audioCtx) audioCtx.close();

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.82;

  let node;
  if (source instanceof MediaStream) {
    node = audioCtx.createMediaStreamSource(source);
  } else {
    node = audioCtx.createMediaElementSource(source);
    analyser.connect(audioCtx.destination);
    source.play();
  }

  node.connect(analyser);
  btnStop.style.display = '';
  cancelAnimationFrame(animId);
  draw();
}

// ─── Mic ──────────────────────────────────────────────────────────────────────
btnMic.addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    statusEl.textContent = '🎙️ Micrófono activo';
    btnMic.classList.add('active');
    initAudio(stream);
  } catch (e) {
    statusEl.textContent = '⚠️ No se pudo acceder al micrófono: ' + e.message;
  }
});

// ─── File ─────────────────────────────────────────────────────────────────────
fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;
  const audio = new Audio(URL.createObjectURL(file));
  audio.crossOrigin = 'anonymous';
  statusEl.textContent = '▶️ Reproduciendo: ' + file.name;
  initAudio(audio);
});

// ─── Stop ─────────────────────────────────────────────────────────────────────
btnStop.addEventListener('click', () => {
  if (audioCtx) { audioCtx.close(); audioCtx = null; }
  cancelAnimationFrame(animId);
  btnMic.classList.remove('active');
  btnStop.style.display = 'none';
  statusEl.textContent = 'Detenido.';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ['s-vol','s-bass','s-mid','s-high'].forEach(id => {
    document.getElementById(id).textContent = '0';
  });
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function avg(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }

function updateStats(buf) {
  const bassVal = avg(buf.slice(0, Math.floor(buf.length * 0.1)));
  const midVal  = avg(buf.slice(Math.floor(buf.length * 0.1), Math.floor(buf.length * 0.5)));
  const highVal = avg(buf.slice(Math.floor(buf.length * 0.5)));
  const volVal2 = avg(buf);
  document.getElementById('s-vol').textContent  = Math.round(volVal2);
  document.getElementById('s-bass').textContent = Math.round(bassVal);
  document.getElementById('s-mid').textContent  = Math.round(midVal);
  document.getElementById('s-high').textContent = Math.round(highVal);
  return { bassVal, midVal, highVal, volVal2 };
}

// ─── Draw loop ────────────────────────────────────────────────────────────────
function draw() {
  animId = requestAnimationFrame(draw);
  if (!analyser) return;

  const freqBuf = new Uint8Array(analyser.frequencyBinCount);
  const timeBuf = new Uint8Array(analyser.fftSize);
  analyser.getByteFrequencyData(freqBuf);
  analyser.getByteTimeDomainData(timeBuf);

  const { bassVal } = updateStats(freqBuf);
  const W = canvas.width, H = canvas.height;

  // Background
  ctx.fillStyle = '#0d0d1a';
  ctx.fillRect(0, 0, W, H);

  if (mode === 'bars')        drawBars(freqBuf, W, H);
  else if (mode === 'wave')   drawWave(timeBuf, freqBuf, W, H);
  else if (mode === 'circle') drawCircle(freqBuf, bassVal, W, H);
  else if (mode === 'spectrogram') drawSpectrogram(freqBuf, W, H);
}

// ─── Mode: Bars ───────────────────────────────────────────────────────────────
function drawBars(buf, W, H) {
  const count = 128;
  const bw = W / count - 1;

  for (let i = 0; i < count; i++) {
    const val = buf[Math.floor(i * buf.length / count)];
    const h   = (val / 255) * H * sensitivity;
    const hue = 220 + (i / count) * 120;

    ctx.fillStyle = `hsl(${hue}, 70%, 55%)`;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(i * (bw + 1), H - h, bw, h, [3, 3, 0, 0]);
    else ctx.rect(i * (bw + 1), H - h, bw, h);
    ctx.fill();

    // Mirror reflection
    ctx.fillStyle = `hsla(${hue}, 70%, 65%, 0.15)`;
    ctx.fillRect(i * (bw + 1), 0, bw, H - h);
  }
}

// ─── Mode: Wave ───────────────────────────────────────────────────────────────
function drawWave(timeBuf, freqBuf, W, H) {
  // Waveform
  ctx.strokeStyle = '#EF9F27';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const sw = W / timeBuf.length;
  for (let i = 0; i < timeBuf.length; i++) {
    const y = ((timeBuf[i] / 128) - 1) * (H / 2) * Math.min(sensitivity, 3) + H / 2;
    i === 0 ? ctx.moveTo(0, y) : ctx.lineTo(i * sw, y);
  }
  ctx.stroke();

  // Frequency overlay
  ctx.strokeStyle = '#7F77DD';
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  const sw2 = W / freqBuf.length;
  for (let i = 0; i < freqBuf.length; i++) {
    const y = H - (freqBuf[i] / 255) * H * 0.4;
    i === 0 ? ctx.moveTo(0, y) : ctx.lineTo(i * sw2, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// ─── Mode: Circle ─────────────────────────────────────────────────────────────
function drawCircle(buf, bassVal, W, H) {
  const cx = W / 2, cy = H / 2;
  const baseR = 60 + (bassVal / 255) * 60 * sensitivity;

  // Glow rings
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.arc(cx, cy, baseR + r * 20, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${240 + r * 40}, 60%, 60%, ${0.12 - r * 0.03})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Radial spectrum
  const count = 256;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const val   = buf[Math.floor(i * buf.length / count)];
    const r     = baseR + (val / 255) * 90 * sensitivity;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();

  const grd = ctx.createRadialGradient(cx, cy, baseR * 0.5, cx, cy, baseR + 100);
  grd.addColorStop(0,   'hsla(260,70%,65%,0.7)');
  grd.addColorStop(0.5, 'hsla(160,65%,55%,0.5)');
  grd.addColorStop(1,   'hsla(30,75%,60%,0.2)');
  ctx.fillStyle = grd;
  ctx.fill();
  ctx.strokeStyle = '#7F77DD';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// ─── Mode: Spectrogram ────────────────────────────────────────────────────────
function drawSpectrogram(buf, W, H) {
  spectroData.push(new Uint8Array(buf));
  if (spectroData.length > 200) spectroData.shift();

  const colW = W / 200;
  const bins  = Math.floor(buf.length / 4);
  const rowH  = H / bins;

  for (let t = 0; t < spectroData.length; t++) {
    const d = spectroData[t];
    for (let f = 0; f < bins; f++) {
      const v = d[f];
      ctx.fillStyle = `rgb(${Math.round(v * 2)},${Math.round(v * 0.8)},${255 - v})`;
      ctx.fillRect(t * colW, H - f * rowH - rowH, Math.ceil(colW), Math.ceil(rowH));
    }
  }

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 0.5;
  [0.25, 0.5, 0.75].forEach(p => {
    ctx.beginPath();
    ctx.moveTo(0, H * p);
    ctx.lineTo(W, H * p);
    ctx.stroke();
  });
}

// ─── Initial render ───────────────────────────────────────────────────────────
ctx.fillStyle = '#0d0d1a';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = 'rgba(127,119,221,0.35)';
ctx.font = '500 15px system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.fillText('Selecciona micrófono o sube un archivo de audio', canvas.width / 2, canvas.height / 2);
