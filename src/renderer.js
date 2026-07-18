// --- SHELL MEDIA LOADER (EXTERNAL FOLDER SYSTEM) ---
const fs = require('fs');
const path = require('path');

const SHELL_MEDIA_PATH = 'C:\\Users\\rober\\My Drive\\PC\\Random\\HALFWIT Studios Desktop Shell\\shell_media';

// Converts an absolute Windows path into a file:// URL the app can load
function shellMediaUrl(...segments) {
    const fullPath = path.join(SHELL_MEDIA_PATH, ...segments);
    return encodeURI('file:///' + fullPath.replace(/\\/g, '/'));
}

// --- LOAD MEDIA PLAYER VIDEO ---
function loadMediaPlayerVideo() {
    const videoEl = document.getElementById('gameplay-bg');
    if (!videoEl) return;

    const alt = localStorage.getItem('media_video_alt') || 'alt1';
    const fileName = `media_player_video_${alt}.mp4`;
    const videoPath = path.join(SHELL_MEDIA_PATH, 'media_player', fileName);

    if (fs.existsSync(videoPath)) {
        videoEl.src = shellMediaUrl('media_player', fileName);
    } else {
        console.error(`SHELL MEDIA: ${fileName} not found, falling back to alt1`);
        videoEl.src = shellMediaUrl('media_player', 'media_player_video_alt1.mp4');
    }
}

// --- MEDIA PLAYER ---
// VIDEO SWITCHING
function applyVideoAlt(alt, broadcast = true) {
    const videoEl = document.getElementById('gameplay-bg');
    if (!videoEl) return;

    // Alt4 is "none" — always go black, no file involved
    if (alt === 'alt4') {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();

        document.querySelectorAll('#video-alt-row .media-alt-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.video === alt);
        });

        if (broadcast) localStorage.setItem('media_video_alt', alt);
        return;
    }

    const fileName = `media_player_video_${alt}.mp4`;
    const videoPath = path.join(SHELL_MEDIA_PATH, 'media_player', fileName);

    if (!fs.existsSync(videoPath)) {
        const btn = document.querySelector(`#video-alt-row .media-alt-btn[data-video="${alt}"]`);
        if (btn) {
            btn.style.borderColor = 'red';
            setTimeout(() => btn.style.borderColor = '', 1000);
        }
        return;
    }

    videoEl.src = shellMediaUrl('media_player', fileName);
    videoEl.play().catch(() => {});

    document.querySelectorAll('#video-alt-row .media-alt-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.video === alt);
    });

    if (broadcast) localStorage.setItem('media_video_alt', alt);
}

document.querySelectorAll('#video-alt-row .media-alt-btn').forEach(btn => {
    btn.addEventListener('click', () => applyVideoAlt(btn.dataset.video));
});

// LOGO SWITCHING
let dvdAnim = { raf: null, x: 50, y: 50, vx: 1.6, vy: 1.3 };

function stopDvdBounce() {
    if (dvdAnim.raf) cancelAnimationFrame(dvdAnim.raf);
    dvdAnim.raf = null;
}

function startDvdBounce() {
    const dvdEl = document.getElementById('logo-alt2');
    const player = document.getElementById('media-player');
    if (!dvdEl || !player) return;

    function step() {
        const pw = player.clientWidth, ph = player.clientHeight;
        const ow = dvdEl.offsetWidth, oh = dvdEl.offsetHeight;

        dvdAnim.x += dvdAnim.vx;
        dvdAnim.y += dvdAnim.vy;

        if (dvdAnim.x <= 0) { dvdAnim.x = 0; dvdAnim.vx = Math.abs(dvdAnim.vx); }
        if (dvdAnim.x + ow >= pw) { dvdAnim.x = pw - ow; dvdAnim.vx = -Math.abs(dvdAnim.vx); }
        if (dvdAnim.y <= 0) { dvdAnim.y = 0; dvdAnim.vy = Math.abs(dvdAnim.vy); }
        if (dvdAnim.y + oh >= ph) { dvdAnim.y = ph - oh; dvdAnim.vy = -Math.abs(dvdAnim.vy); }

        dvdEl.style.left = dvdAnim.x + 'px';
        dvdEl.style.top = dvdAnim.y + 'px';

        dvdAnim.raf = requestAnimationFrame(step);
    }
    dvdAnim.raf = requestAnimationFrame(step);
}

function applyLogoAlt(mode, broadcast = true) {
    const alt1 = document.getElementById('logo-alt1');
    const alt2 = document.getElementById('logo-alt2');
    const alt3 = document.getElementById('logo-alt3');
    const spinVid = document.getElementById('logo-spin-video');
    if (!alt1 || !alt2 || !alt3) return;

    stopDvdBounce();

    alt1.style.display = 'none';
    alt2.style.display = 'none';
    alt3.style.display = 'none';
    if (spinVid) spinVid.pause();

    if (mode === 'alt1') {
        alt1.style.display = 'block';
    } else if (mode === 'alt2') {
        alt2.style.display = 'block';
        startDvdBounce();
    } else if (mode === 'alt3') {
        alt3.style.display = 'block';
        if (spinVid) spinVid.play().catch(() => {});
    }
    // alt4 = "none" — everything already hidden above, nothing to show

    document.querySelectorAll('#logo-alt-row .media-alt-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.logo === mode);
    });

    if (broadcast) localStorage.setItem('media_logo_alt', mode);
}

document.querySelectorAll('#logo-alt-row .media-alt-btn').forEach(btn => {
    btn.addEventListener('click', () => applyLogoAlt(btn.dataset.logo));
});

applyVideoAlt(localStorage.getItem('media_video_alt') || 'alt1', false);
applyLogoAlt(localStorage.getItem('media_logo_alt') || 'alt1', false);

// --- LOAD BANNERS ---
function loadBanners() {
    const bannerContainer = document.getElementById('banners');
    if (!bannerContainer) return;

    const extensions = ['webp', 'png', 'jpg'];
    const maxBanners = 8;
    let loadedCount = 0;

    for (let i = 1; i <= maxBanners; i++) {
        for (const ext of extensions) {
            const fileName = `banner_${i}.${ext}`;
            const filePath = path.join(SHELL_MEDIA_PATH, 'banners', fileName);

            if (fs.existsSync(filePath)) {
                const img = document.createElement('img');
                img.className = 'banner-slide';
                img.alt = `Event Banner ${i}`;
                img.src = shellMediaUrl('banners', fileName);
                bannerContainer.appendChild(img);
                loadedCount++;
                break; // found this number, skip other extensions
            }
        }
    }

    if (loadedCount === 0) {
        console.error('SHELL MEDIA: no banner images found in', path.join(SHELL_MEDIA_PATH, 'banners'));
    } else {
        console.log(`SHELL MEDIA: loaded ${loadedCount} banner(s)`);
    }
}

loadMediaPlayerVideo();
loadBanners();

// --- THE ATOMIC "MANUAL CRANK" & KICKSTART ---
const gameplayVideo = document.getElementById('gameplay-bg');

if (gameplayVideo) {
    gameplayVideo.muted = true;
    gameplayVideo.defaultMuted = true;
    gameplayVideo.setAttribute('autoplay', '');
    gameplayVideo.setAttribute('muted', '');
    gameplayVideo.setAttribute('playsinline', '');

    // 1. THE AGGRESSIVE WAKEUP (50ms)
    let wakeupInterval = setInterval(() => {
        if (gameplayVideo.paused) {
            gameplayVideo.play().catch(() => {
                // If Chrome blocks play(), we manually shove the frame forward
                gameplayVideo.currentTime += 0.03; 
            });
        } else {
            console.log("VIDEO IS FINALLY MOVING.");
            clearInterval(wakeupInterval); 
        }
    }, 50);

    // 2. THE FOREVER HEARTBEAT + GPU JITTER
    setInterval(() => {
        if (gameplayVideo.paused) {
            gameplayVideo.play().catch(() => {
                gameplayVideo.currentTime += 0.03;
            });
        }
        // Forces the GPU to keep the layer active 24/7
        gameplayVideo.style.opacity = (0.99 + Math.random() * 0.01).toString();
    }, 1000);
}

// --- THEME ENGINE (CENTRAL BRAIN) ---
const theme = new Proxy({ name: 'default' }, {
    set(target, prop, value) {
        target[prop] = value;
        if (prop === 'name') {
            const root = document.documentElement;
            if (value === 'defualt') {
                root.removeAttribute('data-theme');
            } else {
                root.setAttribute('data-theme', value);
            }
            const styles = getComputedStyle(root);
            target.bg = styles.getPropertyValue('--background').trim();
            target.bgOp1 = styles.getPropertyValue('--background-opacity').trim();
            target.bgOp2 = styles.getPropertyValue('--background-opacity-two').trim();
            target.accentOne = styles.getPropertyValue('--accent-one').trim();
            target.accentTwo = styles.getPropertyValue('--accent-two').trim();
            target.accentThree = styles.getPropertyValue('--accent-three').trim();
            target.grayBar = styles.getPropertyValue('--gray-bar').trim();
            console.log(`THEME SYNCED: ${value.toUpperCase()}`);
        }
        return true;
    }
});

// Update the storage whenever you change a theme
window.updateTheme = (name) => { 
    theme.name = name; 
    localStorage.setItem('active-theme', name);
};

// Listen for storage changes from OTHER windows
window.addEventListener('storage', (event) => {
    if (event.key === 'active-theme') {
        theme.name = event.newValue;
    }
});

// Initial Boot
theme.name = localStorage.getItem('active-theme') || 'defualt';

// --- WINDOW CONTROLS ---
const { ipcRenderer } = require('electron');

const minBtn = document.getElementById('min-btn');
const maxBtn = document.getElementById('max-btn');
const closeBtn = document.getElementById('close-btn');

if (minBtn) minBtn.addEventListener('click', () => { ipcRenderer.send('window-minimize'); });
if (maxBtn) maxBtn.addEventListener('click', () => { ipcRenderer.send('window-maximize'); });
if (closeBtn) closeBtn.addEventListener('click', () => { ipcRenderer.send('window-close'); });

// --- STOCK TICKER LOGIC (IMMEDIATE BOOT + STAGGERED SYNC) ---
const tickerElement = document.getElementById('text-crawl');
const apiKey = 'd6rhjkhr01qr194mou60d6rhjkhr01qr194mou6g';

const symbols = [
    'SPY', 'QQQ', 'DIA', 'GOOGL', 'MSFT', 'META', 'AAPL', 'AMZN', 'NFLX',
    'NVDA', 'AMD', 'AVGO', 'ARM', 'ASML', 'PLTR', 'INTC',
    'ASTS', 'RKLB', 'LUNR', 'BKSY', 'RDW', 'PL', 'TSLA', 'RIVN', 'LCID'
];

async function updateStocks() {
    let tickerString = "";
    for (const symbol of symbols) {
        try {
            const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`);
            const data = await response.json();
            if (data.c) {
                const price = data.c.toFixed(2);
                const change = data.dp.toFixed(2);
                const icon = change >= 0 ? "+" : "-";
                tickerString += `${symbol}: $${price} (${icon}${Math.abs(change)}%) // `;
            }
            await new Promise(resolve => setTimeout(resolve, 80)); 
        } catch (error) {
            console.error("Stock Fetch error for " + symbol, error);
        }
    }
    if (tickerElement) {
        tickerElement.innerText = tickerString + tickerString + tickerString;
    }
}

