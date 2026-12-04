// KavachAI Real-Time Threat & Coercion Detection Engine
// Supports English (en-IN), Hindi (hi-IN), and Kannada (kn-IN)

export const TRIGGER_RULES = [
  // Authority Impersonation (Digital Arrest core)
  { term: 'cbi', weight: 24, category: 'Authority Impersonation', label: 'CBI Impersonation' },
  { term: 'सीबीआई', weight: 24, category: 'Authority Impersonation', label: 'CBI (Hindi)' },
  { term: 'ಸಿಬಿಐ', weight: 24, category: 'Authority Impersonation', label: 'CBI (Kannada)' },
  { term: 'enforcement directorate', weight: 24, category: 'Authority Impersonation', label: 'ED Impersonation' },
  { term: 'ed', weight: 16, category: 'Authority Impersonation', label: 'ED Reference', wordBoundary: true },
  { term: 'narcotics', weight: 20, category: 'Authority Impersonation', label: 'Narcotics Threat' },
  { term: 'customs', weight: 18, category: 'Authority Impersonation', label: 'Customs Threat' },
  { term: 'कस्टम्स', weight: 18, category: 'Authority Impersonation', label: 'Customs (Hindi)' },
  { term: 'arrest warrant', weight: 28, category: 'Digital Arrest Coercion', label: 'Arrest Warrant' },
  { term: 'digital arrest', weight: 32, category: 'Digital Arrest Coercion', label: 'Digital Arrest' },
  { term: 'गिरफ्तार', weight: 25, category: 'Digital Arrest Coercion', label: 'Arrest (Hindi)' },
  { term: 'गिरफ्तारी', weight: 25, category: 'Digital Arrest Coercion', label: 'Arrest (Hindi)' },
  { term: 'वारंट', weight: 24, category: 'Digital Arrest Coercion', label: 'Warrant (Hindi)' },
  { term: 'ಬಂಧನ', weight: 25, category: 'Digital Arrest Coercion', label: 'Arrest (Kannada)' },
  { term: 'ವಾರಂಟ್', weight: 24, category: 'Digital Arrest Coercion', label: 'Warrant (Kannada)' },
  { term: 'police', weight: 14, category: 'Authority Impersonation', label: 'Police Reference' },
  { term: 'पुलिस', weight: 14, category: 'Authority Impersonation', label: 'Police (Hindi)' },
  { term: 'ಪೊಲೀಸ್', weight: 14, category: 'Authority Impersonation', label: 'Police (Kannada)' },
  { term: 'supreme court', weight: 20, category: 'Authority Impersonation', label: 'Supreme Court Claim' },
  { term: 'rbi', weight: 16, category: 'Authority Impersonation', label: 'RBI Escrow Claim' },
  { term: 'cyber cell', weight: 18, category: 'Authority Impersonation', label: 'Cyber Cell Claim' },

  // Parcel / Identity / Laundering Bait
  { term: 'parcel', weight: 16, category: 'Illegal Parcel Bait', label: 'Suspicious Parcel' },
  { term: 'पार्सल', weight: 16, category: 'Illegal Parcel Bait', label: 'Parcel (Hindi)' },
  { term: 'ಪಾರ್ಸೆಲ್', weight: 16, category: 'Illegal Parcel Bait', label: 'Parcel (Kannada)' },
  { term: 'fedex', weight: 18, category: 'Illegal Parcel Bait', label: 'FedEx Scam Bait' },
  { term: 'dhl', weight: 18, category: 'Illegal Parcel Bait', label: 'DHL Scam Bait' },
  { term: 'money laundering', weight: 26, category: 'Legal Threat', label: 'Money Laundering' },
  { term: 'मनी लॉन्ड्रिंग', weight: 26, category: 'Legal Threat', label: 'Money Laundering (Hindi)' },
  { term: 'aadhaar', weight: 16, category: 'Identity Threat', label: 'Aadhaar Misuse' },
  { term: 'आधार', weight: 16, category: 'Identity Threat', label: 'Aadhaar (Hindi)' },
  { term: 'ಆಧಾರ್', weight: 16, category: 'Identity Threat', label: 'Aadhaar (Kannada)' },
  { term: 'account freeze', weight: 20, category: 'Identity Threat', label: 'Account Freeze Threat' },
  { term: 'freeze', weight: 14, category: 'Identity Threat', label: 'Asset Freeze' },

  // Isolation & Surveillance Tactics
  { term: "don't disconnect", weight: 26, category: 'Isolation Tactic', label: "Don't Disconnect" },
  { term: 'do not disconnect', weight: 26, category: 'Isolation Tactic', label: 'Do Not Disconnect' },
  { term: 'फोन मत काटना', weight: 26, category: 'Isolation Tactic', label: 'Do Not Hang Up (Hindi)' },
  { term: 'कॉल मत काटना', weight: 26, category: 'Isolation Tactic', label: 'Do Not Cut Call (Hindi)' },
  { term: 'ಕರೆ ಕಟ್ ಮಾಡಬೇಡಿ', weight: 26, category: 'Isolation Tactic', label: 'Do Not Cut Call (Kannada)' },
  { term: 'video call', weight: 20, category: 'Isolation Tactic', label: 'Video Surveillance' },
  { term: 'वीडियो कॉल', weight: 20, category: 'Isolation Tactic', label: 'Video Call (Hindi)' },
  { term: 'ವಿಡಿಯೋ ಕಾಲ್', weight: 20, category: 'Isolation Tactic', label: 'Video Call (Kannada)' },
  { term: 'skype', weight: 18, category: 'Isolation Tactic', label: 'Skype Demand' },
  { term: "don't tell anyone", weight: 24, category: 'Isolation Tactic', label: 'Secrecy Demand' },
  { term: "don't call dad", weight: 22, category: 'Isolation Tactic', label: 'Family Isolation' },

  // Financial Coercion & Emergency Voice-Clone Triggers
  { term: 'transfer', weight: 18, category: 'Financial Coercion', label: 'Fund Transfer' },
  { term: 'ट्रांसफर', weight: 18, category: 'Financial Coercion', label: 'Transfer (Hindi)' },
  { term: 'ವರ್ಗಾವಣೆ', weight: 18, category: 'Financial Coercion', label: 'Transfer (Kannada)' },
  { term: 'upi', weight: 20, category: 'Financial Coercion', label: 'UPI Demand' },
  { term: 'यूपीआई', weight: 20, category: 'Financial Coercion', label: 'UPI (Hindi)' },
  { term: 'ಯುಪಿಐ', weight: 20, category: 'Financial Coercion', label: 'UPI (Kannada)' },
  { term: 'otp', weight: 24, category: 'Financial Coercion', label: 'OTP Extraction' },
  { term: 'ओटीपी', weight: 24, category: 'Financial Coercion', label: 'OTP (Hindi)' },
  { term: 'ಓಟಿಪಿ', weight: 24, category: 'Financial Coercion', label: 'OTP (Kannada)' },
  { term: 'rtgs', weight: 20, category: 'Financial Coercion', label: 'RTGS Escrow' },
  { term: 'escrow', weight: 22, category: 'Financial Coercion', label: 'Fake Escrow Account' },
  { term: 'urgently', weight: 14, category: 'Synthetic Urgency', label: 'Urgency Pressure' },
  { term: 'urgent', weight: 12, category: 'Synthetic Urgency', label: 'Urgency Pressure' },
  { term: 'accident', weight: 18, category: 'Emergency Pretext', label: 'Accident Pretext' },
  { term: 'दुर्घटना', weight: 18, category: 'Emergency Pretext', label: 'Accident (Hindi)' },
  { term: 'ಅಪಘಾತ', weight: 18, category: 'Emergency Pretext', label: 'Accident (Kannada)' },
  { term: 'hospital', weight: 14, category: 'Emergency Pretext', label: 'Hospital Pretext' },
  { term: 'bail', weight: 18, category: 'Emergency Pretext', label: 'Bail Money Demand' },
];

