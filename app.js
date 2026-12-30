/* ============ Поздравление · общие функции ============ */

/* ---------- particle background ---------- */
(function initParticles() {
  const cv = document.getElementById('particles');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let w, h, pts, raf;
  function resize() {
    w = cv.width = innerWidth; h = cv.height = innerHeight;
    pts = Array.from({ length: Math.min(110, Math.floor(w * h / 14000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.8 + .4, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      a: Math.random() * .5 + .15,
      c: Math.random() > .5 ? '124,92,255' : '45,226,230'
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, w, h);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.c},${p.a})`;
      ctx.shadowBlur = 10; ctx.shadowColor = `rgba(${p.c},${p.a})`;
      ctx.fill();
    });
    raf = requestAnimationFrame(tick);
  }
  addEventListener('resize', resize);
  resize(); tick();
})();

/* ---------- confetti ---------- */
(function initConfetti() {
  const cv = document.getElementById('confetti');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let confetti = [];
  function resize() { cv.width = innerWidth; cv.height = innerHeight; }
  addEventListener('resize', resize); resize();
  window.burstConfetti = function (n = 1) {
    const colors = ['#7c5cff', '#2de2e6', '#ffd76e', '#ff8fa3', '#ffffff'];
    for (let k = 0; k < 150 * n; k++) {
      confetti.push({
        x: innerWidth / 2 + (Math.random() - .5) * 300, y: innerHeight * .35,
        vx: (Math.random() - .5) * 9, vy: Math.random() * -12 - 2,
        s: Math.random() * 8 + 5, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .3,
        c: colors[Math.floor(Math.random() * colors.length)], life: 130
      });
    }
  };
  (function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    confetti = confetti.filter(p => p.life-- > 0);
    confetti.forEach(p => {
      p.vy += .3; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    });
    requestAnimationFrame(draw);
  })();
})();

/* ---------- toast ---------- */
let toastTimer = null;
window.toast = function (text) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
};

/* ---------- step indicator ---------- */
(function initSteps() {
  const step = parseInt(document.body.dataset.step || '1', 10);
  document.querySelectorAll('.step-pill').forEach((pill, i) => {
    const n = i + 1;
    pill.classList.toggle('active', n === step);
    pill.classList.toggle('done', n < step);
  });
})();

/* ---------- countdown to a specific time today/tomorrow ---------- */
window.startCountdown = function (hour, min, elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const now = new Date();
    const target = new Date(now);
    target.setHours(hour, min, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    let diff = Math.max(0, target - now);
    const h = Math.floor(diff / 3600000); diff %= 3600000;
    const m = Math.floor(diff / 60000); diff %= 60000;
    const s = Math.floor(diff / 1000);
    el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  };
  tick();
  setInterval(tick, 1000);
};

/* ---------- crypto helpers (работают на https / localhost) ---------- */
window.sha256Hex = async function (str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
};
window.xorDecrypt = function (encB64, key) {
  const data = Uint8Array.from(atob(encB64), c => c.charCodeAt(0));
  const k = new TextEncoder().encode(key);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) out[i] = data[i] ^ k[i % k.length];
  return new TextDecoder().decode(out);
};
