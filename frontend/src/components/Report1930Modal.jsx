import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Save,
  Copy,
  Printer,
  CheckCircle2,
  PhoneCall,
  Database,
  RefreshCw,
} from 'lucide-react';
import { generate1930PacketOnBackend, fetchSavedIncidents } from '../api/kavachApi';

export default function Report1930Modal({
  isOpen,
  onClose,
  transcript,
  aiVoiceConfidence,
  fakeCallConfidence,
  flaggedPhrases,
}) {
  const [callerNumber, setCallerNumber] = useState('');
  const [scammerUpi, setScammerUpi] = useState('');
  const [generatedPacket, setGeneratedPacket] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [copied, setCopied] = useState(false);
  const [incidents, setIncidents] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const loadIncidents = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetchSavedIncidents();
      setIncidents(res.incidents || []);
    } catch {
      // Backend may be offline
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadIncidents();
    }
  }, [isOpen, loadIncidents]);

  if (!isOpen) return null;

  const overallRisk = Math.max(aiVoiceConfidence, fakeCallConfidence);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const res = await generate1930PacketOnBackend({
        caller_number: callerNumber.trim() || 'Unknown Caller',
        scammer_upi: scammerUpi.trim() || 'Not provided',
        transcript: transcript || 'Captured during live call monitoring.',
        overall_risk: overallRisk,
        voice_clone_score: aiVoiceConfidence,
        flagged_phrases: flaggedPhrases || [],
      });
      setGeneratedPacket(res);
      await loadIncidents();
    } catch (err) {
      setSaveError(
        err?.message || 'Could not reach backend on port 8001 to save the 1930 report.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    const text =
      generatedPacket?.portal_summary ||
      `KavachAI 1930 Report | Risk: ${overallRisk}% | AI Voice: ${aiVoiceConfidence}% | Caller: ${
        callerNumber || 'Unknown'
      } | UPI: ${scammerUpi || 'N/A'}\nTranscript: ${transcript || 'N/A'}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/90 backdrop-blur-xl overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="luxury-glass print-packet relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 my-8 space-y-5 border border-champagne/35">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close 1930 Report Modal"
          className="no-print absolute top-4 right-4 p-2 rounded-xl border border-champagne/20 bg-obsidian/80 text-[#A8A092] hover:text-[#F5F2EB]"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-champagne-light">
            National Cybercrime Helpline 1930
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#F5F2EB] mt-0.5">
            Save 1930 Cybercrime Report
          </h2>
          <p className="text-xs text-[#A8A092] mt-1">
            Save call forensics and scammer details to your local SQLite Evidence Vault and copy or print for <span className="font-mono text-champagne-pale">1930</span> / <span className="underline">cybercrime.gov.in</span>.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4 no-print">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-mono uppercase text-champagne-light mb-1">
                Caller Phone Number / Name
              </label>
              <input
                type="text"
                value={callerNumber}
                onChange={(e) => setCallerNumber(e.target.value)}
                placeholder="e.g. +91 98204-77192"
                className="w-full rounded-xl bg-obsidian/90 border border-champagne/25 px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#736B5E] focus:outline-none focus:border-champagne"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase text-champagne-light mb-1">
                Scammer UPI ID / Bank Details
              </label>
              <input
                type="text"
                value={scammerUpi}
                onChange={(e) => setScammerUpi(e.target.value)}
                placeholder="e.g. verify@okaxis"
                className="w-full rounded-xl bg-obsidian/90 border border-champagne/25 px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#736B5E] focus:outline-none focus:border-champagne"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[48px] gold-button px-5 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Report...' : 'Save 1930 Report'}
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-champagne/30 bg-espresso text-xs sm:text-sm text-champagne-pale hover:border-champagne inline-flex items-center gap-2"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Summary'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-champagne/30 bg-champagne/10 text-xs sm:text-sm text-champagne-pale hover:bg-champagne/20 inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>
          </div>
        </form>

        {saveError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {saveError}
          </div>
        )}

        {generatedPacket && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-emerald-300">
              <span className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Report Saved: {generatedPacket.case_id}
              </span>
              <span>{generatedPacket.timestamp}</span>
            </div>
            <pre className="text-[11px] font-mono text-[#EDE8DF] whitespace-pre-wrap bg-obsidian/70 rounded-xl p-3 border border-champagne/15 max-h-40 overflow-y-auto">
              {generatedPacket.portal_summary}
            </pre>
            <div className="flex items-center gap-2 text-xs text-champagne-pale pt-1">
              <PhoneCall className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>Dial <strong>1930</strong> immediately and quote Case ID <strong>{generatedPacket.case_id}</strong>.</span>
            </div>
          </div>
        )}

        {/* Saved Incidents List */}
        <div className="pt-3 border-t border-champagne/15 no-print">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-champagne-light">
              <Database className="w-3.5 h-3.5" />
              Saved 1930 Reports ({incidents.length})
            </div>
            <button
              type="button"
              onClick={loadIncidents}
              className="text-xs text-[#A8A092] hover:text-champagne-pale inline-flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${loadingList ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {incidents.length === 0 ? (
            <p className="text-xs text-[#8D8578]">No saved reports yet.</p>
          ) : (
            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {incidents.map((inc) => (
                <div
                  key={inc.case_id}
                  className="rounded-xl bg-obsidian/75 border border-champagne/15 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-champagne-pale mr-2">
                      {inc.case_id}
                    </span>
                    <span className="text-[#C9C0B1]">{inc.caller_number}</span>
                  </div>
                  <span className="font-mono text-[11px] text-rose-300">
                    Risk {inc.overall_risk}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
