// main.js — canvas particle background + small UI niceties
document.addEventListener('DOMContentLoaded', () => {
  // Year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Contact form basic handling
  const form = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMsg');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !email || !message) {
        formMsg.textContent = 'Iltimos barchasini to‘ldiring.';
        formMsg.style.color = '#ffbaba';
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        formMsg.textContent = 'Iltimos haqiqiy email kiriting.';
        formMsg.style.color = '#ffbaba';
        return;
      }
      formMsg.textContent = 'Xabar yuborildi — tez orada javob beraman!';
      formMsg.style.color = '#9ee7c2';
      form.reset();
    });
  }

  // Canvas particle background
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w = canvas.width = innerWidth;
  let h = canvas.height = innerHeight;
  const DPR = window.devicePixelRatio || 1;
  canvas.width = w * DPR;
  canvas.height = h * DPR;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.scale(DPR, DPR);

  const prefs = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefs) {
    // Do not animate if user prefers reduced motion
    return;
  }

  const config = {
    count: Math.floor((w*h)/70000), // particle count scales with screen area
    maxV: 0.6,
    radius: 1.8,
    linkDist: 140,
    colors: ['rgba(255,255,255,0.9)','rgba(96,165,250,0.95)','rgba(124,58,237,0.9)']
  };

  const particles = [];
  class Particle {
    constructor(){
      this.x = Math.random()*w;
      this.y = Math.random()*h;
      this.vx = (Math.random()-0.5)*config.maxV;
      this.vy = (Math.random()-0.5)*config.maxV;
      this.r = config.radius + Math.random()*1.2;
      this.c = config.colors[Math.floor(Math.random()*config.colors.length)];
    }
    move(){
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < -10) this.x = w + 10;
      if (this.x > w +10) this.x = -10;
      if (this.y < -10) this.y = h + 10;
      if (this.y > h +10) this.y = -10;
    }
    draw(){
      ctx.beginPath();
      ctx.fillStyle = this.c;
      ctx.globalAlpha = 0.9;
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fill();
      ctx.closePath();
    }
  }

  function initParticles(){
    particles.length = 0;
    for (let i=0;i<config.count;i++) particles.push(new Particle());
  }

  function connect(){
    for (let i=0;i<particles.length;i++){
      for (let j=i+1;j<particles.length;j++){
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < config.linkDist){
          const alpha = 0.25*(1 - dist/config.linkDist);
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(100,140,255,' + (alpha*0.6) + ')';
          ctx.lineWidth = 0.8;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.closePath();
        }
      }
    }
  }

  function animate(){
    ctx.clearRect(0,0,w,h);
    for (let p of particles){
      p.move();
      p.draw();
    }
    connect();
    requestAnimationFrame(animate);
  }

  // Resize handling
  let resizeTO;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTO);
    resizeTO = setTimeout(()=> {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
      canvas.width = w * DPR;
      canvas.height = h * DPR;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.scale(DPR, DPR);
      // adjust particle count a bit
      config.count = Math.floor((w*h)/70000);
      initParticles();
    }, 200);
  });

  initParticles();
  animate();

  // Add slight parallax on mouse move (optional)
  let mouse = {x: w/2, y: h/2};
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    // subtle attraction
    for (let p of particles){
      const dx = (mouse.x - p.x) * 0.0006;
      const dy = (mouse.y - p.y) * 0.0006;
      p.vx += dx;
      p.vy += dy;
      // clamp velocities
      p.vx = Math.max(-config.maxV, Math.min(config.maxV, p.vx));
      p.vy = Math.max(-config.maxV, Math.min(config.maxV, p.vy));
    }
  });
});
