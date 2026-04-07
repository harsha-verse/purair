import { useEffect, useRef, useCallback } from 'react';

// ── Audio helpers ──────────────────────────────────────────────
const createChirpSound = () => {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const baseFreq = 2200 + Math.random() * 400; // randomised pitch
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.75, ctx.currentTime + 0.08);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  } catch {}
};

// ── Egg physics on click ──────────────────────────────────────
function spawnEgg(x: number, y: number) {
  const egg = document.createElement('div');
  egg.innerHTML = `<svg width="16" height="20" viewBox="0 0 16 20"><ellipse cx="8" cy="11" rx="7" ry="9" fill="#FFF8E7" stroke="#E8D5A8" stroke-width="1"/><ellipse cx="6" cy="8" rx="2.5" ry="3.5" fill="white" opacity="0.35"/></svg>`;
  egg.style.cssText = `position:fixed;left:${x - 8}px;top:${y}px;pointer-events:none;z-index:99998;`;
  document.body.appendChild(egg);
  let velY = 0, posY = 0;
  const startY = y;
  const animate = () => {
    velY += 1.2;
    posY += velY;
    if (posY > 60) {
      velY = -velY * 0.3;
      posY = 60;
      if (Math.abs(velY) < 2) {
        egg.style.opacity = '0';
        egg.style.transition = 'opacity 0.3s';
        spawnCrackParticles(x, startY + 60);
        setTimeout(() => egg.remove(), 300);
        return;
      }
    }
    egg.style.top = `${startY + posY}px`;
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}

function spawnCrackParticles(x: number, y: number) {
  for (let i = 0; i < 5; i++) {
    const p = document.createElement('div');
    const ox = (Math.random() - 0.5) * 16;
    p.style.cssText = `position:fixed;left:${x + ox}px;top:${y}px;width:3px;height:3px;border-radius:50%;background:hsl(43,90%,61%);pointer-events:none;z-index:99998;opacity:0.8;transition:all 0.5s ease-out;`;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.left = `${x + (Math.random() - 0.5) * 40}px`;
      p.style.top = `${y - Math.random() * 30}px`;
      p.style.opacity = '0';
    });
    setTimeout(() => p.remove(), 500);
  }
}

