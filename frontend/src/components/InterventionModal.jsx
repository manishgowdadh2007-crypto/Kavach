import React from 'react';
import {
  PhoneOff,
  FileWarning,
  ShieldAlert,
  X,
  Wind,
  KeyRound,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';

export default function InterventionModal({
  isOpen,
  clearStatusTitle,
  simpleExplanation,
  voiceType,
  aiVoiceConfidence,
  callAuthenticity,
  fakeCallConfidence,
  safeWordPrompt,
  waMeUrl,
  twilioSent,
  autoDispatched,
  dispatchedCallId,
  onEndCall,
  onSaveReport,
  onDismiss,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 sm:p-8 bg-obsidian/92 backdrop-blur-2xl overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intervention-title"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-espresso via-[#100D0E] to-obsidian border-2 intervention-pulse-border p-5 sm:p-8 text-center my-auto">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss Warning"
          className="absolute top-3 right-3 min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-champagne/20 bg-obsidian/70 text-[#A8A092] hover:text-[#F5F2EB] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto mb-4 relative w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-crimson/20 border border-champagne/40 animate-breathe" />
          <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-crimson/30 to-champagne/25 border border-champagne/60 flex items-center justify-center shadow-crimson-glow">
            <ShieldAlert className="w-7 h-7 text-champagne-pale" />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson/20 border border-crimson/50 text-rose-200 text-xs font-mono uppercase tracking-widest mb-2.5">
          <Wind className="w-3.5 h-3.5 animate-pulse" />
          Pause &amp; Breathe • Stop &amp; Verify
        </div>

        <h2
          id="intervention-title"
          className="font-serif text-2xl sm:text-3xl font-bold text-[#F5F2EB] tracking-tight"
        >
          {clearStatusTitle || 'Warning: Possible Scam Call'}
        </h2>

        <p className="mt-2.5 text-sm sm:text-base text-[#D6CFC2] max-w-xl mx-auto leading-relaxed">
          {simpleExplanation ||
            'Do not send money, share OTPs, or stay on a video call. Real authorities never arrest anyone over a call.'}
        </p>

        {/* Feature C: Family Safe Word Verification Prompt */}
        {voiceType === 'AI_GENERATED' && safeWordPrompt && (
          <div className="mt-4 rounded-2xl border border-champagne/55 bg-champagne/12 px-4 py-3 text-left flex items-start gap-3 max-w-xl mx-auto">
            <KeyRound className="w-5 h-5 text-champagne-light shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-champagne-pale font-semibold">
                Family Safe Word Challenge
              </div>
              <p className="text-sm text-[#F5F2EB] font-medium mt-0.5">{safeWordPrompt}</p>
            </div>
          </div>
        )}

        {/* Voice & Call Badges */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
          <div className="rounded-2xl bg-obsidian/85 border border-crimson/40 p-3">
            <div className="text-[11px] font-mono text-[#A8A092] uppercase">Voice Check</div>
            <div className="text-base font-serif font-bold text-rose-300 mt-0.5">
              {voiceType === 'AI_GENERATED' ? 'AI Cloned Voice Detected' : 'Real Human Voice'}
            </div>
            <div className="text-xs font-mono text-champagne-pale mt-0.5">
              {voiceType === 'AI_GENERATED'
                ? `${aiVoiceConfidence}% AI Confidence`
                : `${Math.max(50, 100 - aiVoiceConfidence)}% Human`}
            </div>
          </div>

          <div className="rounded-2xl bg-obsidian/85 border border-crimson/40 p-3">
            <div className="text-[11px] font-mono text-[#A8A092] uppercase">Call Check</div>
            <div className="text-base font-serif font-bold text-rose-300 mt-0.5">
              {callAuthenticity === 'FAKE_SCAM_CALL' ? 'Fake / Scam Call' : 'Genuine Call'}
            </div>
            <div className="text-xs font-mono text-champagne-pale mt-0.5">
              {callAuthenticity === 'FAKE_SCAM_CALL'
                ? `${fakeCallConfidence}% Scam Confidence`
                : `${Math.max(50, 100 - fakeCallConfidence)}% Genuine`}
            </div>
          </div>
        </div>

        {/* Feature A: Zero-Click Auto-Dispatch Status & Optional WhatsApp Copy */}
        <div className="mt-4 flex flex-col items-center gap-2">
          {(autoDispatched || twilioSent) && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-emerald-500/45 bg-emerald-500/15 text-xs text-emerald-200 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              Auto-Dispatched to Family Guardian (Zero-Click)
              {dispatchedCallId ? ` • ${dispatchedCallId}` : ''}
            </span>
          )}
          {waMeUrl && (
            <a
              href={waMeUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-champagne/35 bg-champagne/10 hover:bg-champagne/20 text-champagne-pale text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp Copy
            </a>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onEndCall}
            className="min-h-[48px] w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-crimson to-rose-700 hover:from-rose-600 hover:to-crimson text-white font-semibold text-base shadow-crimson-glow inline-flex items-center justify-center gap-2.5 transition-all"
          >
            <PhoneOff className="w-5 h-5" />
            End Call
          </button>

          <button
            type="button"
            onClick={onSaveReport}
            className="min-h-[48px] w-full py-3.5 px-5 rounded-2xl gold-button text-base inline-flex items-center justify-center gap-2.5"
          >
            <FileWarning className="w-5 h-5" />
            Save 1930 Cybercrime Report
          </button>
        </div>
      </div>
    </div>
  );
}
