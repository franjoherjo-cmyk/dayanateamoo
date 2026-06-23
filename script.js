const overlay = document.getElementById('startOverlay');
const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');
const musicBtn = document.getElementById('musicBtn');
let width, height;
let particles = [];
let hearts = [];
let time = 0;
let audioStarted = false;
let isPlaying = false;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const heartPoints = [];
function generateHeartPoints(count) {
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    heartPoints.push({ x, y: -y });
  }
}
generateHeartPoints(200);

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    const angle = Math.random() * Math.PI * 2;
    const scale = 0.8 + Math.random() * 0.4;
    const base = heartPoints[Math.floor(Math.random() * heartPoints.length)];
    this.baseX = base.x * scale;
    this.baseY = base.y * scale;
    this.x = this.baseX;
    this.y = this.baseY;
    this.size = 2 + Math.random() * 4;
    this.targetSize = this.size;
    this.alpha = 0.6 + Math.random() * 0.4;
    this.baseAlpha = this.alpha;
    this.speed = 0.002 + Math.random() * 0.005;
    this.offset = Math.random() * Math.PI * 2;
    this.wobbleX = (Math.random() - 0.5) * 2;
    this.wobbleY = (Math.random() - 0.5) * 2;
    this.color = this.randomColor();
    this.life = Math.random();
  }

  randomColor() {
    const colors = [
      [255, 50, 100],
      [255, 80, 120],
      [255, 30, 80],
      [255, 100, 150],
      [255, 60, 140],
      [255, 40, 60],
      [255, 20, 100],
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update(heartScale, cx, cy) {
    this.life += this.speed;
    const wave = Math.sin(this.life * 2 + this.offset) * 0.3;
    const pulse = 1 + Math.sin(time * 0.02 + this.offset) * 0.05;

    const s = heartScale * pulse;
    this.x = this.baseX * s + this.wobbleX * wave;
    this.y = this.baseY * s + this.wobbleY * wave;

    this.size = this.targetSize * (0.8 + Math.sin(time * 0.03 + this.offset) * 0.2);
    this.alpha = this.baseAlpha * (0.7 + Math.sin(time * 0.02 + this.offset * 2) * 0.3);
  }

  draw(cx, cy) {
    const px = cx + this.x;
    const py = cy + this.y;
    const [r, g, b] = this.color;

    const gradient = ctx.createRadialGradient(px, py, 0, px, py, this.size * 2);
    gradient.addColorStop(0, `rgba(${r},${g},${b},${this.alpha})`);
    gradient.addColorStop(0.5, `rgba(${r},${g},${b},${this.alpha * 0.3})`);
    gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);

    ctx.beginPath();
    ctx.arc(px, py, this.size * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${this.alpha * 0.5})`;
    ctx.fill();
  }
}

class FloatingHeart {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * width;
    this.y = -50 - Math.random() * 200;
    this.size = 10 + Math.random() * 25;
    this.speedY = 0.3 + Math.random() * 0.8;
    this.speedX = (Math.random() - 0.5) * 0.5;
    this.alpha = 0.3 + Math.random() * 0.4;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.02;
    this.color = `hsla(${340 + Math.random() * 20}, 100%, ${60 + Math.random() * 20}%, `;
  }

  update() {
    this.y += this.speedY;
    this.x += this.speedX + Math.sin(this.y * 0.005) * 0.5;
    this.rotation += this.rotSpeed;
    if (this.y > height + 50) {
      this.reset();
      this.y = -50 - Math.random() * 200;
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color + '0.6)';
    ctx.strokeStyle = this.color + '0.8)';
    ctx.lineWidth = 1.5;

    const s = this.size;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(-s * 1.2, -s * 0.6, -s * 0.6, -s * 1.2, 0, -s * 0.4);
    ctx.bezierCurveTo(s * 0.6, -s * 1.2, s * 1.2, -s * 0.6, 0, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

// Initialize
for (let i = 0; i < 300; i++) {
  particles.push(new Particle());
}
for (let i = 0; i < 20; i++) {
  const h = new FloatingHeart();
  h.y = Math.random() * height;
  hearts.push(h);
}

// Petals
function createPetal() {
  const petal = document.createElement('div');
  petal.className = 'petal';
  petal.textContent = Math.random() > 0.5 ? '🌸' : '💖';
  petal.style.left = Math.random() * 100 + 'vw';
  petal.style.fontSize = (10 + Math.random() * 20) + 'px';
  petal.style.animationDuration = (6 + Math.random() * 8) + 's';
  petal.style.animationDelay = (Math.random() * 5) + 's';
  document.body.appendChild(petal);
  setTimeout(() => petal.remove(), 15000);
}
for (let i = 0; i < 30; i++) {
  setTimeout(createPetal, i * 300);
}
setInterval(createPetal, 2000);

// Music system using YouTube iframe
let player = null;
let ytReady = false;

function initYouTubePlayer() {
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  const firstScript = document.getElementsByTagName('script')[0];
  firstScript.parentNode.insertBefore(tag, firstScript);
}

function onYouTubeIframeAPIReady() {
  player = new YT.Player('youtube-player', {
    height: '1',
    width: '1',
    videoId: 'MthCsJX231I',
    playerVars: {
      autoplay: 0,
      loop: 1,
      playlist: 'MthCsJX231I',
      controls: 0,
      disablekb: 1,
      fs: 0,
    },
    events: {
      onReady: () => { ytReady = true; },
    }
  });
}

function toggleMusic() {
  if (player && ytReady) {
    if (isPlaying) {
      player.pauseVideo();
      isPlaying = false;
      musicBtn.textContent = '▶️';
      musicBtn.classList.remove('playing');
    } else {
      player.playVideo();
      isPlaying = true;
      musicBtn.textContent = '⏸️';
      musicBtn.classList.add('playing');
      audioStarted = true;
    }
  }
}

function startMusic() {
  if (!audioStarted) {
    toggleMusic();
  }
}

musicBtn.addEventListener('click', toggleMusic);

initYouTubePlayer();

// Canvas animation
function drawMainHeart(cx, cy, scale) {
  const glowSize = 60 + Math.sin(time * 0.03) * 20;

  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 180 * scale);
  gradient.addColorStop(0, 'rgba(255,50,100,0.15)');
  gradient.addColorStop(0.3, 'rgba(255,50,100,0.08)');
  gradient.addColorStop(0.6, 'rgba(255,20,80,0.04)');
  gradient.addColorStop(1, 'rgba(255,20,80,0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Outer glow ring
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  for (let g = 0; g < 3; g++) {
    const gs = 1 + g * 0.15 + Math.sin(time * 0.02) * 0.05;
    ctx.save();
    ctx.scale(gs, gs);
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(255,${50 + g * 30},${100 + g * 20},${0.15 - g * 0.04})`;
    ctx.lineWidth = 2 + g;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

let scale = 0;
let targetScale = 0;

function animate() {
  time++;
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2 + 30;

  targetScale = Math.min(width, height) / 45;
  scale += (targetScale - scale) * 0.01;

  const heartScale = scale * (1 + Math.sin(time * 0.02) * 0.03);

  drawMainHeart(cx, cy, heartScale);

  // Draw particles
  for (const p of particles) {
    p.update(heartScale, cx, cy);
    p.draw(cx, cy);
  }

  // Draw floating hearts
  for (const h of hearts) {
    h.update();
    h.draw();
  }

  // Central glow
  const pulseGlow = 1 + Math.sin(time * 0.03) * 0.1;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80 * pulseGlow);
  grad.addColorStop(0, 'rgba(255,200,220,0.03)');
  grad.addColorStop(1, 'rgba(255,200,220,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - 200, cy - 200, 400, 400);

  requestAnimationFrame(animate);
}

// Handle overlay click
overlay.addEventListener('click', () => {
  overlay.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  overlay.style.opacity = '0';
  overlay.style.transform = 'scale(1.2)';
  setTimeout(() => {
    overlay.style.display = 'none';
  }, 800);

  startMusic();
});

// Resume music when returning to tab
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && isPlaying && player && ytReady) {
    player.playVideo();
  }
});

animate();
