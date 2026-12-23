const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Логическое разрешение (единая система координат для ноутбука и телефона)
const GAME_W = 900;
const GAME_H = 700;
canvas.width = GAME_W;
canvas.height = GAME_H;

// UI
const ui = {
    score: document.getElementById('score'),
    combo: document.getElementById('combo'),
    hp: document.getElementById('hp'),
    pulseFill: document.getElementById('pulse-fill'),
    pulseBtn: document.getElementById('pulse-btn'),
    bestScore: document.getElementById('best-score'),
    finalScore: document.getElementById('final-score'),
    finalBest: document.getElementById('final-best'),
    roomCode: document.getElementById('room-code-display'),
    statusText: document.getElementById('status-text'),
    joinStatus: document.getElementById('join-status'),
    codeInput: document.getElementById('code-input'),
    soundBtn: document.getElementById('sound-btn'),
    menu: document.getElementById('menu-screen'),
    host: document.getElementById('host-screen'),
    join: document.getElementById('join-screen'),
    pause: document.getElementById('pause-screen'),
    gameover: document.getElementById('gameover-screen')
};

// Настройки и состояние
let soundEnabled = true;
let highScore = Number(localStorage.getItem('sparkPulseBest') || 0);
ui.bestScore.textContent = highScore;

let peer = null;
let conn = null;
let role = null; // 'host' | 'client' | 'solo'
let running = false;
let paused = false;
let animId = null;

// Игровые переменные
let score = 0;
let hp = 3;
let combo = 1;
let comboTimer = 0;
let pulseCharge = 0; // 0..100
let shockwaves = [];
let frame = 0;
let gridOffset = 0;
let shake = 0;

// Игроки
const p1 = { x: 280, y: 510, r: 19, color: '#00f3ff', trail: [] };
const p2 = { x: 620, y: 510, r: 19, color: '#ff007f', trail: [] };

let enemies = [];
let sparks = [];
let healOrbs = [];
let particles = [];
const keys = {};

// --- ЗВУКОВОЙ ДВИЖОК ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type, dur, vol = 0.08) {
    if (!soundEnabled) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
}

ui.soundBtn.onclick = () => {
    soundEnabled = !soundEnabled;
    ui.soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
};

// --- НАВИГАЦИЯ ПО ЭКРАНАМ ---
function showScreen(screen) {
    [ui.menu, ui.host, ui.join, ui.pause, ui.gameover].forEach(el => el.classList.add('hidden'));
    if (screen) screen.classList.remove('hidden');
}

function cleanupPeer() {
    if (conn) { conn.close(); conn = null; }
    if (peer) { peer.destroy(); peer = null; }
}

function returnToMenu() {
    running = false;
    paused = false;
    cancelAnimationFrame(animId);
    cleanupPeer();
    ui.pulseBtn.classList.add('hidden');
    showScreen(ui.menu);
}

document.getElementById('back-from-host').onclick = returnToMenu;
document.getElementById('back-from-join').onclick = returnToMenu;
document.getElementById('menu-from-pause').onclick = returnToMenu;
document.getElementById('menu-from-over').onclick = returnToMenu;

// --- МУЛЬТИПЛЕЕР (PeerJS) ---
function makeCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

document.getElementById('host-btn').onclick = () => {
    cleanupPeer();
    role = 'host';
    const code = makeCode();
    ui.roomCode.textContent = code;
    ui.statusText.textContent = 'Создание комнаты...';
    showScreen(ui.host);

    peer = new Peer('SPARK-' + code);
    peer.on('open', () => {
        ui.statusText.textContent = 'Готово! Жду подключения девушки...';
    });
    peer.on('connection', (connection) => {
        conn = connection;
        conn.on('open', () => {
            ui.statusText.textContent = 'Подключено! Поехали!';
            setTimeout(() => startGame(), 500);
        });
        conn.on('data', (data) => {
            if (data.type === 'move') {
                p2.x = data.x;
                p2.y = data.y;
            } else if (data.type === 'pulse') {
                triggerShockwave();
            }
        });
        conn.on('close', () => {
            if (running) returnToMenu();
        });
    });
    peer.on('error', (err) => {
        ui.statusText.textContent = 'Ошибка сети: ' + err.type;
    });
};