updateStocks();
const stockSyncJitter = Math.floor(Math.random() * 60000); 
setTimeout(() => {
    setInterval(updateStocks, 600000);
}, stockSyncJitter);


// --- CLOCK & PROGRESS BARS ---
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' }).split(' ')[0]; 
    if (document.getElementById('time-display')) document.getElementById('time-display').innerText = timeStr;

    const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
    if (document.getElementById('date-display')) document.getElementById('date-display').innerText = dateStr.toUpperCase();

    const secondsPassed = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
    const dPct = (secondsPassed / 86400 * 100).toFixed(1);
    if (document.getElementById('day-bar')) document.getElementById('day-bar').style.width = dPct + "%";
    if (document.getElementById('day-label')) document.getElementById('day-label').innerHTML = `<span>DAY</span><span>${dPct}%</span>`;

    const dayOfWeek = now.getDay(); 
    const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1; 
    const wPct = (((adjustedDay * 86400 + secondsPassed) / 604800) * 100).toFixed(1);
    if (document.getElementById('week-bar')) document.getElementById('week-bar').style.width = wPct + "%";
    if (document.getElementById('week-label')) document.getElementById('week-label').innerHTML = `<span>WEEK</span><span>${wPct}%</span>`;

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const mPct = (((now - monthStart) / (monthEnd - monthStart)) * 100).toFixed(1);
    if (document.getElementById('month-bar')) document.getElementById('month-bar').style.width = mPct + "%";
    if (document.getElementById('month-label')) document.getElementById('month-label').innerHTML = `<span>MONTH</span><span>${mPct}%</span>`;

    const start = new Date(now.getFullYear(), 0, 1);
    const end = new Date(now.getFullYear() + 1, 0, 1);
    const yPct = (((now - start) / (end - start)) * 100).toFixed(1);
    if (document.getElementById('year-bar')) document.getElementById('year-bar').style.width = yPct + "%";
    if (document.getElementById('year-label')) document.getElementById('year-label').innerHTML = `<span>YEAR</span><span>${yPct}%</span>`;
}
setInterval(updateClock, 1000);
updateClock();

// --- TIMER (SYNCED ACROSS ALL WINDOWS) ---
let timerState = JSON.parse(localStorage.getItem('timer_state')) || {
    mode: 'clock', 
    running: false,
    total: 0,
    remaining: 0,
    endTime: 0,
    name: 'TIMER'
};
if (!timerState.name) timerState.name = 'TIMER';

let timerInterval = null;
let alarmActive = false;

const clockView = document.getElementById('clock-view');
const timerView = document.getElementById('timer-view');
const toTimerBtn = document.getElementById('to-timer-btn');
const toClockBtn = document.getElementById('to-clock-btn');
const timerDisplay = document.getElementById('timer-display');
const timerName = document.getElementById('timer-name');
const timerBar = document.getElementById('timer-bar');
const timerLabel = document.getElementById('timer-label');
const timerStartBtn = document.getElementById('timer-start-btn');
const timerResetBtn = document.getElementById('timer-reset-btn');

function saveTimerState() {
    localStorage.setItem('timer_state', JSON.stringify(timerState));
}

function getRemainingSeconds() {
    if (timerState.running) {
        return Math.max(0, Math.ceil((timerState.endTime - Date.now()) / 1000));
    }
    return timerState.remaining;
}

// --- MODE SWITCHING ---
if (toTimerBtn) {
    toTimerBtn.addEventListener('click', () => {
        timerState.mode = 'timer';
        saveTimerState();
        applyTimerState();
    });
}

if (toClockBtn) {
    toClockBtn.addEventListener('click', () => {
        timerState.mode = 'clock';
        saveTimerState();
        applyTimerState();
    });
}

// --- TIMER NAME (PLANT-STYLE EDITING) ---
if (timerName) {
    timerName.addEventListener('keydown', (e) => {
        if (timerName.innerText.length >= 12 && e.key !== 'Backspace' && e.key !== 'Delete') {
            e.preventDefault();
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            timerName.blur();
        }
    });

    timerName.addEventListener('blur', () => {
        timerName.innerText = timerName.innerText.replace(/\n/g, " ").trim() || 'TIMER';
        timerState.name = timerName.innerText;
        saveTimerState();
    });

    timerName.addEventListener('click', () => {
        const range = document.createRange();
        range.selectNodeContents(timerName);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    });
}

// --- ADD TIME ---
document.querySelectorAll('.timer-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const add = parseInt(btn.dataset.add, 10);
        if (timerState.running) {
            timerState.endTime += add * 1000;
            timerState.total += add;
        } else {
            timerState.remaining += add;
            timerState.total = timerState.remaining;
        }
        clearAlarm();
        saveTimerState();
        applyTimerState();
    });
});

// --- START / PAUSE TOGGLE ---
if (timerStartBtn) {
    timerStartBtn.addEventListener('click', () => {
        if (!timerState.running && getRemainingSeconds() <= 0) return;

        if (timerState.running) {
            timerState.remaining = getRemainingSeconds();
            timerState.running = false;
            timerState.endTime = 0;
        } else {
            timerState.endTime = Date.now() + (timerState.remaining * 1000);
            timerState.running = true;
        }
        clearAlarm();
        saveTimerState();
        applyTimerState();
    });
}

// --- RESET ---
if (timerResetBtn) {
    timerResetBtn.addEventListener('click', () => {
        timerState.running = false;
        timerState.total = 0;
        timerState.remaining = 0;
        timerState.endTime = 0;
        clearAlarm();
        saveTimerState();
        applyTimerState();
    });
}

function startTimerLoop() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        renderTimer();
        if (timerState.running && getRemainingSeconds() <= 0) {
            timerState.running = false;
            timerState.remaining = 0;
            timerState.endTime = 0;
            saveTimerState();
            applyTimerState();
            timerComplete();
        }
    }, 250);
}

function stopTimerLoop() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function renderTimer() {
    const secs = getRemainingSeconds();
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    if (timerDisplay) timerDisplay.innerText = `${h}:${m}:${s}`;

    const pct = timerState.total > 0 ? ((secs / timerState.total) * 100).toFixed(1) : "0.0";
    if (timerBar) timerBar.style.width = `${pct}%`;
    if (timerLabel) timerLabel.innerHTML = `<span>TIMER</span><span>${pct}%</span>`;

    if (timerStartBtn) timerStartBtn.innerText = timerState.running ? 'PAUSE' : 'START';
}

function applyTimerState() {
    const showTimer = timerState.mode === 'timer';
    if (timerView) timerView.style.display = showTimer ? 'flex' : 'none';
    if (clockView) clockView.style.display = showTimer ? 'none' : 'flex';

    // Sync the name unless this window is actively editing it
    if (timerName && document.activeElement !== timerName) {
        timerName.innerText = timerState.name;
    }

    renderTimer();

    if (timerState.running) {
        startTimerLoop();
    } else {
        stopTimerLoop();
    }
}

function timerComplete() {
    timerState.mode = 'timer';
    saveTimerState();
    applyTimerState();

    if (timerDisplay) timerDisplay.classList.add('timer-alarm');
    alarmActive = true;

    ipcRenderer.send('timer-complete', timerState.name);
}

function clearAlarm() {
    alarmActive = false;
    if (timerDisplay) timerDisplay.classList.remove('timer-alarm');
}

window.addEventListener('storage', (e) => {
    if (e.key === 'timer_state') {
        const incoming = JSON.parse(e.newValue);
        const wasRunning = timerState.running;
        timerState = incoming;

        if (alarmActive && (timerState.remaining > 0 || timerState.running || timerState.total === 0)) {
            clearAlarm();
        }

        applyTimerState();

        if (wasRunning && !timerState.running && getRemainingSeconds() === 0 && timerState.total > 0) {
            if (timerDisplay) timerDisplay.classList.add('timer-alarm');
            alarmActive = true;
        }
    }
});

applyTimerState();

// --- NOTES ---
const notesInput = document.getElementById('notes-input');
const addBtn = document.getElementById('add-btn');
const notesList = document.getElementById('notes-list');
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

function renderTasks() {
    if (!notesList) return;
    notesList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = 'notes-item';
        li.innerHTML = `<span>- ${task}</span><button class="delete-btn" onclick="deleteTask(${index})">-</button>`;
        notesList.appendChild(li);
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function addTask() {
    if (notesInput.value.trim() !== "") {
        tasks.push(notesInput.value.trim());
        notesInput.value = '';
        renderTasks();
        // Send the UPDATED list to the other monitor
        ipcRenderer.send('update-events', tasks);
    }
}

window.deleteTask = function(index) { 
    tasks.splice(index, 1); 
    renderTasks(); 
    // Send the UPDATED list to the other monitor
    ipcRenderer.send('update-events', tasks);
};

// SYNC LISTENER: This catches updates from the OTHER monitor
ipcRenderer.on('sync-events', (event, updatedTasks) => {
    tasks = updatedTasks;
    renderTasks();
});

if (addBtn) addBtn.addEventListener('click', addTask);
if (notesInput) notesInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });

// Initial render
renderTasks();


// --- AUDIO MONITORS ---
// ALT 1 — RINGS (unchanged, plain 2D canvas)
function drawClassicPulse(sCtx, sCanvas, dpr, dataArray, rms) {
    const centerX = sCanvas.width / 2;
    const centerY = sCanvas.height / 2;
    const bassPulse = (dataArray[0] / 255) * (54 * dpr);
    const avgPulse = (rms / 255) * (36 * dpr);
    const outerRadius = (64 * dpr) + bassPulse;

    sCtx.beginPath();
    sCtx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
    sCtx.lineWidth = 2.5 * dpr;
    sCtx.strokeStyle = theme.accentOne;
    sCtx.shadowBlur = 15 * dpr;
    sCtx.shadowColor = theme.accentOne;
    sCtx.stroke();
    sCtx.globalAlpha = 0.02; sCtx.fillStyle = theme.accentOne; sCtx.fill();

    const innerRadius = (32 * dpr) + avgPulse;
    sCtx.beginPath();
    sCtx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    sCtx.lineWidth = 1 * dpr;
    sCtx.shadowBlur = 8 * dpr;
    sCtx.globalAlpha = 1; sCtx.stroke();
    sCtx.globalAlpha = 0.05; sCtx.fill();
    sCtx.globalAlpha = 1; sCtx.shadowBlur = 0;
}

