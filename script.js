let startTime, intervalId, elapsed = 0, running = false;
let lastLapTime = 0;

const timeDisplay = document.getElementById('display');
const startPauseBtn = document.getElementById('startPause');
const resetBtn = document.getElementById('reset');
const lapBtn = document.getElementById('lap');
const clearLapsBtn = document.getElementById('clearLaps');
const laps = document.getElementById('laps');

function formatTime(ms) {
  let milliseconds = ms % 1000;
  let totalSeconds = Math.floor(ms / 1000);
  let hours = Math.floor(totalSeconds / 3600);
  let minutes = Math.floor((totalSeconds % 3600) / 60);
  let seconds = totalSeconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(3, '0')}`;
}

function updateDisplay() {
  const now = Date.now();
  const timePassed = now - startTime + elapsed;
  timeDisplay.textContent = formatTime(timePassed);
}

function saveState() {
  localStorage.setItem('laps', laps.innerHTML);
  localStorage.setItem('lastLapTime', lastLapTime);
  localStorage.setItem('elapsed', elapsed);
  localStorage.setItem('displayTime', timeDisplay.textContent);
}

function loadState() {
  laps.innerHTML = localStorage.getItem('laps') || '';
  lastLapTime = parseInt(localStorage.getItem('lastLapTime')) || 0;
  elapsed = parseInt(localStorage.getItem('elapsed')) || 0;
  let savedDisplay = localStorage.getItem('displayTime');
  if (savedDisplay) {
    timeDisplay.textContent = savedDisplay;
  } else {
    timeDisplay.textContent = formatTime(elapsed);
  }
  if (laps.children.length > 0) clearLapsBtn.disabled = false;
}

startPauseBtn.addEventListener('click', () => {
  if (!running) {
    startTime = Date.now();
    intervalId = setInterval(updateDisplay, 50);
    startPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
    startPauseBtn.classList.add('pause');
    lapBtn.disabled = false;
    running = true;
  } else {
    clearInterval(intervalId);
    elapsed += Date.now() - startTime;
    startPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
    startPauseBtn.classList.remove('pause');
    lapBtn.disabled = true;
    running = false;
  }
  saveState();
});

resetBtn.addEventListener('click', () => {
  clearInterval(intervalId);
  startTime = null;
  elapsed = 0;
  lastLapTime = 0;
  running = false;
  timeDisplay.textContent = '00:00:00.000';
  startPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  startPauseBtn.classList.remove('pause');
  lapBtn.disabled = true;
  laps.innerHTML = '';
  clearLapsBtn.disabled = true;
  localStorage.clear();
});

lapBtn.addEventListener('click', () => {
  const now = running ? Date.now() - startTime + elapsed : elapsed;
  const lapDiff = now - lastLapTime;
  lastLapTime = now;

  const li = document.createElement('li');
  const mainTime = document.createElement('span');
  mainTime.textContent = `Lap ${laps.children.length + 1}: ${formatTime(now)}`;

  const diffTime = document.createElement('span');
  diffTime.textContent = `(+${formatTime(lapDiff)})`;
  diffTime.classList.add('diff');

  li.appendChild(mainTime);
  li.appendChild(diffTime);
  laps.prepend(li);

  clearLapsBtn.disabled = false;
  saveState();
});

clearLapsBtn.addEventListener('click', () => {
  laps.innerHTML = '';
  clearLapsBtn.disabled = true;
  lastLapTime = running ? Date.now() - startTime + elapsed : elapsed;
  saveState();
});

document.addEventListener('keydown', (e) => {
  if (e.key === ' ') startPauseBtn.click();
  if (e.key.toLowerCase() === 'l') lapBtn.click();
  if (e.key.toLowerCase() === 'r') resetBtn.click();
  if (e.key.toLowerCase() === 'c') clearLapsBtn.click();
});

window.addEventListener('beforeunload', () => {
  if (running) {
    elapsed += Date.now() - startTime;
    running = false;
  }
  saveState();
});

loadState();