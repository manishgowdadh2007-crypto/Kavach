import React, { useEffect, useRef } from 'react';

export default function ParticleBackground({ threatLevel = 'SAFE' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particleCount = Math.min(52, Math.floor((window.innerWidth * window.innerHeight) / 26000));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      size: Math.random() * 1.8 + 0.8,
      alpha: Math.random() * 0.45 + 0.15,
    }));

    const drawHexShield = (x, y, r, color) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = x + r * Math.cos(angle);
        const py = y + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const accentRgb =
        threatLevel === 'CRITICAL'
          ? '225, 29, 72'
          : threatLevel === 'VERIFIED'
            ? '16, 185, 129'
            : '212, 175, 55';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // Draw subtle gold/crimson dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb}, ${p.alpha})`;
        ctx.fill();

        // Draw miniature shield-grid hex around larger nodes
        if (p.size > 1.9) {
          drawHexShield(p.x, p.y, p.size * 3.8, `rgba(${accentRgb}, ${p.alpha * 0.35})`);
        }

        // Connect nearby nodes
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${accentRgb}, ${(1 - dist / 145) * 0.12})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [threatLevel]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden no-print">
      <div
        className={`absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-[140px] transition-colors duration-700 ${
          threatLevel === 'CRITICAL'
            ? 'bg-crimson/18'
            : threatLevel === 'VERIFIED'
              ? 'bg-emerald-500/14'
              : threatLevel === 'SUSPICIOUS'
                ? 'bg-amber-500/10'
                : 'bg-champagne/10'
        }`}
      />
      <canvas ref={canvasRef} className="w-full h-full opacity-70" />
    </div>
  );
}