document.getElementById('join-open-btn').onclick = () => {
    cleanupPeer();
    role = 'client';
    ui.joinStatus.textContent = '';
    ui.codeInput.value = '';
    showScreen(ui.join);
};

document.getElementById('connect-btn').onclick = () => {
    const code = ui.codeInput.value.trim().toUpperCase();
    if (code.length < 4) {
        ui.joinStatus.textContent = 'Введи 4 символа!';
        return;
    }
    ui.joinStatus.textContent = 'Подключаюсь...';
    peer = new Peer();
    peer.on('open', () => {
        conn = peer.connect('SPARK-' + code);
        conn.on('open', () => {
            showScreen(null);
            running = true;
            paused = false;
            loop();
        });
        conn.on('data', (state) => {
            if (state.type === 'state') {
                p1.x = state.p1.x; p1.y = state.p1.y;
                enemies = state.enemies;
                sparks = state.sparks;
                healOrbs = state.healOrbs;
                shockwaves = state.shockwaves;
                score = state.score;
                hp = state.hp;
                combo = state.combo;
                pulseCharge = state.pulseCharge;
                updateHud();

                if (state.over) {
                    showGameOver();
                } else if (state.paused) {
                    paused = true;
                    showScreen(ui.pause);
                } else {
                    paused = false;
                    showScreen(null);
                }
            }
        });
        conn.on('close', () => returnToMenu());
    });
    peer.on('error', () => {
        ui.joinStatus.textContent = 'Комната не найдена. Проверь код!';
    });
};

document.getElementById('solo-btn').onclick = () => {
    cleanupPeer();
    role = 'solo';
    startGame();
};

document.getElementById('restart-btn').onclick = () => {
    if (role === 'host' || role === 'solo') startGame();
};

// --- ПАУЗА ---
function togglePause() {
    if (!running || role === 'client') return;
    paused = !paused;
    showScreen(paused ? ui.pause : null);
    syncState();
    if (!paused) loop();
}
document.getElementById('pause-btn').onclick = togglePause;
document.getElementById('resume-btn').onclick = togglePause;

// --- УПРАВЛЕНИЕ ---
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space' && running && !paused) triggerShockwave();
    if ((e.code === 'KeyP' || e.code === 'Escape') && running) togglePause();
});
window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

function toGameCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: Math.max(22, Math.min(GAME_W - 22, ((clientX - rect.left) / rect.width) * GAME_W)),
        y: Math.max(22, Math.min(GAME_H - 22, ((clientY - rect.top) / rect.height) * GAME_H))
    };
}

canvas.addEventListener('mousemove', (e) => {
    if (!running || paused || role === 'client') return;
    const pos = toGameCoords(e.clientX, e.clientY);
    p1.x = pos.x;
    p1.y = pos.y;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!running || paused) return;
    const pos = toGameCoords(e.touches[0].clientX, e.touches[0].clientY);
    if (role === 'client') {
        p2.x = pos.x;
        p2.y = pos.y;
        if (conn && conn.open) conn.send({ type: 'move', x: p2.x, y: p2.y });
    } else {
        p1.x = pos.x;
        p1.y = pos.y;
    }
}, { passive: false });

ui.pulseBtn.onclick = () => {
    if (!running || paused) return;
    if (role === 'client') {
        if (conn && conn.open && pulseCharge >= 100) conn.send({ type: 'pulse' });
    } else {
        triggerShockwave();
    }
};

// --- ИГРОВОЙ ПРОЦЕСС ---
function startGame() {
    score = 0; hp = 3; combo = 1; comboTimer = 0; pulseCharge = 0; frame = 0; shake = 0;
    enemies = []; sparks = []; healOrbs = []; particles = []; shockwaves = [];
    p1.x = 280; p1.y = 510; p1.trail = [];
    p2.x = 620; p2.y = 510; p2.trail = [];
    paused = false;
    running = true;
    showScreen(null);
    updateHud();
    playTone(440, 'triangle', 0.18, 0.08);
    cancelAnimationFrame(animId);
    loop();
}

