const STATIONS = [
  { name: 'Radio Mast — Stereo 128k', url: 'https://streams.radiomast.io/ref-128k-mp3-stereo' },
  { name: 'Radio Mast — Lo-Fi 32k', url: 'https://streams.radiomast.io/ref-32k-mp3-mono' },
  { name: 'SomaFM Groove Salad', url: 'https://ice1.somafm.com/groovesalad-128-mp3' },
  { name: 'SomaFM Lush', url: 'https://ice1.somafm.com/lush-128-mp3' },
  { name: 'SomaFM Space Station', url: 'https://ice1.somafm.com/spacestation-128-mp3' },
];

const audio = document.getElementById('audio');
const playPauseBtn = document.getElementById('playPause');
const volumeSlider = document.getElementById('volume');
const statusEl = document.getElementById('status');
const volIcon = document.getElementById('volIcon');
const stationSelect = document.getElementById('station');
const eqBars = Array.from({ length: 12 }, (_, i) => document.getElementById(`eqBar${i}`));

audio.volume = volumeSlider.value / 100;

let audioContext = null;
let analyser = null;
let eqAnimationId = null;
const EQ_BAR_COUNT = 12;
const EQ_MAX_HEIGHT = 24;

function initAudioContext() {
  if (audioContext) return;
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioContext.createMediaElementSource(audio);
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.7;
  source.connect(analyser);
  analyser.connect(audioContext.destination);
}

function updateEqBars() {
  if (!analyser || !eqBars.length) return;
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  const step = Math.floor(data.length / EQ_BAR_COUNT);
  const playing = !audio.paused;
  eqBars.forEach((bar, i) => {
    const value = playing ? data[i * step] || 0 : 0;
    const height = Math.max(4, (value / 255) * EQ_MAX_HEIGHT);
    bar.style.height = `${height}px`;
    bar.classList.toggle('active', playing && height > 6);
  });
  eqAnimationId = requestAnimationFrame(updateEqBars);
}

function startEqAnimation() {
  if (eqAnimationId != null) return;
  initAudioContext();
  if (audioContext.state === 'suspended') audioContext.resume();
  updateEqBars();
}

function stopEqAnimation() {
  if (eqAnimationId != null) {
    cancelAnimationFrame(eqAnimationId);
    eqAnimationId = null;
  }
  eqBars.forEach((bar) => {
    bar.style.height = '4px';
    bar.classList.remove('active');
  });
}

function getStationByIndex(i) {
  return STATIONS[i] || STATIONS[0];
}

function populateStations() {
  stationSelect.innerHTML = '';
  STATIONS.forEach((station, index) => {
    const opt = document.createElement('option');
    opt.value = String(index);
    opt.textContent = station.name;
    stationSelect.appendChild(opt);
  });
}

function switchStation(index) {
  const station = getStationByIndex(Number(index));
  const wasPlaying = !audio.paused;
  audio.src = station.url;
  setStatus('Switching…');
  if (wasPlaying) {
    audio.play().catch((err) => {
      setStatus('Error: ' + (err.message || 'Could not play'));
    });
  }
}

populateStations();
audio.src = getStationByIndex(0).url;

function setStatus(text) {
  statusEl.textContent = text;
}

function updatePlayPauseButton() {
  const isPaused = audio.paused;
  playPauseBtn.textContent = isPaused ? '▶' : '⏸';
  playPauseBtn.setAttribute('aria-label', isPaused ? 'Play' : 'Pause');
  setStatus(isPaused ? 'Paused' : 'Playing');
}

playPauseBtn.addEventListener('click', () => {
  if (audio.paused) {
    startEqAnimation();
    audio.play().catch((err) => {
      setStatus('Error: ' + (err.message || 'Could not play'));
    });
  } else {
    audio.pause();
    stopEqAnimation();
  }
  updatePlayPauseButton();
});

function updateVolumeIcon() {
  const v = volumeSlider.value / 100;
  volIcon.textContent = v === 0 ? '−' : v < 0.5 ? '○' : '●';
}
volumeSlider.addEventListener('input', () => {
  const v = volumeSlider.value / 100;
  audio.volume = v;
  updateVolumeIcon();
});
updateVolumeIcon();

stationSelect.addEventListener('change', () => {
  switchStation(stationSelect.value);
});

audio.addEventListener('playing', () => {
  startEqAnimation();
  updatePlayPauseButton();
});
audio.addEventListener('pause', () => {
  stopEqAnimation();
  updatePlayPauseButton();
});
audio.addEventListener('waiting', () => setStatus('Buffering…'));
audio.addEventListener('error', (e) => {
  setStatus('Stream error. Check URL or connection.');
  updatePlayPauseButton();
});
audio.addEventListener('canplay', () => setStatus('Ready'));

updatePlayPauseButton();
audio.play().catch((err) => {
  setStatus('Click play to start');
  updatePlayPauseButton();
});
