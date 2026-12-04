import React, { useEffect, useRef } from 'react';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

export default function LivingShieldOrb({
  analyserNode,
  isListening,
  isThreat,
  statusTitle,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let phase = 0;

    const bufferLength = analyserNode ? analyserNode.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      let avgEnergy = 0;
      if (isListening && analyserNode) {
        analyserNode.getByteFrequencyData(dataArray);
        for (let i = 0; i < 48; i++) avgEnergy += dataArray[i];
        avgEnergy = avgEnergy / (48 * 255);
      } else if (isListening) {
        avgEnergy = 0.25 + Math.abs(Math.sin(phase * 1.4)) * 0.15;
      }

      phase += isListening ? 0.08 : 0.025;

      const primaryRgb = isThreat
        ? '225, 29, 72'
        : isListening
          ? '16, 185, 129'
          : '212, 175, 55';
      const highlightRgb = isThreat
        ? '251, 113, 133'
        : isListening
          ? '52, 211, 153'
          : '243, 229, 171';

      // Ambient outer glow
      const glowRadius = 118 + avgEnergy * 42;
      const radGrad = ctx.createRadialGradient(cx, cy, 42, cx, cy, glowRadius);
      radGrad.addColorStop(0, `rgba(${primaryRgb}, ${isListening ? 0.28 : 0.12})`);
      radGrad.addColorStop(1, 'rgba(7, 7, 9, 0)');
      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Reactive radial audio bars around the orb
      const bars = 64;
      const baseR = 76;
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
        let amp = 0.08 + Math.abs(Math.sin(phase + i * 0.25)) * 0.08;
        if (isListening && analyserNode) {
          const binIdx = Math.floor((i / bars) * Math.min(bufferLength, 64));
          amp = Math.max(0.08, dataArray[binIdx] / 255);
        } else if (isListening) {
          amp = 0.12 + Math.abs(Math.sin(phase * 1.8 + i * 0.35)) * 0.4;
        }

        const len = 8 + amp * (isListening ? 44 : 12);
        const x1 = cx + Math.cos(angle) * baseR;
        const y1 = cy + Math.sin(angle) * baseR;
        const x2 = cx + Math.cos(angle) * (baseR + len);
        const y2 = cy + Math.sin(angle) * (baseR + len);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = `rgba(${highlightRgb}, ${0.35 + amp * 0.65})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Inner orbital hairline rings
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${primaryRgb}, 0.55)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, baseR + 28 + Math.sin(phase) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${primaryRgb}, 0.18)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      rafId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [analyserNode, isListening, isThreat]);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          className="w-full h-full pointer-events-none"
        />

        {/* Center Shield Core */}
        <div
          className={`absolute w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full flex flex-col items-center justify-center border transition-all duration-500 ${
            isThreat
              ? 'bg-gradient-to-br from-crimson/40 via-espresso to-obsidian border-crimson/80 shadow-crimson-glow animate-pulse'
              : isListening
                ? 'bg-gradient-to-br from-emerald-500/30 via-espresso to-obsidian border-emerald-400/75 shadow-[0_0_35px_-4px_rgba(16,185,129,0.5)]'
                : 'bg-gradient-to-br from-champagne/15 via-espresso to-obsidian border-champagne/40 shadow-gold-glow'
          }`}
        >
          {isThreat ? (
            <ShieldAlert className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 text-rose-300 animate-pulse" />
          ) : isListening ? (
            <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 text-emerald-300" />
          ) : (
            <Shield className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 text-champagne-light" />
          )}
          <span
            className={`mt-1 text-[8px] sm:text-[9px] font-mono uppercase tracking-[0.12em] text-center px-1.5 leading-tight ${
              isThreat
                ? 'text-rose-200 font-semibold'
                : isListening
                  ? 'text-emerald-200 font-semibold'
                  : 'text-champagne-pale/90'
            }`}
          >
            {isThreat
              ? 'AI Voice / Threat Alert'
              : isListening
                ? 'Shield Verified — Real Human'
                : 'Shield Armed'}
          </span>
        </div>
      </div>

      {statusTitle && (
        <p
          className={`mt-1.5 font-serif text-base sm:text-xl font-semibold tracking-tight text-center px-2 ${
            isThreat
              ? 'text-rose-300'
              : isListening
                ? 'text-emerald-300'
                : 'text-champagne-pale'
          }`}
        >
          {statusTitle}
        </p>
      )}
    </div>
  );
}