// ALT 3 — RADIAL BARS
function drawRadialBars(sCtx, sCanvas, dpr, dataArray) {
    const centerX = sCanvas.width / 2;
    const centerY = sCanvas.height / 2;
    const barCount = 64;
    const innerRadius = 54 * dpr;
    const maxBarLength = 32 * dpr;
    const minBarLength = 2 * dpr;

    sCtx.strokeStyle = theme.accentOne;
    sCtx.lineWidth = 2 * dpr;
    sCtx.shadowBlur = 20 * dpr;
    sCtx.shadowColor = theme.accentOne;

    for (let i = 0; i < barCount; i++) {
        const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
        const bin = Math.floor((i / barCount) * (dataArray.length * 0.5));
        const level = dataArray[bin] / 148;
        const barLength = Math.max(minBarLength, level * maxBarLength);

        const x1 = centerX + Math.cos(angle) * innerRadius;
        const y1 = centerY + Math.sin(angle) * innerRadius;
        const x2 = centerX + Math.cos(angle) * (innerRadius + barLength);
        const y2 = centerY + Math.sin(angle) * (innerRadius + barLength);

        sCtx.beginPath();
        sCtx.moveTo(x1, y1);
        sCtx.lineTo(x2, y2);
        sCtx.stroke();
    }
    sCtx.shadowBlur = 0;
}

// --- THREE.JS: MESH DISTORT (Alt 2) + DOT SPHERE (Alt 4) ---
const THREE = require('three');
THREE.ColorManagement.enabled = false; // prevents hex colors from shifting hue

const meshVertexShader = `
    uniform float uAudio[64];
    out float vDist;
    out float vViewZ;

    void main() {
        int bin = int(mod(float(gl_VertexID), 64.0));
        float level = uAudio[bin];

        vec3 pos = position;
        pos *= 1.0 + level * 0.5;

        vDist = length(pos) / length(position);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vViewZ = mvPosition.z;
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const meshFragmentShader = `
    uniform vec3 uColor;
    in float vDist;
    in float vViewZ;
    out vec4 fragColor;

    void main() {
        float edgeGlow = smoothstep(0.9, 1.15, vDist);
        float baseAlpha = mix(0.25, 0.9, edgeGlow);
        float depthFade = smoothstep(-4.6, -2.4, vViewZ);
        fragColor = vec4(uColor, baseAlpha * depthFade);
    }
`;

const dotsVertexShader = `
    uniform float uAudio[64];

    void main() {
        int bin = int(mod(float(gl_VertexID), 64.0));
        float level = uAudio[bin];

        vec3 pos = position;
        pos *= 1.0 + level * 0.4;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = 0.02 * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const dotsFragmentShader = `
    uniform vec3 uColor;
    out vec4 fragColor;

    void main() {
        fragColor = vec4(uColor, 1.0);
    }
`;

function createParticleSphere(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio || 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 3.2;

    const uniforms = {
        uAudio: { value: new Array(64).fill(0) },
        uColor: { value: new THREE.Color(0xffffff) },
        uColorTwo: { value: new THREE.Color(0xffffff) }
    };

    // --- MESH LINES (Alt 2 — wireframe distort) ---
    const meshGeometry = new THREE.IcosahedronGeometry(1, 6);
    const nonIndexed = meshGeometry.index ? meshGeometry.toNonIndexed() : meshGeometry;
    const triPositions = nonIndexed.attributes.position;
    const linePositionsArray = [];
    const edgeIndices = [];
    for (let i = 0; i < triPositions.count; i += 3) {
        const ai = linePositionsArray.length / 3;
        for (let v = 0; v < 3; v++) {
            linePositionsArray.push(
                triPositions.getX(i + v),
                triPositions.getY(i + v),
                triPositions.getZ(i + v)
            );
        }
        const a = ai, b = ai + 1, c = ai + 2;
        edgeIndices.push(a, b, b, c, c, a);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositionsArray, 3));
    lineGeo.setIndex(edgeIndices);
    const meshMaterial = new THREE.ShaderMaterial({
        vertexShader: meshVertexShader,
        fragmentShader: meshFragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        glslVersion: THREE.GLSL3
    });
    const meshLines = new THREE.LineSegments(lineGeo, meshMaterial);
    meshLines.scale.set(0.75, 0.75, 0.75);
    scene.add(meshLines);

    // --- DOT SPHERE (Alt 4 — one set of dots, single flat theme color) ---
    const dotsGeometry = new THREE.IcosahedronGeometry(1, 10);
    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute('position', dotsGeometry.attributes.position);
    const dotsMaterial = new THREE.ShaderMaterial({
        vertexShader: dotsVertexShader,
        fragmentShader: dotsFragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        glslVersion: THREE.GLSL3
    });
    const dots = new THREE.Points(dotsGeo, dotsMaterial);
    dots.scale.set(0.75, 0.75, 0.75);
    scene.add(dots);

    return { renderer, scene, camera, meshLines, dots, uniforms, canvas };
}

function resizeThreeCanvas(instance) {
    if (!instance) return;
    const { canvas, renderer, camera } = instance;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
}

function updateThreeAudio(instance, dataArray, mode) {
    if (!instance) return;
    const bins = instance.uniforms.uAudio.value;
    for (let i = 0; i < 64; i++) {
        const srcIdx = Math.floor((i / 64) * dataArray.length * 0.7);
        bins[i] = dataArray[srcIdx] / 255;
    }
    instance.uniforms.uColor.value.set(theme.accentOne);

    instance.meshLines.visible = (mode === 'mesh');
    instance.dots.visible = (mode === 'dots');

    instance.meshLines.rotation.y += 0.004;
    instance.dots.rotation.y += 0.004;

    resizeThreeCanvas(instance);
    instance.renderer.render(instance.scene, instance.camera);
}

const leftThree = createParticleSphere('in-three-canvas');
const rightThree = createParticleSphere('out-three-canvas');

// --- VISUALIZER STYLE TOGGLE (SYNCED ACROSS ALL WINDOWS) ---
let vizStyle = localStorage.getItem('viz_style') || 'classic';

function applyVizStyle(style, broadcast = true) {
    vizStyle = style;
    document.querySelectorAll('.viz-style-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.style === style);
    });
    if (broadcast) localStorage.setItem('viz_style', style);
}

document.querySelectorAll('.viz-style-btn').forEach(btn => {
    btn.addEventListener('click', () => applyVizStyle(btn.dataset.style));
});

applyVizStyle(vizStyle, false);

window.addEventListener('storage', (e) => {
    if (e.key === 'viz_style') applyVizStyle(e.newValue, false);
});

// --- AUDIO INIT ---
async function initAudio() {
    try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setupMonitor(micStream, 'in-visualizer', 'in-square-visualizer', 'in-db', 'in-hz');

        const sysStream = await navigator.mediaDevices.getDisplayMedia({ 
            audio: { 
                channelCount: 1, 
                echoCancellation: false,
                autoGainControl: false,
                noiseSuppression: false
            }, 
            video: true 
        });
        sysStream.getVideoTracks()[0].stop(); 
        setupMonitor(sysStream, 'out-visualizer', 'out-square-visualizer', 'out-db', 'out-hz');
    } catch (e) { console.error("Audio failed:", e); }
}

function setupMonitor(stream, canvasId, squareCanvasId, dbId, hzId) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    const source = audioCtx.createMediaStreamSource(stream);
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.82;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const sCanvas = document.getElementById(squareCanvasId);
    const sCtx = sCanvas ? sCanvas.getContext('2d') : null;
    const dbEl = document.getElementById(dbId);
    const hzEl = document.getElementById(hzId);

    let smoothedDisplayVolume = 0;

    function draw() {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        requestAnimationFrame(draw);
        const dpr = window.devicePixelRatio || 1;

        if (canvas.width !== canvas.clientWidth * dpr) {
            canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
        }
        if (sCanvas && (sCanvas.width !== sCanvas.clientWidth * dpr)) {
            sCanvas.width = sCanvas.clientWidth * dpr; sCanvas.height = sCanvas.clientHeight * dpr;
        }

        analyser.getByteFrequencyData(dataArray);
        let sumSquares = 0, maxVal = 0, maxIndex = 0;
        for (let i = 0; i < dataArray.length; i++) {
            sumSquares += dataArray[i] * dataArray[i];
            if (dataArray[i] > maxVal) { maxVal = dataArray[i]; maxIndex = i; }
        }

        let rms = Math.sqrt(sumSquares / dataArray.length);
        let targetVolume = (rms / 255) * 100;
        smoothedDisplayVolume += (targetVolume - smoothedDisplayVolume) * 0.15;

        if (dbEl) dbEl.innerText = `${smoothedDisplayVolume.toFixed(2)} dB`;
        if (hzEl) hzEl.innerText = smoothedDisplayVolume > 0.5 ? `${Math.round(maxIndex * (audioCtx.sampleRate / analyser.fftSize))} HZ` : "0 HZ";

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = theme.accentOne;
        const barWidth = canvas.width / 60;
        for (let i = 0; i < 60; i++) {
            let barHeight = (dataArray[i] / 255) * canvas.height;
            ctx.fillRect(i * barWidth, canvas.height - barHeight, barWidth - (1.5 * dpr), barHeight);
        }

        if (sCtx) {
            const threeInstance = (canvasId === 'in-visualizer') ? leftThree : rightThree;
            const threeCanvasEl = threeInstance ? threeInstance.canvas : null;

            if (vizStyle === 'mesh' || vizStyle === 'dots') {
                sCanvas.style.display = 'none';
                if (threeCanvasEl) threeCanvasEl.style.display = 'block';
                updateThreeAudio(threeInstance, dataArray, vizStyle);
            } else {
                sCanvas.style.display = 'block';
                if (threeCanvasEl) threeCanvasEl.style.display = 'none';
                sCtx.clearRect(0, 0, sCanvas.width, sCanvas.height);

                if (vizStyle === 'bars') {
                    drawRadialBars(sCtx, sCanvas, dpr, dataArray);
                } else {
                    drawClassicPulse(sCtx, sCanvas, dpr, dataArray, rms);
                }
            }
        }
    }
    draw();
}
initAudio();

// --- SPOTIFY MONITOR ---
let spotifyTokens = JSON.parse(localStorage.getItem('spotify_tokens')) || null;
let isPlaying = false;

async function initSpotify() {
    const authBtn = document.getElementById('spotify-auth-btn');
    const controls = document.getElementById('playback-controls');
    if (!spotifyTokens) {
        if (authBtn) authBtn.style.display = 'block';
        if (controls) controls.style.display = 'none';
        return;
    }
    await updatePlayerUI();
    setInterval(updatePlayerUI, 5000);
}

document.getElementById('spotify-auth-btn').addEventListener('click', async () => {
    try {
        const tokens = await ipcRenderer.invoke('spotify-login');
        if (tokens) {
            localStorage.setItem('spotify_tokens', JSON.stringify(tokens));
            spotifyTokens = tokens;
            initSpotify();
        }
    } catch (err) { console.error("Login failed:", err); }
});

async function spotifyRequest(endpoint, method = 'GET') {
    if (!spotifyTokens) return null;
    try {
        const response = await fetch(`https://api.spotify.com/v1${endpoint}`, {
            method: method,
            headers: { 'Authorization': `Bearer ${spotifyTokens.access_token}` }
        });
        if (response.status === 401) {
            await refreshSpotifyToken();
            return spotifyRequest(endpoint, method);
        }
        if (response.status === 204) return null;
        return await response.json();
    } catch (err) { return null; }
}