function updateHud() {
    ui.score.textContent = score;
    ui.combo.textContent = `x${combo}`;
    ui.hp.textContent = hp;
    ui.pulseFill.style.width = `${Math.min(100, pulseCharge)}%`;
    if (pulseCharge >= 100 && running && !paused) {
        ui.pulseBtn.classList.remove('hidden');
    } else {
        ui.pulseBtn.classList.add('hidden');
    }
}

function boom(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 9,
            vy: (Math.random() - 0.5) * 9,
            life: 1,
            color,
            size: Math.random() * 3.5 + 2
        });
    }
}

function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function triggerShockwave() {
    if (pulseCharge < 100) return;
    pulseCharge = 0;
    shake = 14;
    shockwaves.push({ x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2, r: 20, alpha: 1 });
    playTone(180, 'sawtooth', 0.35, 0.12);
    playTone(720, 'sine', 0.25, 0.1);

    // Уничтожаем всех врагов на экране
    enemies.forEach(e => {
        boom(e.x, e.y, '#ffe600', 12);
        score += 15 * combo;
    });
    enemies = [];
    updateHud();
}

function syncState(over = false) {
    if (role === 'host' && conn && conn.open) {
        conn.send({
            type: 'state',
            p1: { x: p1.x, y: p1.y },
            enemies, sparks, healOrbs, shockwaves,
            score, hp, combo, pulseCharge,
            over, paused
        });
    }
}

function showGameOver() {
    running = false;
    ui.pulseBtn.classList.add('hidden');
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('sparkPulseBest', highScore);
        ui.bestScore.textContent = highScore;
    }
    ui.finalScore.textContent = `СЧЁТ: ${score}`;
    ui.finalBest.textContent = highScore;
    showScreen(ui.gameover);
}

function updateHost() {
    frame++;
    if (shake > 0) shake *= 0.85;

    // Клавиатура для ноутбука (P1)
    const speed = 7.5;
    if (keys['KeyA'] || keys['ArrowLeft']) p1.x = Math.max(22, p1.x - speed);
    if (keys['KeyD'] || keys['ArrowRight']) p1.x = Math.min(GAME_W - 22, p1.x + speed);
    if (keys['KeyW'] || keys['ArrowUp']) p1.y = Math.max(22, p1.y - speed);
    if (keys['KeyS'] || keys['ArrowDown']) p1.y = Math.min(GAME_H - 22, p1.y + speed);

    // Авто-пилот напарника для одиночного теста
    if (role === 'solo') {
        p2.x = 450 + Math.sin(frame * 0.025) * 260;
        p2.y = 430 + Math.cos(frame * 0.032) * 110;
    }

    // Таймер комбо
    if (comboTimer > 0) {
        comboTimer--;
        if (comboTimer === 0) combo = 1;
    }

    // Шлейфы
    [p1, p2].forEach(p => {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 10) p.trail.shift();
    });

    // Спавн объектов
    const spawnRate = Math.max(22, 62 - Math.floor(score / 180) * 4);
    if (frame % spawnRate === 0) {
        enemies.push({
            x: Math.random() * (GAME_W - 90) + 45,
            y: -28,
            r: Math.random() * 6 + 18,
            vy: 2.3 + Math.random() * 1.8 + Math.min(3.5, score * 0.0025)
        });
    }
    if (frame % 105 === 0) {
        sparks.push({ x: Math.random() * (GAME_W - 90) + 45, y: -20, r: 12, vy: 2.9 });
    }
    if (frame % 620 === 0 && hp < 5) {
        healOrbs.push({ x: Math.random() * (GAME_W - 90) + 45, y: -20, r: 13, vy: 2.4 });
    }

    // Враги
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.y += e.vy;

        if (distToSegment(e.x, e.y, p1.x, p1.y, p2.x, p2.y) < e.r + 7) {
            boom(e.x, e.y, '#00f3ff', 14);
            playTone(540 + combo * 40, 'sine', 0.1, 0.05);
            score += 10 * combo;
            combo = Math.min(8, combo + 1);
            comboTimer = 150;
            pulseCharge = Math.min(100, pulseCharge + 5);
            enemies.splice(i, 1);
            continue;
        }

        if (e.y > GAME_H + 25) {
            hp--;
            combo = 1;
            shake = 10;
            playTone(150, 'sawtooth', 0.25, 0.11);
            enemies.splice(i, 1);
            if (hp <= 0) {
                updateHud();
                syncState(true);
                showGameOver();
                return;
            }
        }
    }

    // Искры (заряжают импульс)
    for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.y += s.vy;
        if (distToSegment(s.x, s.y, p1.x, p1.y, p2.x, p2.y) < s.r + 12) {
            boom(s.x, s.y, '#ffe600', 16);
            playTone(920, 'triangle', 0.14, 0.07);
            score += 25 * combo;
            pulseCharge = Math.min(100, pulseCharge + 22);
            sparks.splice(i, 1);
            continue;
        }
        if (s.y > GAME_H + 20) sparks.splice(i, 1);
    }

    // Зелёные ядра (лечение)
    for (let i = healOrbs.length - 1; i >= 0; i--) {
        const h = healOrbs[i];
        h.y += h.vy;
        if (distToSegment(h.x, h.y, p1.x, p1.y, p2.x, p2.y) < h.r + 12) {
            boom(h.x, h.y, '#00ff88', 18);
            playTone(760, 'sine', 0.2, 0.08);
            hp = Math.min(5, hp + 1);
            healOrbs.splice(i, 1);
            continue;
        }
        if (h.y > GAME_H + 20) healOrbs.splice(i, 1);
    }

    updateHud();
    if (frame % 2 === 0) syncState(false);
}