// ── Canvas-based animated hen head cursor ─────────────────────
export default function HenCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: -100, y: -100 });
  const posRef = useRef({ x: -100, y: -100 });
  const velRef = useRef({ x: 0, y: 0 });
  const blinkRef = useRef(0);
  const peckRef = useRef(0);
  const bobRef = useRef(0);
  const frameRef = useRef(0);
  const prevDirRef = useRef(0);
  const tiltRef = useRef(0);

  const handleMove = useCallback((e: MouseEvent) => {
    mouseRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleClick = useCallback((e: MouseEvent) => {
    peckRef.current = 1;
    spawnEgg(e.clientX, e.clientY + 12);
    createChirpSound();
  }, []);

  const handleTouch = useCallback((e: TouchEvent) => {
    const t = e.touches[0];
    if (t) mouseRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  useEffect(() => {
    // Hide real cursor
    const style = document.createElement('style');
    style.id = 'hen-cursor-hide';
    style.textContent = `*, *::before, *::after { cursor: none !important; }`;
    document.head.appendChild(style);

    const canvas = document.createElement('canvas');
    canvas.id = 'hen-cursor-canvas';
    canvas.width = 48;
    canvas.height = 56;
    canvas.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:999999;will-change:transform;';
    document.body.appendChild(canvas);
    canvasRef.current = canvas;
    const ctx = canvas.getContext('2d')!;

    let raf: number;

    const draw = () => {
      raf = requestAnimationFrame(draw);
      frameRef.current++;
      const f = frameRef.current;

      // Smooth follow with inertia
      const dx = mouseRef.current.x - posRef.current.x;
      const dy = mouseRef.current.y - posRef.current.y;
      velRef.current.x += dx * 0.15;
      velRef.current.y += dy * 0.15;
      velRef.current.x *= 0.7;
      velRef.current.y *= 0.7;
      posRef.current.x += velRef.current.x;
      posRef.current.y += velRef.current.y;

      // Head bob
      bobRef.current = Math.sin(f * 0.08) * 1.5;

      // Tilt based on movement direction
      const moveDir = Math.atan2(velRef.current.y, velRef.current.x);
      tiltRef.current += (moveDir - tiltRef.current) * 0.05;
      const tiltAmount = Math.min(Math.abs(velRef.current.x) * 0.01, 0.15);

      // Blink every ~3s
      if (f % 180 === 0) blinkRef.current = 8;
      if (blinkRef.current > 0) blinkRef.current--;

      // Peck decay
      const pecking = peckRef.current > 0;
      if (peckRef.current > 0) peckRef.current = Math.max(0, peckRef.current - 0.12);
      const peckY = peckRef.current * 6;

      // Position canvas
      canvas.style.transform = `translate(${posRef.current.x - 24}px, ${posRef.current.y - 28 + bobRef.current + peckY}px)`;

      // Draw hen head
      ctx.clearRect(0, 0, 48, 56);
      ctx.save();
      ctx.translate(24, 28);
      
      // Calculate tilt based on mouse velocity and sine wave
      const tiltBase = Math.sin(f * 0.05) * 0.1;
      const tiltVel = velRef.current.x * 0.008;
      ctx.rotate(tiltBase + tiltVel);

      // Drop shadow (dynamic)
      ctx.beginPath();
      ctx.ellipse(0, 22, 10 + Math.abs(bobRef.current), 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fill();

      // Neck / Body hint (3D shaded)
      ctx.beginPath();
      ctx.ellipse(0, 14, 14, 12, 0, 0, Math.PI * 2);
      const bodyGrad = ctx.createRadialGradient(-5, 8, 2, 0, 14, 16);
      bodyGrad.addColorStop(0, '#fef3c7'); // creamy yellow
      bodyGrad.addColorStop(0.4, '#f59e0b'); // amber
      bodyGrad.addColorStop(1, '#92400e'); // brown
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Head (Realistic 3D sphere)
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 11, 0, 0, Math.PI * 2);
      const headGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 14);
      headGrad.addColorStop(0, '#ffffff'); // highlight
      headGrad.addColorStop(0.3, '#fde68a'); // light yellow
      headGrad.addColorStop(0.7, '#f59e0b'); // amber
      headGrad.addColorStop(1, '#b45309'); // deep shadow
      ctx.fillStyle = headGrad;
      ctx.fill();

      // Comb (Velvety red 3D)
      const drawCombPart = (cx: number, cy: number, rx: number, ry: number) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(cx - rx*0.3, cy - ry*0.3, 1, cx, cy, rx);
        g.addColorStop(0, '#ef4444');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.fill();
      };
      drawCombPart(0, -11, 5, 6);
      drawCombPart(-5, -9, 3, 4);
      drawCombPart(5, -9, 3, 4);

      // Eye (Realistic)
      const eyeOpen = blinkRef.current > 0 ? 0.1 : 1;
      ctx.beginPath();
      ctx.ellipse(-5, -2, 3.5, 3.5 * eyeOpen, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      if (eyeOpen > 0.3) {
        ctx.beginPath();
        ctx.arc(-5.5, -2, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#111827';
        ctx.fill();
        // Eye shine
        ctx.beginPath();
        ctx.arc(-6.2, -2.8, 0.8, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();
      }

      // Beak (Shiny Horn)
      const peckCycle = peckRef.current > 0;
      const beakAngle = peckRef.current * 0.4;
      
      ctx.save();
      ctx.rotate(-beakAngle);
      // Upper beak
      ctx.beginPath();
      ctx.moveTo(-10, -1);
      ctx.lineTo(-19, 1);
      ctx.lineTo(-10, 3);
      const beakGrad = ctx.createLinearGradient(-19, 0, -10, 0);
      beakGrad.addColorStop(0, '#fbbf24');
      beakGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = beakGrad;
      ctx.fill();
      
      // Lower beak
      if (peckCycle) {
        ctx.beginPath();
        ctx.moveTo(-10, 3);
        ctx.lineTo(-18, 5);
        ctx.lineTo(-10, 6);
        ctx.fillStyle = '#b45309';
        ctx.fill();
      }
      ctx.restore();

      // Wattle (hanging)
      ctx.beginPath();
      ctx.ellipse(-8, 9, 3, 4.5, 0.2, 0, Math.PI * 2);
      const wattleGrad = ctx.createRadialGradient(-9, 8, 1, -8, 9, 4.5);
      wattleGrad.addColorStop(0, '#ef4444');
      wattleGrad.addColorStop(1, '#b91c1c');
      ctx.fillStyle = wattleGrad;
      ctx.fill();

      ctx.restore();
    };

    draw();

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('click', handleClick);
    document.addEventListener('touchmove', handleTouch);
    document.addEventListener('touchstart', handleTouch);

    return () => {
      cancelAnimationFrame(raf);
      style.remove();
      canvas.remove();
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('touchmove', handleTouch);
      document.removeEventListener('touchstart', handleTouch);
    };
  }, [handleMove, handleClick, handleTouch]);

  return null;
}
