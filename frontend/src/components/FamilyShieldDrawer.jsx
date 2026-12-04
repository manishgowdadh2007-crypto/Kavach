import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Users,
  KeyRound,
  Save,
  CheckCircle2,
  History,
  Download,
  FileAudio,
  MessageCircle,
  RefreshCw,
  Mail,
} from 'lucide-react';
import {
  fetchCallHistory,
  getCallAudioDownloadUrl,
  getCallReportDownloadUrl,
} from '../api/kavachApi';

export default function FamilyShieldDrawer({
  isOpen,
  onClose,
  familyConfig,
  onSaveConfig,
  twilioConfigured,
}) {
  const [familyName, setFamilyName] = useState(familyConfig.familyName || '');
  const [guardianEmail, setGuardianEmail] = useState(familyConfig.guardianEmail || '');
  const [familyWhatsapp, setFamilyWhatsapp] = useState(familyConfig.familyWhatsapp || '');
  const [safeWordPrompt, setSafeWordPrompt] = useState(
    familyConfig.safeWordPrompt || 'Ask caller: What is our family secret code word?',
  );
  const [savedToast, setSavedToast] = useState(false);

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    setFamilyName(familyConfig.familyName || '');
    setGuardianEmail(familyConfig.guardianEmail || '');
    setFamilyWhatsapp(familyConfig.familyWhatsapp || '');
    setSafeWordPrompt(
      familyConfig.safeWordPrompt || 'Ask caller: What is our family secret code word?',
    );
  }, [familyConfig]);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetchCallHistory();
      setHistory(res.history || []);
    } catch {
      // Backend offline
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen, loadHistory]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveConfig({
      familyName: familyName.trim() || 'Trusted Family',
      guardianEmail: guardianEmail.trim(),
      familyWhatsapp: familyWhatsapp.trim(),
      safeWordPrompt:
        safeWordPrompt.trim() || 'Ask caller: What is our family secret code word?',
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-obsidian/75 backdrop-blur-sm no-print">
      <div className="w-full sm:w-[440px] h-[100dvh] bg-gradient-to-b from-espresso via-[#100F0E] to-obsidian border-l border-champagne/25 shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-champagne/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-champagne/15 border border-champagne/40 flex items-center justify-center text-champagne-light shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#F5F2EB] truncate">
                Family Shield Setup
              </h2>
              <p className="text-xs text-[#A8A092] truncate">
                WhatsApp Intimation, Safe Word &amp; Call History
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Family Shield Drawer"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-champagne/20 bg-obsidian/70 text-[#A8A092] hover:text-[#F5F2EB] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Family Alert Settings Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-champagne-light mb-1">
                Trusted Family Member Name
              </label>
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="e.g. Priya Sharma (Daughter)"
                className="w-full rounded-xl bg-obsidian/90 border border-champagne/25 px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#736B5E] focus:outline-none focus:border-champagne"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-champagne-light mb-1">
                <Mail className="w-3.5 h-3.5" />
                Guardian Email Address (Zero-Click Alerts)
              </label>
              <input
                type="email"
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                placeholder="e.g. priya.family@gmail.com"
                className="w-full rounded-xl bg-obsidian/90 border border-champagne/25 px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#736B5E] focus:outline-none focus:border-champagne"
              />
              <p className="mt-1 text-[11px] text-[#9E9587]">
                Automatically receives full talking transcript, 1930 Case ID &amp; WAV link on red threat alerts.
              </p>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-champagne-light mb-1">
                Family WhatsApp Number (Optional)
              </label>
              <input
                type="text"
                value={familyWhatsapp}
                onChange={(e) => setFamilyWhatsapp(e.target.value)}
                placeholder="e.g. +91 9876543210"
                className="w-full rounded-xl bg-obsidian/90 border border-champagne/25 px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#736B5E] focus:outline-none focus:border-champagne"
              />
              <p className="mt-1 text-[11px] text-[#9E9587]">
                {twilioConfigured
                  ? 'Twilio WhatsApp API detected in backend .env — alerts will send silently.'
                  : 'Uses instant pre-filled WhatsApp alert link (or add Twilio keys to backend/.env for silent background SMS/WhatsApp).'}
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-champagne-light mb-1">
                <KeyRound className="w-3.5 h-3.5" />
                Secret Family Safe Word Prompt
              </label>
              <input
                type="text"
                value={safeWordPrompt}
                onChange={(e) => setSafeWordPrompt(e.target.value)}
                placeholder="Ask caller: What is our family secret code word?"
                className="w-full rounded-xl bg-obsidian/90 border border-champagne/25 px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#736B5E] focus:outline-none focus:border-champagne"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="min-h-[48px] gold-button px-5 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Family Shield
              </button>
              {savedToast && (
                <span className="text-xs text-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Saved
                </span>
              )}
            </div>
          </form>

          {/* Auto-Captured Call History & 1930 Evidence Log */}
          <div className="pt-5 border-t border-champagne/15 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-champagne-light">
                <History className="w-4 h-4" />
                Call History &amp; 1930 Evidence ({history.length})
              </div>
              <button
                type="button"
                onClick={loadHistory}
                className="text-xs text-[#A8A092] hover:text-champagne-pale inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-[#8D8578] py-3">
                No protected calls logged yet. Flagged or completed calls appear here automatically with 1930 report &amp; WAV downloads.
              </p>
            ) : (
              <div className="space-y-3">
                {history.map((item) => {
                  const isScam =
                    item.voice_verdict === 'AI_GENERATED' ||
                    item.call_authenticity === 'FAKE_SCAM_CALL';
                  return (
                    <div
                      key={item.call_id}
                      className={`rounded-2xl p-3.5 border space-y-2 ${
                        isScam
                          ? 'bg-crimson/10 border-crimson/40'
                          : 'bg-obsidian/80 border-champagne/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-champagne-pale">
                          {item.call_id}
                        </span>
                        <span className="text-[11px] font-mono text-[#9E9587]">
                          {item.timestamp} ({item.duration_seconds}s)
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                        <span
                          className={`px-2 py-0.5 rounded-full border ${
                            item.voice_verdict === 'AI_GENERATED'
                              ? 'border-crimson/50 bg-crimson/20 text-rose-200'
                              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          }`}
                        >
                          {item.voice_verdict === 'AI_GENERATED'
                            ? `AI Voice (${item.ai_confidence}%)`
                            : 'Real Human'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full border ${
                            item.call_authenticity === 'FAKE_SCAM_CALL'
                              ? 'border-crimson/50 bg-crimson/20 text-rose-200'
                              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          }`}
                        >
                          {item.call_authenticity === 'FAKE_SCAM_CALL'
                            ? `Scam (${item.fake_call_confidence}%)`
                            : 'Genuine Call'}
                        </span>
                      </div>

                      {item.transcript_summary && (
                        <p className="text-xs text-[#D6CFC2] line-clamp-2">
                          &ldquo;{item.transcript_summary}&rdquo;
                        </p>
                      )}

                      {/* 1-Click Evidence & WhatsApp Actions */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={getCallReportDownloadUrl(item.call_id)}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg border border-champagne/35 bg-champagne/15 text-[11px] text-champagne-pale hover:bg-champagne/25 inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          1930 Evidence Report
                        </a>

                        {item.has_audio && (
                          <a
                            href={getCallAudioDownloadUrl(item.call_id)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 rounded-lg border border-champagne/25 bg-obsidian text-[11px] text-[#EDE8DF] hover:border-champagne inline-flex items-center gap-1"
                          >
                            <FileAudio className="w-3 h-3 text-champagne-light" />
                            Download WAV
                          </a>
                        )}

                        {item.wa_me_url && (
                          <a
                            href={item.wa_me_url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-[11px] text-emerald-200 hover:bg-emerald-500/25 inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" />
                            WhatsApp Family
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
