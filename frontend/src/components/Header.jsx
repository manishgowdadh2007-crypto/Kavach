import React from 'react';
import { Volume2, VolumeX, Server, WifiOff, FileText, Users } from 'lucide-react';

export default function Header({
  voiceMuted,
  onToggleMute,
  backendConnected,
  backendEngine,
  onOpenReports,
  onOpenFamilyShield,
  familyConfigured,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-champagne/15 bg-obsidian/85 backdrop-blur-xl no-print">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-champagne/25 via-espresso to-obsidian border border-champagne/40 shadow-gold-glow">
            <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M18 3L5 8.5V17.5C5 25.3 10.55 32.1 18 34C25.45 32.1 31 25.3 31 17.5V8.5L18 3Z"
                stroke="url(#kavachGold)"
                strokeWidth="2"
                fill="rgba(212,175,55,0.08)"
              />
              <path
                d="M14.5 18L17 20.5L22 14.5"
                stroke="#F3E5AB"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="kavachGold" x1="5" y1="3" x2="31" y2="34" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F3E5AB" />
                  <stop offset="0.5" stopColor="#D4AF37" />
                  <stop offset="1" stopColor="#9C7E20" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight gold-gradient-text">
                KavachAI
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-full border border-champagne/35 bg-champagne/10 text-champagne-pale">
                kavach-ai.in
              </span>
            </div>
            <p className="text-[11px] text-[#A8A092]">
              Live Call Shield • Voice, Video &amp; Scam Protection
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div
            title={backendEngine || 'http://localhost:8001/api/health'}
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-mono ${
              backendConnected
                ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
            }`}
          >
            {backendConnected ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <Server className="w-3.5 h-3.5" />
                <span>Backend Armed :8001</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>Backend Offline :8001</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenFamilyShield}
            className={`min-h-[48px] px-3 sm:px-3.5 rounded-xl border text-xs inline-flex items-center gap-1.5 transition-colors ${
              familyConfigured
                ? 'border-champagne/45 bg-champagne/15 text-champagne-pale hover:bg-champagne/25'
                : 'border-champagne/25 bg-espresso/80 text-[#D6CFC2] hover:border-champagne/50'
            }`}
          >
            <Users className="w-4 h-4 text-champagne-light shrink-0" />
            <span className="hidden xs:inline sm:inline">Family Shield</span>
          </button>

          <button
            type="button"
            onClick={onOpenReports}
            className="min-h-[48px] px-3 sm:px-3.5 rounded-xl border border-champagne/25 bg-espresso/80 text-xs text-champagne-pale hover:border-champagne/55 inline-flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">1930</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={voiceMuted ? 'Unmute Voice Alert' : 'Mute Voice Alert'}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-champagne/20 bg-espresso/80 text-[#D6CFC2] hover:text-champagne-light hover:border-champagne/45 transition-colors"
          >
            {voiceMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
