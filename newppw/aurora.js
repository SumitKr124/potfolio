/* ── RICH AURORA + SHOOTING STARS + HEX GRID ───────────────────────────── */
(function(){
  const canvas = document.getElementById('aurora-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize(){
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* ── AURORA BLOBS ── */
  const blobs = [
    {x:.12,y:.25,rx:.65,ry:.40,hue:195,sat:95,lit:52,a:.20,sp:.00015,ph:0.0},
    {x:.75,y:.18,rx:.55,ry:.32,hue:255,sat:90,lit:62,a:.16,sp:.00011,ph:1.2},
    {x:.48,y:.70,rx:.68,ry:.35,hue:215,sat:85,lit:58,a:.15,sp:.00019,ph:2.5},
    {x:.88,y:.55,rx:.42,ry:.38,hue:295,sat:80,lit:58,a:.12,sp:.00014,ph:0.9},
    {x:.22,y:.75,rx:.50,ry:.28,hue:175,sat:80,lit:52,a:.14,sp:.00017,ph:3.2},
    {x:.55,y:.38,rx:.38,ry:.45,hue:230,sat:75,lit:60,a:.10,sp:.00022,ph:1.8},
  ];

  /* ── SHOOTING STARS ── */
  const stars = [];

  function spawnStar(){
    const fromLeft = Math.random() > 0.5;
    stars.push({
      x:       fromLeft ? Math.random() * W * 0.4 : Math.random() * W,
      y:       Math.random() * H * 0.7,
      len:     60 + Math.random() * 100,
      speed:   1.8 + Math.random() * 2.8,
      angle:   Math.PI / 5 + (Math.random() - 0.5) * 0.4,
      alpha:   0,
      life:    0,
      maxLife: 90 + Math.random() * 80,
      thick:   0.6 + Math.random() * 1.1,
      r: Math.floor(160 + Math.random() * 95),
      g: Math.floor(210 + Math.random() * 45),
      b: 255
    });
  }

  // Pre-seed just 2 stars at start
  for(let i = 0; i < 2; i++) spawnStar();

  // 2 timers only — calm, well-spaced spawning
  const starTimers = [0, 90];

  /* ── HEX GRID (faint) ── */
  function drawHex(cx, cy, r){
    ctx.beginPath();
    for(let i = 0; i < 6; i++){
      const angle = Math.PI / 180 * (60 * i - 30);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  let t = 0;
  function draw(){
    t++;
    ctx.clearRect(0, 0, W, H);

    /* hex grid */
    const hr = 38, hgap = hr * 1.73;
    ctx.strokeStyle = 'rgba(56,189,248,0.028)';
    ctx.lineWidth = 0.5;
    for(let row = -1; row < H/hr + 2; row++){
      for(let col = -1; col < W/hgap + 2; col++){
        const cx = col * hgap + (row % 2 === 0 ? 0 : hgap/2);
        const cy = row * hr * 1.5;
        drawHex(cx, cy, hr - 1);
        ctx.stroke();
      }
    }

    /* aurora blobs */
    blobs.forEach(b => {
      const px = (b.x + Math.sin(t * b.sp + b.ph) * .11) * W;
      const py = (b.y + Math.cos(t * b.sp * .75 + b.ph) * .085) * H;
      const rx = b.rx * W;
      const ry = b.ry * H;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, Math.max(rx, ry));
      grad.addColorStop(0,   `hsla(${b.hue},${b.sat}%,${b.lit}%,${b.a})`);
      grad.addColorStop(0.4, `hsla(${b.hue+15},${b.sat}%,${b.lit-8}%,${b.a*.5})`);
      grad.addColorStop(1,   `hsla(${b.hue},${b.sat}%,${b.lit}%,0)`);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(rx / Math.max(rx,ry), ry / Math.max(rx,ry));
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(rx,ry), 0, Math.PI*2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    });

    /* shooting stars — 2 timers, slow & calm */
    for(let ti = 0; ti < starTimers.length; ti++){
      starTimers[ti]++;
      const interval = 110 + ti * 55 + Math.random() * 60;
      if(starTimers[ti] > interval){
        starTimers[ti] = 0;
        spawnStar();
      }
    }

    for(let i = stars.length - 1; i >= 0; i--){
      const s = stars[i];
      s.life++;

      // Smooth fade in (20%) then fade out (80%)
      s.alpha = s.life < s.maxLife * 0.2
        ? s.life / (s.maxLife * 0.2)
        : 1 - (s.life - s.maxLife * 0.2) / (s.maxLife * 0.8);

      s.x += Math.cos(s.angle) * s.speed;
      s.y += Math.sin(s.angle) * s.speed;

      const tx = s.x - Math.cos(s.angle) * s.len;
      const ty = s.y - Math.sin(s.angle) * s.len;

      const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
      grad.addColorStop(0,   `rgba(${s.r},${s.g},${s.b},0)`);
      grad.addColorStop(0.5, `rgba(${s.r},${s.g},${s.b},${s.alpha * 0.4})`);
      grad.addColorStop(0.85,`rgba(${s.r},${s.g},${s.b},${s.alpha * 0.8})`);
      grad.addColorStop(1,   `rgba(255,255,255,${s.alpha})`);

      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = s.thick;
      ctx.stroke();

      // Tiny glow dot at the head
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.thick * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${s.alpha * 0.9})`;
      ctx.fill();

      if(s.life >= s.maxLife) stars.splice(i, 1);
    }

    requestAnimationFrame(draw);
  }
  draw();
})();