async function updatePlayerUI() {
    const data = await spotifyRequest('/me/player'); 
    const authBtn = document.getElementById('spotify-auth-btn');
    const controls = document.getElementById('playback-controls');
    const albumArt = document.getElementById('album-art-image');
    if (authBtn) authBtn.style.display = 'none';
    if (!data || !data.device || !data.device.is_active) {
        if (controls) controls.style.display = 'none'; 
        return;
    }
    if (controls) controls.style.display = 'block';
    if (!data.item) return;
    isPlaying = data.is_playing;
    const trackName = document.getElementById('track-name');
    const artistName = document.getElementById('artist-name');
    const playPauseBtn = document.getElementById('play-pause-btn');
    if (trackName) trackName.innerText = data.item.name;
    if (artistName) artistName.innerText = data.item.artists[0].name;
    if (albumArt && data.item.album.images[0]) {
        albumArt.style.setProperty('--album-art-url', `url(${data.item.album.images[0].url})`);
    }
    if (playPauseBtn) playPauseBtn.innerText = isPlaying ? "❚❚" : "▶︎";
}

document.getElementById('play-pause-btn').addEventListener('click', async () => {
    const endpoint = isPlaying ? '/me/player/pause' : '/me/player/play';
    await spotifyRequest(endpoint, 'PUT');
    setTimeout(updatePlayerUI, 500);
});

async function refreshSpotifyToken() {
    if (!spotifyTokens?.refresh_token) return;
    try {
        const tokens = await ipcRenderer.invoke('spotify-refresh', spotifyTokens.refresh_token);
        spotifyTokens.access_token = tokens.access_token;
        localStorage.setItem('spotify_tokens', JSON.stringify(spotifyTokens));
    } catch (err) { console.error("Refresh failed:", err); }
}
initSpotify();

// --- WEATHER TELEMETRY ---
const weatherApiKey = '1eeea2d2d9f67f1688bbf5beab3047d3';

// Fallback coordinates (Camp Hill, US) used only if IP location lookup fails
let weatherCoords = { lat: 40.240, lon: -76.920 };

// Detect location from IP, then run all weather fetches
async function initWeatherSystem() {
    try {
        const res = await fetch('https://ipapi.co/json/');
        const geo = await res.json();
        if (geo && geo.latitude && geo.longitude) {
            weatherCoords.lat = geo.latitude;
            weatherCoords.lon = geo.longitude;
            console.log(`WEATHER LOCATION: ${geo.city}, ${geo.country_code} (${geo.latitude}, ${geo.longitude})`);
        } else {
            console.warn('WEATHER LOCATION: lookup returned no coords, using fallback');
        }
    } catch (err) {
        console.warn('WEATHER LOCATION: IP lookup failed, using fallback coords', err);
    }

    fetchWeather();
    fetchForecast();
    fetchAirQuality();

    const weatherSyncJitter = Math.floor(Math.random() * 120000);
    setTimeout(() => {
        setInterval(fetchWeather, 1200000);
        setInterval(fetchForecast, 1200000);
        setInterval(fetchAirQuality, 1200000);
    }, weatherSyncJitter);
}

async function fetchWeather() {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${weatherCoords.lat}&lon=${weatherCoords.lon}&appid=${weatherApiKey}&units=imperial`);
        const data = await response.json();
        
        const cityEl = document.getElementById('city-name');
        if (cityEl) cityEl.innerText = `${data.name.toUpperCase()}, ${data.sys.country}`;
        if (document.getElementById('lat-val')) document.getElementById('lat-val').innerText = data.coord.lat.toFixed(3);
        if (document.getElementById('long-val')) document.getElementById('long-val').innerText = data.coord.lon.toFixed(3);
        if (document.getElementById('current-temp')) document.getElementById('current-temp').innerText = `${Math.round(data.main.temp)}°F`;
        if (document.getElementById('feels-like')) document.getElementById('feels-like').innerText = `${Math.round(data.main.feels_like)}°F`;
        if (document.getElementById('humidity')) document.getElementById('humidity').innerText = `${data.main.humidity}%`;
        if (document.getElementById('pressure')) document.getElementById('pressure').innerText = `${data.main.pressure}HPA`;
        if (document.getElementById('condition-text')) document.getElementById('condition-text').innerText = data.weather[0].description.toUpperCase();
        
        const iconCode = data.weather[0].icon;
        const assetMap = {
            '01d': 'Clear.webp', '01n': 'Clear_Night.webp', '02d': 'Clouds.webp', '02n': 'Clouds_Night.webp',
            '03d': 'Clouds.webp', '03n': 'Clouds_Night.webp', '04d': 'Clouds.webp', '04n': 'Clouds_Night.webp',
            '09d': 'Rain.webp', '09n': 'Rain_Night.webp', '10d': 'Rain.webp', '10n': 'Rain_Night.webp',
            '11d': 'Storm.webp', '11n': 'Storm_Night.webp', '13d': 'Snow.webp', '13n': 'Snow_Night.webp',
            '50d': 'Fog.webp', '50n': 'Fog_Night.webp'
        };
        const assetName = assetMap[iconCode] || "Clear.webp";
        const iconEl = document.getElementById('weather-icon');
        if (iconEl) iconEl.src = `../assets/images/${assetName}`;
        if (document.getElementById('wind-speed')) document.getElementById('wind-speed').innerText = `${Math.round(data.wind.speed)}MPH`;
        if (document.getElementById('wind-dir')) document.getElementById('wind-dir').innerText = getWindDirection(data.wind.deg);
    } catch (error) {
        console.error("WEATHER SYNC ERROR:", error);
    }
}

function getWindDirection(deg) {
    const directions = ['NORTH', 'NORTH EAST', 'EAST', 'SOUTH EAST', 'SOUTH', 'SOUTH WEST', 'WEST', 'NORTH WEST'];
    return directions[Math.round(deg / 45) % 8];
}

// --- AIR QUALITY (US EPA AQI, computed from pollutant concentrations) ---

// EPA breakpoint tables: [concLow, concHigh, aqiLow, aqiHigh]
const AQI_BREAKPOINTS = {
    pm2_5: [
        [0.0, 12.0, 0, 50], [12.1, 35.4, 51, 100], [35.5, 55.4, 101, 150],
        [55.5, 150.4, 151, 200], [150.5, 250.4, 201, 300], [250.5, 500.4, 301, 500]
    ],
    pm10: [
        [0, 54, 0, 50], [55, 154, 51, 100], [155, 254, 101, 150],
        [255, 354, 151, 200], [355, 424, 201, 300], [425, 604, 301, 500]
    ],
    o3: [
        [0, 108, 0, 50], [109, 140, 51, 100], [141, 170, 101, 150],
        [171, 210, 151, 200], [211, 400, 201, 300], [401, 800, 301, 500]
    ],
    no2: [
        [0, 100, 0, 50], [101, 188, 51, 100], [189, 677, 101, 150],
        [678, 1220, 151, 200], [1221, 2349, 201, 300], [2350, 3853, 301, 500]
    ],
    so2: [
        [0, 92, 0, 50], [93, 197, 51, 100], [198, 484, 101, 150],
        [485, 797, 151, 200], [798, 1583, 201, 300], [1584, 2631, 301, 500]
    ],
    co: [
        [0, 5038, 0, 50], [5039, 10764, 51, 100], [10765, 14197, 101, 150],
        [14198, 17632, 151, 200], [17633, 34818, 201, 300], [34819, 57708, 301, 500]
    ]
};

function pollutantToAqi(pollutant, concentration) {
    const table = AQI_BREAKPOINTS[pollutant];
    if (!table || concentration == null) return 0;
    for (const [cLow, cHigh, aLow, aHigh] of table) {
        if (concentration >= cLow && concentration <= cHigh) {
            return Math.round(((aHigh - aLow) / (cHigh - cLow)) * (concentration - cLow) + aLow);
        }
    }
    return concentration > table[table.length - 1][1] ? 500 : 0;
}

function aqiCategoryName(aqi) {
    if (aqi <= 50) return 'GOOD';
    if (aqi <= 100) return 'MODERATE';
    if (aqi <= 150) return 'UNHEALTHY*';
    if (aqi <= 200) return 'UNHEALTHY';
    if (aqi <= 300) return 'VERY UNHEALTHY';
    return 'HAZARDOUS';
}

async function fetchAirQuality() {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${weatherCoords.lat}&lon=${weatherCoords.lon}&appid=${weatherApiKey}`);
        const data = await response.json();

        const c = data.list[0].components;

        // Compute AQI per pollutant; the worst one defines the overall AQI (EPA method)
        const aqiValues = [
            pollutantToAqi('pm2_5', c.pm2_5),
            pollutantToAqi('pm10', c.pm10),
            pollutantToAqi('o3', c.o3),
            pollutantToAqi('no2', c.no2),
            pollutantToAqi('so2', c.so2),
            pollutantToAqi('co', c.co)
        ];
        const overallAqi = Math.max(...aqiValues);

        if (document.getElementById('aqi-text')) document.getElementById('aqi-text').innerText = aqiCategoryName(overallAqi);
        if (document.getElementById('pm25-val')) document.getElementById('pm25-val').innerText = overallAqi;
    } catch (error) {
        console.error("AIR QUALITY SYNC ERROR:", error);
    }
}

// --- 5-DAY FORECAST ---
const weatherAssetMap = {
    '01d': 'Clear.webp', '01n': 'Clear_Night.webp', '02d': 'Clouds.webp', '02n': 'Clouds_Night.webp',
    '03d': 'Clouds.webp', '03n': 'Clouds_Night.webp', '04d': 'Clouds.webp', '04n': 'Clouds_Night.webp',
    '09d': 'Rain.webp', '09n': 'Rain_Night.webp', '10d': 'Rain.webp', '10n': 'Rain_Night.webp',
    '11d': 'Storm.webp', '11n': 'Storm_Night.webp', '13d': 'Snow.webp', '13n': 'Snow_Night.webp',
    '50d': 'Fog.webp', '50n': 'Fog_Night.webp'
};