function draw() {
    ctx.save();
    if (shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    ctx.clearRect(0, 0, GAME_W, GAME_H);

    // Анимированная сетка
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.06)';
    ctx.lineWidth = 1;
    gridOffset = (gridOffset + 1.5) % 50;
    for (let x = 0; x < GAME_W; x += 50) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GAME_H); ctx.stroke();
    }
    for (let y = gridOffset; y < GAME_H; y += 50) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(GAME_W, y); ctx.stroke();
    }

    // Ударные волны
    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += 24;
        sw.alpha -= 0.03;
        if (sw.alpha <= 0) { shockwaves.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = `rgba(255, 230, 0, ${sw.alpha})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // Энергетический луч между игроками
    const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
    grad.addColorStop(0, '#00f3ff');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(1, '#ff007f');
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 6 + Math.sin(frame * 0.25) * 2;
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();

    // Игроки и их шлейфы
    [p1, p2].forEach(p => {
        if (role !== 'client') {
            p.trail.forEach((pos, idx) => {
                ctx.fillStyle = p.color;
                ctx.globalAlpha = (idx / p.trail.length) * 0.28;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, p.r * (idx / p.trail.length), 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
        }
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Враги
    enemies.forEach(e => {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 40, 80, 0.26)';
        ctx.strokeStyle = '#ff2850';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff2850';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    });

    // Искры
    sparks.forEach(s => {
        ctx.save();
        ctx.fillStyle = '#ffe600';
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 16;
        ctx.translate(s.x, s.y);
        ctx.rotate(frame * 0.06);
        ctx.fillRect(-s.r * 0.7, -s.r * 0.7, s.r * 1.4, s.r * 1.4);
        ctx.restore();
    });

    // Лечение
    healOrbs.forEach(h => {
        ctx.save();
        ctx.fillStyle = '#00ff88';
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Частицы
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.035;
        if (pt.life <= 0) { particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    ctx.restore();
}

function loop() {
    if (!running || paused) return;
    if (role !== 'client') updateHost();
    draw();
    animId = requestAnimationFrame(loop);
}