(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const menuOverlay = document.getElementById("menuOverlay");
  const hud = document.getElementById("hud");
  const touchControls = document.getElementById("touchControls");

  const recordEl = document.getElementById("recordValue");
  const scoreEl = document.getElementById("scoreValue");
  const modeEl = document.getElementById("modeLabel");

  const btnHost = document.getElementById("btnHost");
  const btnJoin = document.getElementById("btnJoin");
  const btnSolo = document.getElementById("btnSolo");
  const btnMenu = document.getElementById("btnMenu");
  const btnPulse = document.getElementById("btnPulse");

  const RECORD_KEY = "spark_pulse_record_v1";
  let record = Number(localStorage.getItem(RECORD_KEY) || 0);
  recordEl.textContent = String(record);

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let running = false;
  let mode = "СОЛО";
  let score = 0;
  let pulseTimer = 0;

  const keys = { up: false, down: false, left: false, right: false };
  const player = { x: 0, y: 0, r: 16, speed: 260 };
  const partner = { x: 0, y: 0, r: 14 };
  const sparks = [];

  function isTouchDevice() {
    return window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  }

  function resizeCanvas() {
    const vv = window.visualViewport;
    viewW = Math.round(vv ? vv.width : window.innerWidth);
    viewH = Math.round(vv ? vv.height : window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!player.x && !player.y) {
      player.x = viewW * 0.42;
      player.y = viewH * 0.5;
    } else {
      player.x = Math.min(Math.max(player.r + 12, player.x), viewW - player.r - 12);
      player.y = Math.min(Math.max(player.r + 12, player.y), viewH - player.r - 12);
    }
  }

  function spawnSparks(count = 10) {
    sparks.length = 0;
    const pad = 48;
    for (let i = 0; i < count; i++) {
      sparks.push({
        x: pad + Math.random() * Math.max(40, viewW - pad * 2),
        y: pad + Math.random() * Math.max(40, viewH - pad * 2),
        r: 7
      });
    }
  }

  function startGame(nextMode) {
    mode = nextMode;
    score = 0;
    scoreEl.textContent = "0";
    modeEl.textContent = mode;
    running = true;

    resizeCanvas();
    player.x = viewW * 0.45;
    player.y = viewH * 0.52;
    spawnSparks(12);

    menuOverlay.classList.remove("is-active");
    hud.classList.add("is-visible");
    touchControls.classList.toggle("is-visible", isTouchDevice());
  }

  function openMenu() {
    running = false;
    menuOverlay.classList.add("is-active");
    hud.classList.remove("is-visible");
    touchControls.classList.remove("is-visible");
  }

  function triggerPulse() {
    if (!running) return;
    pulseTimer = 0.35;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const dx = sparks[i].x - player.x;
      const dy = sparks[i].y - player.y;
      if (Math.hypot(dx, dy) < 140) {
        sparks.splice(i, 1);
        score += 15;
      }
    }
    if (sparks.length < 5) spawnSparks(10);
    updateRecord();
  }

  function updateRecord() {
    if (score > record) {
      record = score;
      localStorage.setItem(RECORD_KEY, String(record));
      recordEl.textContent = String(record);
    }
    scoreEl.textContent = String(score);
  }

  // Клавиатура
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") keys.up = true;
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") keys.down = true;
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = true;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = true;
    if (e.code === "Space") triggerPulse();
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") keys.up = false;
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") keys.down = false;
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
  });

  // Сенсорные кнопки
  document.querySelectorAll(".pad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const onPress = (e) => {
      e.preventDefault();
      keys[dir] = true;
    };
    const onRelease = (e) => {
      e.preventDefault();
      keys[dir] = false;
    };
    btn.addEventListener("pointerdown", onPress);
    btn.addEventListener("pointerup", onRelease);
    btn.addEventListener("pointercancel", onRelease);
    btn.addEventListener("pointerleave", onRelease);
  });

  btnPulse.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    triggerPulse();
  });

  btnHost.addEventListener("click", () => startGame("КООП · ХОСТ"));
  btnJoin.addEventListener("click", () => startGame("КООП · ТЕЛЕФОН"));
  btnSolo.addEventListener("click", () => startGame("СОЛО"));
  btnMenu.addEventListener("click", openMenu);

  window.addEventListener("resize", resizeCanvas);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resizeCanvas);
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, viewW, viewH);

    // Сетка фона
    ctx.strokeStyle = "rgba(34, 230, 255, 0.08)";
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = 0; x < viewW; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, viewH);
      ctx.stroke();
    }
    for (let y = 0; y < viewH; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }

    if (running) {
      let mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      let my = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      if (mx && my) {
        mx *= Math.SQRT1_2;
        my *= Math.SQRT1_2;
      }

      player.x = Math.min(Math.max(player.r + 12, player.x + mx * player.speed * dt), viewW - player.r - 12);
      player.y = Math.min(Math.max(player.r + 12, player.y + my * player.speed * dt), viewH - player.r - 12);

      // Второе ядро (напарник/бот для локального теста)
      const angle = now * 0.0022;
      partner.x = player.x + Math.cos(angle) * 72;
      partner.y = player.y + Math.sin(angle) * 72;

      // Луч между ядрами
      ctx.strokeStyle = "rgba(255, 46, 147, 0.65)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(partner.x, partner.y);
      ctx.stroke();

      // Сбор искр
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (Math.hypot(s.x - player.x, s.y - player.y) < player.r + s.r + 4) {
          sparks.splice(i, 1);
          score += 10;
          updateRecord();
        }
      }
      if (sparks.length === 0) spawnSparks(10);

      // Отрисовка искр
      ctx.fillStyle = "#ffd426";
      for (const s of sparks) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Импульс
      if (pulseTimer > 0) {
        pulseTimer -= dt;
        const radius = (0.35 - pulseTimer) * 420;
        ctx.strokeStyle = `rgba(34, 230, 255, ${Math.max(0, pulseTimer / 0.35)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ядра
      ctx.fillStyle = "#22e6ff";
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff2e93";
      ctx.beginPath();
      ctx.arc(partner.x, partner.y, partner.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(loop);
  }

  resizeCanvas();
  requestAnimationFrame(loop);
})();