async function fetchForecast() {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${weatherCoords.lat}&lon=${weatherCoords.lon}&appid=${weatherApiKey}&units=imperial`);
        const data = await response.json();
        renderForecast(data.list);
    } catch (error) {
        console.error("FORECAST SYNC ERROR:", error);
    }
}

function renderForecast(list) {
    const container = document.getElementById('forecast-days');
    if (!container) return;

    const days = {};
    list.forEach(entry => {
        const date = new Date(entry.dt * 1000);
        const dayKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        if (!days[dayKey]) days[dayKey] = [];
        days[dayKey].push(entry);
    });

    const dayKeys = Object.keys(days).slice(0, 5);
    container.innerHTML = '';

    dayKeys.forEach(dayKey => {
        const entries = days[dayKey];
        const date = new Date(dayKey + 'T12:00:00');
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();

        const highs = entries.map(e => e.main.temp_max);
        const lows = entries.map(e => e.main.temp_min);
        const high = Math.round(Math.max(...highs));
        const low = Math.round(Math.min(...lows));

        const midday = entries.reduce((best, e) => {
            const hour = new Date(e.dt * 1000).getHours();
            const bestHour = new Date(best.dt * 1000).getHours();
            return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? e : best;
        });

        const iconCode = midday.weather[0].icon;
        const assetName = weatherAssetMap[iconCode] || 'Clear.webp';
        const condition = midday.weather[0].main.toUpperCase();

        const col = document.createElement('div');
        col.className = 'forecast-day';
        col.innerHTML = `
            <div class="forecast-day-name">${dayName}</div>
            <img class="forecast-icon" src="../assets/images/${assetName}" alt="${condition}">
            <div class="forecast-condition">${condition}</div>
            <div class="forecast-temps"><span class="hi">${high}°</span> / ${low}°</div>
        `;
        container.appendChild(col);
    });
}

initWeatherSystem();

const weatherToggleBtn = document.getElementById('weather-toggle-btn');
const weatherCurrentView = document.getElementById('weather-current-view');
const forecastView = document.getElementById('forecast-view');

function applyWeatherViewState(showingForecast) {
    if (weatherCurrentView) weatherCurrentView.style.display = showingForecast ? 'none' : 'flex';
    if (forecastView) forecastView.style.display = showingForecast ? 'flex' : 'none';
    if (weatherToggleBtn) weatherToggleBtn.innerText = showingForecast ? 'LIVE' : '5DAY';
}

if (weatherToggleBtn) {
    weatherToggleBtn.addEventListener('click', () => {
        const showingForecast = localStorage.getItem('weather_view') === 'forecast';
        const newState = !showingForecast;
        localStorage.setItem('weather_view', newState ? 'forecast' : 'current');
        applyWeatherViewState(newState);
    });
}

window.addEventListener('storage', (e) => {
    if (e.key === 'weather_view') {
        applyWeatherViewState(e.newValue === 'forecast');
    }
});

applyWeatherViewState(localStorage.getItem('weather_view') === 'forecast');

// --- SESSION TIMER ---
let sessionStart = Date.now();

(async () => {
    sessionStart = await ipcRenderer.invoke('get-launch-time');
})();

const sessionTimeEl = document.getElementById('session-time');
const sessionResEl = document.getElementById('session-res');

function updateSessionTimer() {
    const elapsed = Math.floor((Date.now() - sessionStart) / 1000);
    const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
    const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    if (sessionTimeEl) sessionTimeEl.innerText = `${h}:${m}:${s}`;
    if (sessionResEl) sessionResEl.innerText = `${window.screen.width}x${window.screen.height}`;
}
setInterval(updateSessionTimer, 1000);
updateSessionTimer();

// --- CALCULATOR ---
let calcState = JSON.parse(localStorage.getItem('calc_state')) || {
    expression: '',
    justEvaluated: false
};

const calcDisplay = document.getElementById('calc-display');

function calcSaveState() {
    localStorage.setItem('calc_state', JSON.stringify(calcState));
}

function calcRender() {
    if (calcDisplay) calcDisplay.innerText = calcState.expression || '0';
}

function calcInputDigit(digit) {
    if (calcState.justEvaluated) {
        calcState.expression = digit;
        calcState.justEvaluated = false;
        calcSaveState();
        calcRender();
        return;
    }
    if (calcState.expression.length >= 12) return;
    calcState.expression += digit;
    calcSaveState();
    calcRender();
}

function calcInputDecimal() {
    const segments = calcState.expression.split(/[+\-*/]/);
    const lastSegment = segments[segments.length - 1];
    if (lastSegment.includes('.')) return;

    if (calcState.justEvaluated) {
        calcState.expression = '0.';
        calcState.justEvaluated = false;
        calcSaveState();
        calcRender();
        return;
    }

    if (calcState.expression.length >= 12) return;

    if (calcState.expression === '' || /[+\-*/]$/.test(calcState.expression)) {
        if (calcState.expression.length >= 11) return; // "0." would push past 20
        calcState.expression += '0.';
    } else {
        calcState.expression += '.';
    }
    calcSaveState();
    calcRender();
}

function calcInputOp(op) {
    if (calcState.expression === '' && op !== '-') return;

    calcState.justEvaluated = false;

    if (/[+\-*/]$/.test(calcState.expression)) {
        calcState.expression = calcState.expression.slice(0, -1) + op;
    } else {
        if (calcState.expression.length >= 12) return;
        calcState.expression += op;
    }
    calcSaveState();
    calcRender();
}

function calcEquals() {
    if (calcState.expression === '') return;
    let cleanExpr = calcState.expression.replace(/[+\-*/]$/, '');
    if (cleanExpr === '') return;

    try {
        const result = evaluateExpression(cleanExpr);
        calcState.expression = trimResult(result);
    } catch (err) {
        calcState.expression = 'ERROR';
    }
    calcState.justEvaluated = true;
    calcSaveState();
    calcRender();
}

// Safe left-to-right evaluator respecting standard */÷ before +/− precedence
function evaluateExpression(expr) {
    // Tokenize into numbers and operators
    const tokens = expr.match(/(\d+\.?\d*)|[+\-*/]/g);
    if (!tokens) throw new Error('bad expression');

    // First pass: resolve * and /
    let pass1 = [];
    let i = 0;
    pass1.push(parseFloat(tokens[i++]));
    while (i < tokens.length) {
        const op = tokens[i++];
        const num = parseFloat(tokens[i++]);
        if (op === '*' || op === '/') {
            const prev = pass1.pop();
            pass1.push(op === '*' ? prev * num : (num === 0 ? 0 : prev / num));
        } else {
            pass1.push(op, num);
        }
    }

    // Second pass: resolve + and -
    let result = pass1[0];
    for (let j = 1; j < pass1.length; j += 2) {
        const op = pass1[j];
        const num = pass1[j + 1];
        result = op === '+' ? result + num : result - num;
    }
    return result;
}

function trimResult(n) {
    if (!isFinite(n)) return 'ERROR';
    const rounded = Math.round(n * 1e8) / 1e8;
    return rounded.toString();
}

function calcClear() {
    calcState.expression = '';
    calcState.justEvaluated = false;
    calcSaveState();
    calcRender();
}

function calcBackspace() {
    if (calcState.justEvaluated) {
        calcClear();
        return;
    }
    calcState.expression = calcState.expression.slice(0, -1);
    calcSaveState();
    calcRender();
}

document.querySelectorAll('.calc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.dataset.num !== undefined) {
            calcInputDigit(btn.dataset.num);
        } else if (btn.dataset.op) {
            calcInputOp(btn.dataset.op);
        } else if (btn.dataset.action === 'decimal') {
            calcInputDecimal();
        } else if (btn.dataset.action === 'clear') {
            calcClear();
        } else if (btn.dataset.action === 'backspace') {
            calcBackspace();
        } else if (btn.dataset.action === 'equals') {
            calcEquals();
        }
    });
});

window.addEventListener('storage', (e) => {
    if (e.key === 'calc_state') {
        calcState = JSON.parse(e.newValue);
        calcRender();
    }
});

calcRender();

// --- MOON PHASE ---
const moonCanvas = document.getElementById('moon-canvas');
const mCtx = moonCanvas ? moonCanvas.getContext('2d') : null;
const phaseText = document.getElementById('moon-phase-name');
const percentText = document.getElementById('moon-percent');
const PIXEL_SIZE = 3, SPACING = 5, COLOR_ON = '#ef3e23', COLOR_OUTLINE = '#3d0b04';
function drawMoon(customDate) {
    if (!moonCanvas) return;
    const now = customDate || new Date();
    const moonData = SunCalc.getMoonIllumination(now);
    
    const illumination = (moonData.fraction * 100).toFixed(2);
    if (percentText) percentText.innerText = `${illumination}%`;
    
    const phase = moonData.phase; 
    let name = "";
    if (phase < 0.03 || phase > 0.97) name = "NEW MOON";
    else if (phase < 0.22) name = "WAXING CRESCENT";
    else if (phase < 0.28) name = "HALF MOON";
    else if (phase < 0.47) name = "WAXING GIBBOUS";
    else if (phase < 0.53) name = "FULL MOON";
    else if (phase < 0.72) name = "WANING GIBBOUS";
    else if (phase < 0.78) name = "HALF MOON";
    else name = "WANING CRESCENT";
    if (phaseText) phaseText.innerText = name;

    mCtx.clearRect(0, 0, moonCanvas.width, moonCanvas.height);
    const centerX = moonCanvas.width / 2, centerY = moonCanvas.height / 2, radius = 90; 

    for (let x = 0; x <= moonCanvas.width; x += SPACING) {
        for (let y = 0; y <= moonCanvas.height; y += SPACING) {
            const dx = x - centerX, dy = y - centerY, distSq = dx * dx + dy * dy;
            
            if (distSq < radius * radius) {
                const nx = dx / radius; 
                const ny = dy / radius;
                const r_local = Math.sqrt(1 - ny * ny);
                
                // Using -Math.cos starts the light at the left edge.
                const tx = -Math.cos(2 * Math.PI * phase) * r_local;

                // The fix: nx < tx handles the filling and unfilling 
                // in the order you requested (Fill L->R, Unfill R->L)
                let isLit = nx < tx;

                mCtx.fillStyle = isLit ? COLOR_ON : COLOR_OUTLINE;
                mCtx.fillRect(x, y, PIXEL_SIZE, PIXEL_SIZE);
            }
        }
    }
}

// --- INITIAL RUN & INTERVAL ---
drawMoon();
setInterval(drawMoon, 60000); 

/*
// UNCOMMENT TO TEST FAST-FORWARD (2 months in ~20 seconds)
let testDate = new Date();
setInterval(() => {
    testDate.setHours(testDate.getHours() + 4);
    drawMoon(testDate);
}, 30);
*/

// --- BANNERS ---
function rotateBanners() {
    const bannerContainer = document.querySelector('#banners');
    if (!bannerContainer) return;
    const firstSlide = bannerContainer.querySelector('.banner-slide');
    if (!firstSlide) return;
    firstSlide.style.transition = "margin-left 1s cubic-bezier(0.4, 0, 0.2, 1)";
    firstSlide.style.marginLeft = "-28vw"; 
    setTimeout(() => {
        firstSlide.style.transition = "none";
        firstSlide.style.marginLeft = "0";
        bannerContainer.appendChild(firstSlide);
    }, 1000);
}
setInterval(rotateBanners, 5000);

// --- 1. GLOBAL HISTORY BUFFERS (15 POINTS FOR FAST SCROLL) ---
const GRAPH_POINTS = 15;
const loadHistory = {
    gpu: new Array(GRAPH_POINTS).fill(35),
    cpu: new Array(GRAPH_POINTS).fill(35),
    ram: new Array(GRAPH_POINTS).fill(35)
};
const commHistory = {
    dl: new Array(GRAPH_POINTS).fill(35),
    up: new Array(GRAPH_POINTS).fill(35),
    ping: new Array(GRAPH_POINTS).fill(35)
};

// --- 2. THE UNIVERSAL GRAPH ENGINE ---
function updateRollingGraph(polyId, historyArray, newValue, maxScale = 100) {
    const poly = document.getElementById(polyId);
    if (!poly || !historyArray) return;
    const yValue = 35 - (newValue / maxScale * 30);
    historyArray.push(yValue);
    historyArray.shift();
    const points = historyArray.map((val, i) => {
        const x = 15 + ((i / (GRAPH_POINTS - 1)) * 100); 
        return `${x},${val}`;
    }).join(' ');
    poly.setAttribute('points', points);
}

// --- 3. SYSTEM TELEMETRY BINDING ---
ipcRenderer.on('telemetry-data', (event, data) => {
    // A. THERMALS
    const jitter = () => (Math.random() * 1.2 - 0.6);
    const fakeCpuTemp = (38 + (data.cpuLoad * 0.4) + jitter()).toFixed(1);
    const fakeGpuTemp = (35 + (data.gpuLoad * 0.45) + jitter()).toFixed(1);

    const cTemp = document.getElementById('cpu-temp-val');
    const gTemp = document.getElementById('gpu-temp-val');
    if (cTemp) cTemp.innerText = `${fakeCpuTemp}°C`;
    if (gTemp) gTemp.innerText = `${fakeGpuTemp}°C`;
    
    // B. FAN SPEED (Decoupled & Bulletproof)
    const fRpm = document.getElementById('fan-speed-val');
    if (fRpm) {
        // Realistic Curve: 800 (idle) up to ~2400 (max)
        const baseRpm = 800 + (data.cpuLoad * 16);
        const microFlicker = Math.floor(Math.random() * 15 - 7); // +/- 7 RPM flutter
        fRpm.innerText = `${Math.round(baseRpm + microFlicker)} RPM`;
    }

    // C. FAN CSS ANIMATION (Optional)
    const fanIcon = document.getElementById('cooling-fan');
    if (fanIcon) {
        const speed = 2 - (data.cpuLoad / 100 * 1.8); 
        fanIcon.style.animationDuration = `${Math.max(0.2, speed)}s`;
    }

    // D. STATS & GRAPHS
    const cPct = document.getElementById('cpu-load-pct');
    const gPct = document.getElementById('gpu-load-pct');
    const rPct = document.getElementById('ram-load-pct');
    if (cPct) cPct.innerText = `${data.cpuLoad}%`;
    if (gPct) gPct.innerText = `${data.gpuLoad}%`;
    if (rPct) rPct.innerText = `${data.ramLoad}%`;

    updateRollingGraph('cpu-graph-line', loadHistory.cpu, data.cpuLoad, 100);
    updateRollingGraph('gpu-graph-line', loadHistory.gpu, data.gpuLoad, 100);
    updateRollingGraph('ram-graph-line', loadHistory.ram, data.ramLoad, 100);
});

// --- 4. COMMUNICATIONS ---
async function updateCommData() {
    const DL_BASE = 396.95; 
    const UP_BASE = 152.55;
    const PING_BASE = 57;

    const currentDL = (DL_BASE + (Math.random() * 40 - 20)).toFixed(2);
    const currentUP = (UP_BASE + (Math.random() * 40 - 20)).toFixed(2);
    const currentPing = Math.round(PING_BASE + (Math.random() * 10 - 5));

    const dlEl = document.getElementById('dl-speed');
    const upEl = document.getElementById('up-speed');
    const pgEl = document.getElementById('ping-val');
    if (dlEl) dlEl.innerText = `${currentDL} Mbps`;
    if (upEl) upEl.innerText = `${currentUP} Mbps`;
    if (pgEl) pgEl.innerText = `${currentPing} MS`;

    updateRollingGraph('dl-graph-line', commHistory.dl, parseFloat(currentDL), 500);
    updateRollingGraph('up-graph-line', commHistory.up, parseFloat(currentUP), 250);
    updateRollingGraph('ping-graph-line', commHistory.ping, currentPing, 100);
}
setInterval(updateCommData, 800);
updateCommData();

// --- 5. PERIPHERALS & ENERGY ---
function setPeriPower(name, level) {
    const text = document.getElementById(`${name}-val`) || document.getElementById(`${name}-batt-val`);
    const bar = document.getElementById(`${name}-bar`);
    if (text) text.innerText = `${level}%`;
    if (bar) bar.style.width = `${level}%`;
}
setPeriPower('headset', 100); 
setPeriPower('kb', 100); 
setPeriPower('mouse', 100);

const diskText = document.getElementById('disk-usage-raw') || document.getElementById('disk-usage');
const diskBar = document.getElementById('disk-level-bar') || document.getElementById('disk-level');
if (diskText) diskText.innerText = "1.07 / 1.86T";
if (diskBar) diskBar.style.width = "57%";

// --- 6. DUAL PIXELATED FAN ANIMATION ---
const fanTop = document.getElementById('fan-canvas-top');
const fanBottom = document.getElementById('fan-canvas-bottom');
const fCtxTop = fanTop?.getContext('2d');
const fCtxBottom = fanBottom?.getContext('2d');

let fanAngle = 0;
function drawDualFans() {
    if (!fCtxTop || !fCtxBottom) return;
    fCtxTop.clearRect(0, 0, 120, 120);
    fCtxBottom.clearRect(0, 0, 120, 120);
    fanAngle += 0.035; 

    const drawMatrix = (ctx) => {
        for (let x = 0; x <= 120; x += 4) {
            for (let y = 0; y <= 120; y += 4) {
                const dx = x - 60;
                const dy = y - 60;
                const distSq = dx * dx + dy * dy;
                if (distSq < 45 * 45) {
                    const pixelAngle = Math.atan2(dy, dx) + fanAngle;
                    const normalizedAngle = ((pixelAngle % (Math.PI * 2 / 3)) + (Math.PI * 2 / 3)) % (Math.PI * 2 / 3);
                    let isBlade = (normalizedAngle < 0.6 || distSq < 8 * 8);
                    ctx.fillStyle = isBlade ? theme.accentOne : theme.accentThree;
                    ctx.fillRect(x, y, 2, 2);
                }
            }
        }
    };
    drawMatrix(fCtxTop);
    drawMatrix(fCtxBottom);
    requestAnimationFrame(drawDualFans);
}
drawDualFans();

// --- 7. NATIVE SYSTEM BATTERY ---
async function initSystemBattery() {
    try {
        const battery = await navigator.getBattery();
        const update = () => {
            const level = Math.round(battery.level * 100);
            const bPct = document.getElementById('batt-pct');
            const bBar = document.getElementById('battery-level-bar') || document.getElementById('battery-level');
            if(bPct) bPct.innerText = `${level}%`;
            if(bBar) bBar.style.width = `${level}%`;
        };
        update();
        battery.addEventListener('levelchange', update);
    } catch (e) {}
}
initSystemBattery();

const { exec } = require('child_process');

// --- RNG MODULE ---
let rngPage = localStorage.getItem('rng_page') || 'coinflip';

function applyRngPage(page, broadcast = true) {
    rngPage = page;
    document.querySelectorAll('.rng-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
    });
    document.querySelectorAll('.rng-page').forEach(pageEl => {
        pageEl.style.display = (pageEl.id === `rng-page-${page}`) ? 'flex' : 'none';
    });
    if (broadcast) localStorage.setItem('rng_page', page);
}

document.querySelectorAll('.rng-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => applyRngPage(btn.dataset.page));
});

applyRngPage(rngPage, false);
// --- COIN FLIP ---
const coinEl = document.getElementById('coin');
const coinResultEl = document.getElementById('coin-result');
const coinFlipBtn = document.getElementById('coin-flip-btn');
let coinRotation = 0;

function animateCoinToResult(result, broadcast = true) {
    const currentMod = ((coinRotation % 360) + 360) % 360;
    const desiredMod = result === 'heads' ? 0 : 180;
    const delta = ((desiredMod - currentMod) % 360 + 360) % 360;

    coinRotation += (360 * 4) + delta;

    if (coinEl) coinEl.style.transform = `rotateY(${coinRotation}deg)`;

    setTimeout(() => {
        if (coinResultEl) coinResultEl.innerText = result.toUpperCase();
    }, 1000);

    if (broadcast) {
        localStorage.setItem('coin_flip_trigger', JSON.stringify({
            result: result,
            at: Date.now()
        }));
    }
}

if (coinFlipBtn) {
    coinFlipBtn.addEventListener('click', () => {
        const result = Math.random() < 0.5 ? 'heads' : 'tails';
        animateCoinToResult(result, true);
    });
}
// --- DICE ROLL ---
let diceCount = parseInt(localStorage.getItem('dice_count'), 10) || 1;

const diceGrid = document.getElementById('dice-grid');
const diceResultEl = document.getElementById('dice-result');
const diceRollBtn = document.getElementById('dice-roll-btn');
const diceCountDisplay = document.getElementById('dice-count-display');
const diceCountMinus = document.getElementById('dice-count-minus');
const diceCountPlus = document.getElementById('dice-count-plus');

const dieFaceNames = {
    1: 'six_sided_dice_one.webp',
    2: 'six_sided_dice_two.webp',
    3: 'six_sided_dice_three.webp',
    4: 'six_sided_dice_four.webp',
    5: 'six_sided_dice_five.webp',
    6: 'six_sided_dice_six.webp'
};

const diceLayouts = {
    1: [1],
    2: [2],
    3: [1, 2],
    4: [2, 2],
    5: [2, 3],
    6: [3, 3]
};

function buildDiceGrid(count) {
    if (!diceGrid) return;
    diceGrid.innerHTML = '';
    const rows = diceLayouts[count] || [count];
    let dieIndex = 0;

    rows.forEach(rowSize => {
        const row = document.createElement('div');
        row.className = 'dice-row';
        for (let i = 0; i < rowSize; i++) {
            const wrapper = document.createElement('div');
            wrapper.className = 'die-wrapper';
            wrapper.dataset.dieIndex = dieIndex;

            const img = document.createElement('img');
            img.className = 'die-img-inner';
            img.src = `../assets/images/${dieFaceNames[1]}`;

            wrapper.appendChild(img);
            row.appendChild(wrapper);
            dieIndex++;
        }
        diceGrid.appendChild(row);
    });
}

function applyDiceCountUI(count) {
    if (diceCountDisplay) diceCountDisplay.innerText = count;
    buildDiceGrid(count);
}

applyDiceCountUI(diceCount);

if (diceCountMinus) {
    diceCountMinus.addEventListener('click', () => {
        diceCount = Math.max(1, diceCount - 1);
        localStorage.setItem('dice_count', diceCount.toString());
        applyDiceCountUI(diceCount);
    });
}

if (diceCountPlus) {
    diceCountPlus.addEventListener('click', () => {
        diceCount = Math.min(6, diceCount + 1);
        localStorage.setItem('dice_count', diceCount.toString());
        applyDiceCountUI(diceCount);
    });
}

function animateDiceToResults(results, broadcast = true) {
    const dieWrappers = document.querySelectorAll('#dice-grid .die-wrapper');
    dieWrappers.forEach((wrapper, i) => {
        const img = wrapper.querySelector('.die-img-inner');
        const value = results[i];
        if (img) {
            img.style.transform = `rotate(${Math.random() * 360 + 720}deg)`;
            img.src = `../assets/images/${dieFaceNames[value]}`;
        }
    });

    const total = results.reduce((sum, v) => sum + v, 0);
    setTimeout(() => {
        if (diceResultEl) diceResultEl.innerText = total;
    }, 600);

    if (broadcast) {
        localStorage.setItem('dice_roll_trigger', JSON.stringify({
            results: results,
            count: results.length,
            at: Date.now()
        }));
    }
}

if (diceRollBtn) {
    diceRollBtn.addEventListener('click', () => {
        const results = [];
        for (let i = 0; i < diceCount; i++) {
            results.push(Math.floor(Math.random() * 6) + 1);
        }
        animateDiceToResults(results, true);
    });
}
// --- NUMBER GENERATOR ---
const numgenDisplay = document.getElementById('numgen-display');
const numgenMin = document.getElementById('numgen-min');
const numgenMax = document.getElementById('numgen-max');
const numgenBtn = document.getElementById('numgen-btn');

if (numgenMin) numgenMin.value = localStorage.getItem('numgen_min') || numgenMin.value;
if (numgenMax) numgenMax.value = localStorage.getItem('numgen_max') || numgenMax.value;

[numgenMin, numgenMax].forEach(input => {
    if (!input) return;
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
        input.value = input.value.replace(/[^0-9\-]/g, '');
        const key = input.id === 'numgen-min' ? 'numgen_min' : 'numgen_max';
        localStorage.setItem(key, input.value);
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            input.blur();
        }
    });
});

function animateNumgenToResult(result, broadcast = true) {
    if (numgenDisplay) numgenDisplay.innerText = result;
    if (broadcast) {
        localStorage.setItem('numgen_trigger', JSON.stringify({
            result: result,
            at: Date.now()
        }));
    }
}

if (numgenBtn) {
    numgenBtn.addEventListener('click', () => {
        const min = parseInt(numgenMin.value, 10) || 0;
        const max = parseInt(numgenMax.value, 10) || 0;
        const lo = Math.min(min, max);
        const hi = Math.max(min, max);
        const result = Math.floor(Math.random() * (hi - lo + 1)) + lo;
        animateNumgenToResult(result, true);
    });
}
// --- SYNC LISTENER ---
window.addEventListener('storage', (e) => {
    if (e.key === 'rng_page') {
        applyRngPage(e.newValue, false);
    }
    if (e.key === 'coin_flip_trigger') {
        const data = JSON.parse(e.newValue);
        animateCoinToResult(data.result, false);
    }
    if (e.key === 'dice_roll_trigger') {
        const data = JSON.parse(e.newValue);
        if (data.count !== diceCount) {
            diceCount = data.count;
            applyDiceCountUI(diceCount);
        }
        animateDiceToResults(data.results, false);
    }
    if (e.key === 'dice_count') {
        diceCount = parseInt(e.newValue, 10);
        applyDiceCountUI(diceCount);
    }
    if (e.key === 'numgen_trigger') {
        const data = JSON.parse(e.newValue);
        animateNumgenToResult(data.result, false);
    }
    if (e.key === 'numgen_min' && numgenMin) numgenMin.value = e.newValue;
    if (e.key === 'numgen_max' && numgenMax) numgenMax.value = e.newValue;
    if (e.key === 'media_video_alt') {
        applyVideoAlt(e.newValue, false);
    }
    if (e.key === 'media_logo_alt') {
        applyLogoAlt(e.newValue, false);
    }
});

// LAUNCHERS
const appConfig = {
    'discord': { 
        process: 'Discord.exe',
        command: `start "" "%LocalAppData%\\Discord\\Update.exe" --processStart Discord.exe` 
    },
    'spotify': { 
        process: 'Spotify.exe', 
        command: 'start spotify' 
    },
    'chrome': { 
        process: 'chrome.exe', 
        command: 'start chrome' 
    },
    'figma': { 
        process: 'Figma.exe',
        command: `start "" "%LocalAppData%\\Figma\\Figma.exe"` 
    },
    'krita': { 
        process: 'krita.exe',
        command: `start "" "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\\Krita\\Krita (x64).lnk"` 
    },
    'blender': { 
        process: 'blender.exe',
        command: `start "" "C:\\Users\\rober\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs\\Blender\\Blender 5.0.lnk"` 
    },
    'steam': { 
        process: 'steam.exe',
        command: 'start steam://open/main' 
    },
    'riot-games': { 
        process: 'RiotClientServices.exe',
        command: `start "" "C:\\Riot Games\\Riot Client\\RiotClientServices.exe"` 
    },
    'epic-games': { 
        process: 'EpicGamesLauncher.exe',
        command: 'start com.epicgames.launcher://' 
    }
};

function launch(appID) {
    const app = appConfig[appID];
    if (!app) return;

    const checkCmd = `powershell "Get-Process ${app.process.replace('.exe', '')} -ErrorAction SilentlyContinue"`;

    exec(checkCmd, (err, stdout) => {
        if (stdout.trim().length > 0) {
            console.warn(`${appID} is already active.`);
            const btn = document.getElementById(appID);
            if (btn) {
                btn.style.borderColor = "red";
                setTimeout(() => btn.style.borderColor = theme.accentOne, 1000);
            }
            return;
        }

        exec(app.command, (launchErr) => {
            if (launchErr) console.error(`Error:`, launchErr);
        });
    });
}

// --- UNIT CONVERTER ---
const UC_CATEGORIES = {
    distance: {
        title: 'Distance',
        units: {
            in: { label: 'Inches', suffix: 'in', factor: 0.0254 },
            ft: { label: 'Feet', suffix: 'ft', factor: 0.3048 },
            mi: { label: 'Miles', suffix: 'mi', factor: 1609.344 },
            cm: { label: 'Centimeters', suffix: 'cm', factor: 0.01 },
            m:  { label: 'Meters', suffix: 'm', factor: 1 },
            km: { label: 'Kilometers', suffix: 'km', factor: 1000 }
        }
    },
    weight: {
        title: 'Weight',
        units: {
            oz: { label: 'Ounces', suffix: 'oz', factor: 28.3495 },
            lb: { label: 'Pounds', suffix: 'lb', factor: 453.592 },
            g:  { label: 'Grams', suffix: 'g', factor: 1 },
            kg: { label: 'Kilograms', suffix: 'kg', factor: 1000 },
            t:  { label: 'Metric Tons', suffix: 't', factor: 1000000 }
        }
    },
    volume: {
        title: 'Volume',
        units: {
            floz: { label: 'Fluid Ounces', suffix: 'fl oz', factor: 29.5735 },
            cup:  { label: 'Cups', suffix: 'cup', factor: 236.588 },
            pt:   { label: 'Pints', suffix: 'pt', factor: 473.176 },
            gal:  { label: 'Gallons', suffix: 'gal', factor: 3785.41 },
            mL:   { label: 'Milliliters', suffix: 'mL', factor: 1 },
            L:    { label: 'Liters', suffix: 'L', factor: 1000 }
        }
    },
    speed: {
        title: 'Speed',
        units: {
            mph:   { label: 'Miles/Hour', suffix: 'mph', factor: 0.44704 },
            knots: { label: 'Knots', suffix: 'kn', factor: 0.514444 },
            kmh:   { label: 'KM/Hour', suffix: 'km/h', factor: 0.277778 },
            mps:   { label: 'Meters/Sec', suffix: 'm/s', factor: 1 },
            mach:  { label: 'Mach', suffix: 'mach', factor: 343 }
        }
    },
    cooking: {
        title: 'Cooking',
        units: {
            tsp:  { label: 'Teaspoons', suffix: 'tsp', factor: 4.92892 },
            tbsp: { label: 'Tablespoons', suffix: 'tbsp', factor: 14.7868 },
            floz: { label: 'Fluid Ounces', suffix: 'fl oz', factor: 29.5735 },
            cup:  { label: 'Cups', suffix: 'cup', factor: 236.588 },
            pt:   { label: 'Pints', suffix: 'pt', factor: 473.176 },
            mL:   { label: 'Milliliters', suffix: 'mL', factor: 1 }
        }
    },
    temperature: {
        title: 'Temperature',
        special: 'temp',
        units: {
            f: { label: 'Fahrenheit', suffix: '\u00B0F' },
            r: { label: 'Rankine', suffix: '\u00B0R' },
            c: { label: 'Celsius', suffix: '\u00B0C' },
            k: { label: 'Kelvin', suffix: '\u00B0K' }
        }
    },
    time: {
        title: 'Time',
        units: {
            ms:  { label: 'Milliseconds', suffix: 'ms', factor: 0.001 },
            sec: { label: 'Seconds', suffix: 'sec', factor: 1 },
            min: { label: 'Minutes', suffix: 'min', factor: 60 },
            hr:  { label: 'Hours', suffix: 'hr', factor: 3600 },
            day: { label: 'Days', suffix: 'day', factor: 86400 }
        }
    },
    currency: {
        title: 'Currency',
        units: {
            usd: { label: 'US Dollar', suffix: 'USD', factor: 1 },
            eur: { label: 'Euro', suffix: 'EUR', factor: 1 / 0.92 },
            gbp: { label: 'British Pound', suffix: 'GBP', factor: 1 / 0.79 },
            jpy: { label: 'Japanese Yen', suffix: 'JPY', factor: 1 / 156 },
            cny: { label: 'Chinese Yuan', suffix: 'CNY', factor: 1 / 7.25 },
            cad: { label: 'Canadian Dollar', suffix: 'CAD', factor: 1 / 1.37 }
        }
    }
};

const UC_DEFAULTS = {
    distance: { unit: 'mi', value: 1 },
    weight: { unit: 'lb', value: 1 },
    volume: { unit: 'cup', value: 1 },
    speed: { unit: 'mph', value: 60 },
    cooking: { unit: 'cup', value: 1 },
    temperature: { unit: 'f', value: 32 },
    time: { unit: 'min', value: 1 },
    currency: { unit: 'usd', value: 1 }
};

let ucCategory = localStorage.getItem('uc_category') || 'distance';

function formatUcNumber(n) {
    if (!isFinite(n)) return '0';
    const rounded = Math.round(n * 10000) / 10000;
    return rounded.toString();
}

function filterNumericInput(input, catKey) {
    const allowNegative = catKey === 'temperature';
    let val = input.value;
    let cleaned = val.replace(allowNegative ? /[^0-9.\-]/g : /[^0-9.]/g, '');

    const firstDot = cleaned.indexOf('.');
    if (firstDot !== -1) {
        cleaned = cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
    }
    if (allowNegative) {
        const neg = cleaned.startsWith('-');
        cleaned = cleaned.replace(/-/g, '');
        if (neg) cleaned = '-' + cleaned;
    }
    input.value = cleaned;
}

function recalcLinear(catKey, changedUnit, value) {
    const cat = UC_CATEGORIES[catKey];
    const factor = cat.units[changedUnit].factor;
    const baseValue = value * factor;

    Object.keys(cat.units).forEach(key => {
        if (key === changedUnit) return;
        const input = document.querySelector(`.uc-input[data-unit="${key}"][data-cat="${catKey}"]`);
        if (!input || document.activeElement === input) return;
        const result = baseValue / cat.units[key].factor;
        input.value = formatUcNumber(result);
    });
}

function recalcTemperature(unit, value) {
    let c;
    if (unit === 'f') c = (value - 32) * 5 / 9;
    else if (unit === 'k') c = value - 273.15;
    else if (unit === 'r') c = (value - 491.67) * 5 / 9;
    else c = value;

    const map = {
        f: c * 9 / 5 + 32,
        c: c,
        k: c + 273.15,
        r: (c + 273.15) * 9 / 5
    };
    Object.keys(map).forEach(u => {
        if (u === unit) return;
        const input = document.querySelector(`.uc-input[data-unit="${u}"][data-cat="temperature"]`);
        if (!input || document.activeElement === input) return;
        input.value = formatUcNumber(map[u]);
    });
}

function renderUcRows(catKey) {
    const cat = UC_CATEGORIES[catKey];
    const container = document.getElementById('uc-rows');
    if (!container) return;
    container.innerHTML = '';

    Object.keys(cat.units).forEach(unitKey => {
        const unit = cat.units[unitKey];
        const row = document.createElement('div');
        row.className = 'uc-row';
        row.innerHTML = `
            <span class="uc-label">${unit.label}</span>
            <input type="text" class="uc-input" data-unit="${unitKey}" data-cat="${catKey}" inputmode="decimal">
            <span class="uc-suffix">${unit.suffix}</span>
        `;
        container.appendChild(row);
    });

    const seed = UC_DEFAULTS[catKey];
    const seedInput = container.querySelector(`.uc-input[data-unit="${seed.unit}"]`);
    if (seedInput) seedInput.value = seed.value;

    if (cat.special === 'temp') {
        recalcTemperature(seed.unit, seed.value);
    } else {
        recalcLinear(catKey, seed.unit, seed.value);
    }

    container.querySelectorAll('.uc-input').forEach(input => {
        input.addEventListener('focus', () => input.select());

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                input.blur();
            }
        });

        input.addEventListener('input', (e) => {
            filterNumericInput(e.target, catKey);
            const val = e.target.value;
            if (val === '' || val === '-' || val === '.') return;
            const num = parseFloat(val);
            if (isNaN(num)) return;

            if (cat.special === 'temp') {
                recalcTemperature(e.target.dataset.unit, num);
            } else {
                recalcLinear(catKey, e.target.dataset.unit, num);
            }

            // Broadcast this edit to the other window
            localStorage.setItem('uc_value_sync', JSON.stringify({
                cat: catKey,
                unit: e.target.dataset.unit,
                value: num,
                at: Date.now()
            }));
        });
    });
}

function ucSetCategory(catKey, broadcast = true) {
    ucCategory = catKey;
    const titleEl = document.getElementById('uc-title');
    if (titleEl) titleEl.innerText = UC_CATEGORIES[catKey].title;

    renderUcRows(catKey);

    document.querySelectorAll('.uc-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cat === catKey);
    });

    if (broadcast) localStorage.setItem('uc_category', catKey);
}

document.querySelectorAll('.uc-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => ucSetCategory(btn.dataset.cat));
});

window.addEventListener('storage', (e) => {
    if (e.key === 'uc_category') {
        ucSetCategory(e.newValue, false);
    }
    if (e.key === 'uc_value_sync') {
        const data = JSON.parse(e.newValue);

        // If this window is on a different category, switch to match first
        if (ucCategory !== data.cat) {
            ucSetCategory(data.cat, false);
        }

        // Write the value into the matching input, then run the conversion
        const sourceInput = document.querySelector(`.uc-input[data-unit="${data.unit}"][data-cat="${data.cat}"]`);
        if (sourceInput && document.activeElement !== sourceInput) {
            sourceInput.value = data.value;
        }

        if (UC_CATEGORIES[data.cat].special === 'temp') {
            recalcTemperature(data.unit, data.value);
        } else {
            recalcLinear(data.cat, data.unit, data.value);
        }
    }
});

function ucSetCategory(catKey, broadcast = true) {
    ucCategory = catKey;
    const titleEl = document.getElementById('uc-title');
    if (titleEl) titleEl.innerText = UC_CATEGORIES[catKey].title;

    renderUcRows(catKey);

    document.querySelectorAll('.uc-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cat === catKey);
    });

    if (broadcast) localStorage.setItem('uc_category', catKey);
}

document.querySelectorAll('.uc-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => ucSetCategory(btn.dataset.cat));
});

window.addEventListener('storage', (e) => {
    if (e.key === 'uc_category') {
        ucSetCategory(e.newValue, false);
    }
});

ucSetCategory(ucCategory, false);

// --- LIVE CURRENCY RATES ---
async function fetchCurrencyRates() {
    try {
        const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=EUR,JPY,GBP,CNY,CAD');
        const data = await res.json();
        UC_CATEGORIES.currency.units.eur.factor = 1 / data.rates.EUR;
        UC_CATEGORIES.currency.units.jpy.factor = 1 / data.rates.JPY;
        UC_CATEGORIES.currency.units.gbp.factor = 1 / data.rates.GBP;
        UC_CATEGORIES.currency.units.cny.factor = 1 / data.rates.CNY;
        UC_CATEGORIES.currency.units.cad.factor = 1 / data.rates.CAD;
    } catch (err) {
        console.error('Currency fetch failed, using fallback rates:', err);
    }
    if (ucCategory === 'currency') renderUcRows('currency');
}

fetchCurrencyRates();
setInterval(fetchCurrencyRates, 3600000);

// Plant Sim
let health = 100;
const decayRate = 0.1;
const tickRate = 10800;

const states = [
    { threshold: 81, label: "LUSH",       file: "Plant_Lush.webp" },
    { threshold: 61, label: "HEALTHY",   file: "Plant_Healthy.webp" },
    { threshold: 41, label: "DRY",        file: "Plant_Dry.webp" },
    { threshold: 21, label: "WILTED",    file: "Plant_Wilted.webp" },
    { threshold: 1,  label: "PERISHING", file: "Plant_Perishing.webp" },
    { threshold: 0,  label: "DEAD",      file: "Plant_Dead.webp" }
];

const hBar = document.getElementById('health-bar');
const hLabel = document.getElementById('health-label');
const hPercent = document.getElementById('health-percent');
const pImg = document.getElementById('plant-image');
const rain = document.getElementById('rain-overlay');
const waterBtn = document.getElementById('water-btn');
const pName = document.getElementById('plant-name');

pImg.draggable = false;

function updatePlant() {
    health = Math.max(0, Math.min(100, health));
    
    hBar.style.width = `${health}%`;
    hPercent.innerText = `${Math.round(health)}%`;

    const currentState = states.find(s => health >= s.threshold) || states[states.length - 1];
    hLabel.innerText = `${currentState.label}`;
    
    if (health <= 0) {
        waterBtn.innerText = 'REVIVE';
        waterBtn.classList.add('dead-state');
    } else {
        waterBtn.innerText = 'WATER';
        waterBtn.classList.remove('dead-state');
    }
    
    const newSrc = `../assets/images/${currentState.file}`;
    
    if (!pImg.src.includes('Plant_Water.webp')) {
        if (!pImg.src.includes(currentState.file)) {
            pImg.src = newSrc;
        }
    }
}

function savePlantState() {
    const data = {
        health: health,
        name: pName.innerText
    };
    localStorage.setItem('plant_sim_data', JSON.stringify(data));
}

function loadPlantState() {
    const saved = localStorage.getItem('plant_sim_data');
    if (saved) {
        const data = JSON.parse(saved);
        health = data.health;
        if (document.activeElement !== pName) {
            pName.innerText = data.name;
        }
        updatePlant();
    }
}

function triggerWateringState() {
    waterBtn.disabled = true;
    
    pImg.src = '../assets/images/Plant_Water.webp';
    
    triggerGlitchEffect();
    triggerRainEffect();

    setTimeout(() => {
        pImg.src = ''; 
        updatePlant();
        
        triggerGlitchEffect();
        // Only re-enable the button if the revive animation isn't currently running
        if (health > 0) {
            waterBtn.disabled = false;
        }
    }, 1000);
}

window.addEventListener('storage', (e) => {
    if (e.key === 'plant_sim_data') {
        loadPlantState();
    }
    if (e.key === 'trigger_rain') {
        triggerRainEffect();
    }
    if (e.key === 'trigger_glitch') {
        triggerGlitchEffect();
    }
    if (e.key === 'trigger_water') {
        triggerWateringState();
    }
});

function triggerRainEffect() {
    rain.style.opacity = "0.5";
    rain.classList.add('active');
    setTimeout(() => {
        rain.classList.remove('active');
        rain.style.opacity = "0";
    }, 2000);
}

function triggerGlitchEffect() {
    const slice = Math.floor(Math.random() * 100);
    pImg.style.transform = `translateX(${Math.random() * 12 - 6}px) skewX(${Math.random() * 20 - 10}deg)`;
    pImg.style.clipPath = `inset(${slice}% 0 ${Math.max(0, 100 - slice - 15)}% 0)`;

    setTimeout(() => {
        pImg.style.filter = ""; 
        pImg.style.transform = "";
        pImg.style.clipPath = "";
    }, 50);
}

waterBtn.addEventListener('click', () => {
    if (waterBtn.disabled) return;

    if (health <= 0) {
        waterBtn.disabled = true; 
        triggerWateringState();

        const reviveInterval = setInterval(() => {
            if (health >= 100) {
                clearInterval(reviveInterval);
                health = 100;
                waterBtn.disabled = false;
                updatePlant();
                savePlantState();
            } else {
                health += 1;
                updatePlant();
                savePlantState();
                localStorage.setItem('plant_sim_data', JSON.stringify({ health: health, name: pName.innerText }));
            }
        }, 40);
    } else {
        const randomHeal = Math.floor(Math.random() * (18 - 12 + 1)) + 12;
        health = Math.min(100, health + randomHeal);
        savePlantState();
        localStorage.setItem('trigger_water', Date.now());
        triggerWateringState();
    }
});

pImg.addEventListener('click', () => {
    if (pImg.src.includes('Plant_Water.webp')) return;

    const damage = Math.floor(Math.random() * (7 - 3 + 1)) + 3;
    health = Math.max(0, health - damage);
    
    triggerGlitchEffect();
    updatePlant();
    savePlantState();

    localStorage.setItem('trigger_glitch', Date.now());
});

pName.addEventListener('keydown', (e) => {
    if (pName.innerText.length >= 8 && e.key !== 'Backspace' && e.key !== 'Delete') {
        e.preventDefault();
    }
    if (e.key === 'Enter') {
        e.preventDefault();
        pName.blur();
    }
});

pName.addEventListener('blur', () => {
    pName.innerText = pName.innerText.replace(/\n/g, " ").trim();
    savePlantState();
});

setInterval(() => {
    if (health > 0) {
        health -= decayRate;
        updatePlant();
        savePlantState();
    }
}, tickRate);

pName.addEventListener('click', () => {
    const range = document.createRange();
    range.selectNodeContents(pName);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
});

loadPlantState();
updatePlant();