function matchesRule(normalizedText, rule) {
  const isAscii = /^[a-z0-9\s']+$/i.test(rule.term);
  if (isAscii) {
    const escaped = rule.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(normalizedText);
  }
  return normalizedText.includes(rule.term);
}

export function analyzeTranscriptAndAudio(transcriptText, syntheticAnomalyScore = 0) {
  const normalized = (transcriptText || '').toLowerCase();
  const matchedTriggers = [];
  let keywordScore = 0;

  for (const rule of TRIGGER_RULES) {
    if (matchesRule(normalized, rule)) {
      matchedTriggers.push(rule);
      keywordScore += rule.weight;
    }
  }

  // Deduplicate by label while keeping order
  const uniqueTriggers = [];
  const seenLabels = new Set();
  for (const t of matchedTriggers) {
    if (!seenLabels.has(t.label)) {
      seenLabels.add(t.label);
      uniqueTriggers.push(t);
    }
  }

  // Cap coercion keyword score at 100
  const coercionScore = Math.min(100, keywordScore);
  const voiceAnomaly = Math.max(0, Math.min(100, Math.round(syntheticAnomalyScore)));

  // Weighted fusion: 60% transcript coercion + 40% voice-clone forensics,
  // with an escalation boost when both coercion AND synthetic anomaly are high.
  let combined = coercionScore * 0.62 + voiceAnomaly * 0.38;
  if (coercionScore >= 40 && voiceAnomaly >= 65) {
    combined = Math.min(100, combined + 12);
  }
  if (uniqueTriggers.length === 0 && voiceAnomaly < 25) {
    combined = Math.min(12, Math.round(voiceAnomaly * 0.35));
  }

  const threatScore = Math.max(0, Math.min(100, Math.round(combined)));

  let level = 'SAFE';
  if (threatScore >= 75) level = 'CRITICAL';
  else if (threatScore >= 35) level = 'SUSPICIOUS';

  return {
    threatScore,
    coercionScore,
    voiceAnomaly,
    level,
    triggers: uniqueTriggers,
  };
}

/**
 * Splits a line of text into highlighted segments for matched scam triggers.
 */
export function getHighlightedSegments(text) {
  if (!text) return [{ text: '', isMatch: false }];

  const patterns = TRIGGER_RULES.map((r) => r.term.trim())
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length)
    .map((t) => {
      const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const isAscii = /^[a-z0-9\s']+$/i.test(t);
      return isAscii ? `\\b${escaped}\\b` : escaped;
    });

  if (patterns.length === 0) return [{ text, isMatch: false }];

  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts
    .filter((p) => p && p.length > 0)
    .map((part) => {
      const lower = part.toLowerCase();
      const matchedRule = TRIGGER_RULES.find((r) => r.term.trim() === lower);
      return {
        text: part,
        isMatch: Boolean(matchedRule),
        category: matchedRule?.category || null,
      };
    });
}
