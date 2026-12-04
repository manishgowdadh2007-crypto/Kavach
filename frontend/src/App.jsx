import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Shield,
  ShieldAlert,
  PhoneOff,
  AlertCircle,
  UserCheck,
  Bot,
  CheckCircle2,
  Languages,
  Video,
  KeyRound,
  MessageCircle,
  Smartphone,
  Activity,
} from 'lucide-react';
import ParticleBackground from './components/ParticleBackground';
import Header from './components/Header';
import LivingShieldOrb from './components/LivingShieldOrb';
import InterventionModal from './components/InterventionModal';
import Report1930Modal from './components/Report1930Modal';
import FamilyShieldDrawer from './components/FamilyShieldDrawer';
import {
  checkBackendHealth,
  analyzeLiveCall,
  notifyFamilyOnBackend,
} from './api/kavachApi';
import { downsampleBuffer, encodeWAV, blobToBase64 } from './utils/wavEncoder';

const VERNACULAR_WARNINGS = {
  'en-IN':
    'Warning! This call shows signs of an AI cloned voice and cyber fraud. Hang up immediately and verify with your family.',
  'hi-IN':
    'Savdhaan! Yeh AI dwara banayi gayi nakli awaaz aur cyber fraud call hai. Turant phone kaatein.',
  'kn-IN':
    'Echcharike! Idu AI nakali dhvani mattu mosa call aagide. Takshana call cut maadi.',
};

const FAMILY_STORAGE_KEY = 'kavach_family_shield_v1';

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isTouchMac = navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua);
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(ua) || isTouchMac;
}

function loadSavedFamilyConfig() {
  try {
    const raw = localStorage.getItem(FAMILY_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    familyName: '',
    familyWhatsapp: '',
    safeWordPrompt: 'Ask caller: What is our family secret code word?',
  };
}

export default function App() {
  const [language, setLanguage] = useState('en-IN');
  const [voiceMuted, setVoiceMuted] = useState(false);

  // Backend health
  const [backendConnected, setBackendConnected] = useState(false);
  const [backendEngine, setBackendEngine] = useState('');
  const [twilioConfigured, setTwilioConfigured] = useState(false);

  // Family Shield Config (Feature A + C)
  const [familyConfig, setFamilyConfig] = useState(loadSavedFamilyConfig);
  const [showFamilyDrawer, setShowFamilyDrawer] = useState(false);
  const [waMeUrl, setWaMeUrl] = useState('');
  const [twilioSent, setTwilioSent] = useState(false);

  // Live Call Protection state
  const [isListening, setIsListening] = useState(false);
  const [captureMode, setCaptureMode] = useState('idle'); // 'idle' | 'tab' | 'mobile' | 'mic-fallback'
  const [inlineNotice, setInlineNotice] = useState('');
  const [analyserNode, setAnalyserNode] = useState(null);
  const [liveTranscript, setLiveTranscript] = useState('');

  // Dual Detection + Video Check State
  const [voiceType, setVoiceType] = useState('REAL_HUMAN');
  const [voiceLabel, setVoiceLabel] = useState('Real Human Voice');
  const [voiceConfidence, setVoiceConfidence] = useState(96);
  const [aiVoiceConfidence, setAiVoiceConfidence] = useState(4);
  const [callAuthenticity, setCallAuthenticity] = useState('GENUINE_CALL');
  const [callLabel, setCallLabel] = useState('Genuine Call');
  const [callConfidence, setCallConfidence] = useState(98);
  const [fakeCallConfidence, setFakeCallConfidence] = useState(2);
  const [videoVerdict, setVideoVerdict] = useState('NO_VIDEO');
  const [videoConfidence, setVideoConfidence] = useState(0);
  const [audioRms, setAudioRms] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState('');
  const [clearStatusTitle, setClearStatusTitle] = useState('Ready to Protect Your Live Call');
  const [simpleExplanation, setSimpleExplanation] = useState(
    'Click "Protect Live Call", select your call tab or window, and enable "Share audio" for real-time voice, video, and scam protection.',
  );
  const [flaggedPhrases, setFlaggedPhrases] = useState([]);
  const [hasAlert, setHasAlert] = useState(false);

  // Modals
  const [showIntervention, setShowIntervention] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Refs for raw 16kHz PCM WAV + video frame sampling
  const isListeningRef = useRef(false);
  const displayStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const processorRef = useRef(null);
  const gainNodeRef = useRef(null);
  const pcmChunksRef = useRef([]);
  const chunkTimerRef = useRef(null);
  const recognitionRef = useRef(null);
  const videoElRef = useRef(null);
  const canvasElRef = useRef(null);
  const sessionIdRef = useRef(`sess-${Date.now()}`);
  const callStartTimeRef = useRef(0);
  const lastWavBlobRef = useRef(null);
  const transcriptBufferRef = useRef('');
  const languageRef = useRef(language);
  const familyConfigRef = useRef(familyConfig);
  const alertTriggeredRef = useRef(false);
  const autoLoggedRef = useRef(false);
  const lastInterimSyncRef = useRef(0);
  const latestVerdictRef = useRef({
    voiceType: 'REAL_HUMAN',
    aiVoiceConfidence: 4,
    callAuthenticity: 'GENUINE_CALL',
    fakeCallConfidence: 2,
    videoVerdict: 'NO_VIDEO',
    flaggedPhrases: [],
  });

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    familyConfigRef.current = familyConfig;
  }, [familyConfig]);

  const handleSaveFamilyConfig = (cfg) => {
    setFamilyConfig(cfg);
    try {
      localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  };

  // Ping FastAPI :8001 health
  useEffect(() => {
    let mounted = true;
    const ping = async () => {
      try {
        const res = await checkBackendHealth();
        if (mounted && res?.status === 'armed') {
          setBackendConnected(true);
          setBackendEngine(res.engine || 'KavachAI Dual-Forensics');
          setTwilioConfigured(Boolean(res.twilio_configured));
        }
      } catch {
        if (mounted) setBackendConnected(false);
      }
    };
    ping();
    const id = setInterval(ping, 8000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  // Feature D: Vernacular Spoken Voice Warning (hi-IN, kn-IN, en-IN)
  const speakVernacularAlert = useCallback(
    (langCode) => {
      if (voiceMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const activeLang = langCode || languageRef.current || 'en-IN';
      const spokenText = VERNACULAR_WARNINGS[activeLang] || VERNACULAR_WARNINGS['en-IN'];
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(spokenText);
        utter.lang = activeLang;
        utter.rate = 0.94;
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speechSynthesis errors
      }
    },
    [voiceMuted],
  );

  // Feature A & E: Log Call History + WAV Evidence + Family WhatsApp Alert
  const logAndNotifyFamily = useCallback(async (isAutoFlag) => {
    const durationSec = callStartTimeRef.current
      ? Math.max(1, Math.round((Date.now() - callStartTimeRef.current) / 1000))
      : 0;
    const v = latestVerdictRef.current;
    const cfg = familyConfigRef.current;

    let wavB64 = '';
    if (lastWavBlobRef.current && (isAutoFlag || v.voiceType === 'AI_GENERATED' || v.callAuthenticity === 'FAKE_SCAM_CALL')) {
      try {
        wavB64 = await blobToBase64(lastWavBlobRef.current);
      } catch {
        wavB64 = '';
      }
    }

    try {
      const res = await notifyFamilyOnBackend({
        family_name: cfg.familyName || 'Trusted Family',
        family_whatsapp: cfg.familyWhatsapp || '',
        duration_seconds: durationSec,
        voice_verdict: v.voiceType,
        call_authenticity: v.callAuthenticity,
        video_verdict: v.videoVerdict,
        ai_confidence: v.aiVoiceConfidence,
        fake_call_confidence: v.fakeCallConfidence,
        transcript_summary: transcriptBufferRef.current.trim(),
        flagged_phrases: v.flaggedPhrases,
        audio_wav_b64: wavB64,
        is_auto_flag: isAutoFlag,
      });

      if (res?.wa_me_url) setWaMeUrl(res.wa_me_url);
      setTwilioSent(Boolean(res?.whatsapp_sent_via_twilio));
      autoLoggedRef.current = true;
    } catch {
      // Backend unreachable
    }
  }, []);

  const captureVideoFrameBlob = useCallback(() => {
    return new Promise((resolve) => {
      const video = videoElRef.current;
      const canvas = canvasElRef.current;
      if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) {
        resolve(null);
        return;
      }
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.78);
    });
  }, []);

  const applyBackendAnalysis = useCallback(
    (data, fallbackRms = null) => {
      if (!isListeningRef.current) return;

      setBackendConnected(true);
      const nextIsAi =
        typeof data.is_ai_voice === 'boolean'
          ? data.is_ai_voice
          : data.voice_type === 'AI_GENERATED';
      const nextVoice = nextIsAi ? 'AI_GENERATED' : 'REAL_HUMAN';
      const nextAiConf = data.ai_voice_confidence ?? Math.round((data.ai_probability ?? 0) * 100);
      const nextVoiceLabel =
        data.voice_label || (nextIsAi ? 'AI Cloned Voice' : 'Real Human Voice');
      const nextVoiceConf =
        data.voice_confidence ??
        (nextIsAi ? nextAiConf : Math.max(50, 100 - nextAiConf));

      const nextCallAuth = data.call_authenticity || 'GENUINE_CALL';
      const nextIsFake = nextCallAuth === 'FAKE_SCAM_CALL';
      const nextFakeConf =
        data.fake_call_confidence ?? Math.round((data.scam_probability ?? 0) * 100);
      const nextCallLabel =
        data.call_label || (nextIsFake ? 'Fake / Scam Call' : 'Genuine Call');
      const nextCallConf =
        data.call_confidence ??
        (nextIsFake ? nextFakeConf : Math.max(50, 100 - nextFakeConf));

      const nextVideo = data.video_verdict || 'NO_VIDEO';
      const nextVideoConf = data.video_confidence ?? 0;
      const nextFlags = Array.isArray(data.flagged_phrases) ? data.flagged_phrases : [];

      setVoiceType(nextVoice);
      setVoiceLabel(nextVoiceLabel);
      setVoiceConfidence(nextVoiceConf);
      setAiVoiceConfidence(nextAiConf);

      setCallAuthenticity(nextCallAuth);
      setCallLabel(nextCallLabel);
      setCallConfidence(nextCallConf);
      setFakeCallConfidence(nextFakeConf);

      setVideoVerdict(nextVideo);
      setVideoConfidence(nextVideoConf);
      setClearStatusTitle(data.clear_status_title || 'Listening...');
      setSimpleExplanation(data.simple_explanation || '');
      setFlaggedPhrases(nextFlags);

      if (typeof data.audio_rms === 'number') {
        setAudioRms(data.audio_rms);
      } else if (fallbackRms !== null) {
        setAudioRms(fallbackRms);
      }
      setLastSyncTime(new Date().toLocaleTimeString('en-IN', { hour12: true }));

      latestVerdictRef.current = {
        voiceType: nextVoice,
        aiVoiceConfidence: nextAiConf,
        callAuthenticity: nextCallAuth,
        fakeCallConfidence: nextFakeConf,
        videoVerdict: nextVideo,
        flaggedPhrases: nextFlags,
      };

      const triggered = Boolean(data.trigger_alert);
      setHasAlert(triggered);

      if (triggered && !alertTriggeredRef.current) {
        alertTriggeredRef.current = true;
        setShowIntervention(true);
        speakVernacularAlert(languageRef.current);
        if (!autoLoggedRef.current) {
          logAndNotifyFamily(true);
        }
      }
    },
    [logAndNotifyFamily, speakVernacularAlert],
  );

  const flushAndAnalyzeChunk = useCallback(async () => {
    if (!isListeningRef.current) return;

    const chunks = pcmChunksRef.current;
    pcmChunksRef.current = [];
    if (chunks.length === 0) return;

    const totalLen = chunks.reduce((acc, arr) => acc + arr.length, 0);
    if (totalLen === 0) return;

    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const arr of chunks) {
      merged.set(arr, offset);
      offset += arr.length;
    }

    const inputRate = audioCtxRef.current?.sampleRate || 48000;
    const samples16k = downsampleBuffer(merged, inputRate, 16000);
    let sumSq = 0;
    for (let i = 0; i < samples16k.length; i++) sumSq += samples16k[i] * samples16k[i];
    const localRms = Number(Math.sqrt(sumSq / Math.max(1, samples16k.length)).toFixed(5));
    setAudioRms(localRms);

    const wavBlob = encodeWAV(samples16k, 16000);
    lastWavBlobRef.current = wavBlob;

    const videoFrameBlob = await captureVideoFrameBlob();

    try {
      const data = await analyzeLiveCall({
        wavBlob,
        videoFrameBlob,
        transcript: transcriptBufferRef.current.trim(),
        language: languageRef.current,
        sessionId: sessionIdRef.current,
      });

      applyBackendAnalysis(data, localRms);
    } catch {
      setBackendConnected(false);
    }
  }, [applyBackendAnalysis, captureVideoFrameBlob]);

  const stopProtection = useCallback(
    async (shouldLogOnEnd = false) => {
      const wasActive = isListeningRef.current;
      isListeningRef.current = false;
      setIsListening(false);
      setCaptureMode('idle');

      if (chunkTimerRef.current) {
        clearInterval(chunkTimerRef.current);
        chunkTimerRef.current = null;
      }

      if (processorRef.current) {
        try {
          processorRef.current.disconnect();
        } catch {
          // ignore
        }
        processorRef.current = null;
      }

      if (gainNodeRef.current) {
        try {
          gainNodeRef.current.disconnect();
        } catch {
          // ignore
        }
        gainNodeRef.current = null;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }

      if (displayStreamRef.current) {
        displayStreamRef.current.getTracks().forEach((t) => t.stop());
        displayStreamRef.current = null;
      }

      if (videoElRef.current) {
        videoElRef.current.srcObject = null;
      }

      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch {
          // ignore
        }
        audioCtxRef.current = null;
      }

      pcmChunksRef.current = [];
      setAnalyserNode(null);

      if (shouldLogOnEnd && wasActive && !autoLoggedRef.current) {
        await logAndNotifyFamily(false);
      }
    },
    [logAndNotifyFamily],
  );

  const startProtection = async () => {
    setInlineNotice('');
    alertTriggeredRef.current = false;
    autoLoggedRef.current = false;
    setHasAlert(false);
    setShowIntervention(false);
    setWaMeUrl('');
    setTwilioSent(false);
    transcriptBufferRef.current = '';
    setLiveTranscript('');
    setVoiceType('REAL_HUMAN');
    setVoiceLabel('Real Human Voice');
    setVoiceConfidence(96);
    setCallAuthenticity('GENUINE_CALL');
    setCallLabel('Genuine Call');
    setCallConfidence(98);
    setAudioRms(0);
    setLastSyncTime('');
    sessionIdRef.current = `sess-${Date.now()}`;
    callStartTimeRef.current = Date.now();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setInlineNotice(
        'Microphone/Audio API is unavailable in this browser context. Please open KavachAI over HTTPS or localhost.',
      );
      return;
    }

    // Unlock AudioContext directly inside user click gesture (required for iOS / Safari)
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setInlineNotice('Web Audio API is not supported in this browser.');
      return;
    }

    const audioCtx = new AudioContextClass();
    audioCtxRef.current = audioCtx;
    try {
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
    } catch {
      // Continue and retry resume below
    }

    const mobileUA = isMobileDevice();
    let activeStream = null;
    let mode = 'mobile';

    try {
      if (!mobileUA && typeof navigator.mediaDevices.getDisplayMedia === 'function') {
        // Desktop Tab/System Audio Mode
        try {
          const displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: { systemAudio: 'include' },
          });

          if (displayStream.getAudioTracks().length > 0) {
            activeStream = displayStream;
            mode = 'tab';
          } else {
            // User didn't tick "Share audio" — stop video and fall back gracefully to mic
            displayStream.getTracks().forEach((t) => t.stop());
            mode = 'mic-fallback';
          }
        } catch {
          // User cancelled tab picker or browser denied display capture — fall back to mic
          mode = 'mic-fallback';
        }
      }

      if (!activeStream) {
        // Mobile Speakerphone / Mic Mode (or Desktop Mic Fallback)
        activeStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: true,
          },
        });
        if (mobileUA) {
          mode = 'mobile';
        } else if (mode === 'mic-fallback') {
          setInlineNotice(
            'Tab audio was not shared — switched seamlessly to Live Microphone / Speakerphone mode.',
          );
        } else {
          mode = 'mobile';
        }
      }

      const audioTracks = activeStream.getAudioTracks();
      if (audioTracks.length === 0) {
        activeStream.getTracks().forEach((t) => t.stop());
        await stopProtection(false);
        setInlineNotice('No audio track detected. Please allow microphone or call audio access.');
        return;
      }

      displayStreamRef.current = activeStream;
      setCaptureMode(mode);

      // Keep video track alive in hidden <video> for 1-frame deepfake sampling every 3s (when tab video exists)
      if (videoElRef.current && activeStream.getVideoTracks().length > 0) {
        videoElRef.current.srcObject = activeStream;
        try {
          await videoElRef.current.play();
        } catch {
          // ignore play rejection
        }
      }

      audioTracks[0].onended = () => {
        stopProtection(true);
        setClearStatusTitle('Call Protection Ended');
      };

      // Ensure AudioContext is running on Safari / iOS after permission prompt
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      // Connect audio track to AnalyserNode + ScriptProcessorNode for raw 16kHz PCM .wav encoding
      const audioOnlyStream = new MediaStream(audioTracks);
      const source = audioCtx.createMediaStreamSource(audioOnlyStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;

      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0;

      processor.onaudioprocess = (event) => {
        if (!isListeningRef.current) return;
        const input = event.inputBuffer.getChannelData(0);
        pcmChunksRef.current.push(new Float32Array(input));
      };

      source.connect(analyser);
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(audioCtx.destination);

      processorRef.current = processor;
      gainNodeRef.current = silentGain;
      setAnalyserNode(analyser);

      isListeningRef.current = true;
      setIsListening(true);
      setClearStatusTitle('Listening to Live Call...');
      setSimpleExplanation(
        mode === 'tab'
          ? 'Streaming 16kHz PCM audio & video frames every 3 seconds for AI voice, deepfake, and scam checks.'
          : 'Streaming 16kHz PCM speakerphone audio every 3 seconds for AI voice and scam checks.',
      );

      // Cross-browser guarded SpeechRecognition (Firefox / iOS Safari without SpeechRecognition still stream WAV cleanly)
      try {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.lang = languageRef.current;
          recognition.continuous = true;
          recognition.interimResults = true;

          recognition.onresult = (event) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i++) {
              combined += event.results[i][0].transcript + ' ';
            }
            const cleaned = combined.trim();
            transcriptBufferRef.current = cleaned;
            setLiveTranscript(cleaned);

            // Immediately sync with backend when interim speech hits scam phrases (even before sentence finishes)
            const hasInterimScam =
              /\b(cbi|ed|digital arrest|arrest warrant|otp|transfer|upi|customs|police|aadhaar|kyc|money laundering|fedex|parcel|account freeze)\b|सीबीआई|पुलिस|गिरफ्तार|ओटीपी|यूपीआई|ಸಿಬಿಐ|ಪೊಲೀಸ್/i.test(
                cleaned,
              );
            const now = Date.now();
            if (hasInterimScam && now - lastInterimSyncRef.current > 900) {
              lastInterimSyncRef.current = now;
              analyzeLiveCall({
                wavBlob: lastWavBlobRef.current,
                videoFrameBlob: null,
                transcript: cleaned,
                language: languageRef.current,
                sessionId: sessionIdRef.current,
              })
                .then((res) => applyBackendAnalysis(res))
                .catch(() => {});
            }
          };

          recognition.onerror = () => {
            // Non-fatal: 16kHz WAV deepfake detection continues independently
          };

          recognition.onend = () => {
            if (isListeningRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch {
                // ignore restart error
              }
            }
          };

          recognition.start();
          recognitionRef.current = recognition;
        }
      } catch {
        // Safe no-op when SpeechRecognition is unsupported
      }

      // Send 3-second 16kHz .wav + optional JPEG frame + transcript every 3s
      chunkTimerRef.current = setInterval(() => {
        flushAndAnalyzeChunk();
      }, 3000);
    } catch (err) {
      await stopProtection(false);
      setInlineNotice(
        err?.message ||
          'Please allow microphone access so KavachAI can listen to the speakerphone call.',
      );
    }
  };

  const handlePrimaryToggle = () => {
    if (isListening) {
      stopProtection(true);
      setClearStatusTitle('Live Protection Stopped');
    } else {
      startProtection();
    }
  };

  const handleEndCall = () => {
    stopProtection(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setShowIntervention(false);
    setClearStatusTitle('Call Protection Ended');
    setSimpleExplanation(
      'You ended the call safely. Call history has been saved — send it to your family WhatsApp or download the 1930 report.',
    );
  };

  useEffect(() => {
    return () => {
      stopProtection(false);
    };
  }, [stopProtection]);

  const isAiVoice = voiceType === 'AI_GENERATED';
  const isFakeCall = callAuthenticity === 'FAKE_SCAM_CALL';
  const isVideoAnomaly = videoVerdict === 'DEEPFAKE_ANOMALY';

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-obsidian text-[#F5F2EB] relative flex flex-col">
      <ParticleBackground
        threatLevel={hasAlert || isAiVoice || isFakeCall || isVideoAnomaly ? 'CRITICAL' : 'SAFE'}
      />

      {/* Hidden video & canvas elements for 1-frame JPEG sampling every 3s */}
      <video ref={videoElRef} muted playsInline className="hidden" />
      <canvas ref={canvasElRef} className="hidden" />

      <Header
        voiceMuted={voiceMuted}
        onToggleMute={() => setVoiceMuted((m) => !m)}
        backendConnected={backendConnected}
        backendEngine={backendEngine}
        onOpenReports={() => setShowReportModal(true)}
        onOpenFamilyShield={() => setShowFamilyDrawer(true)}
        familyConfigured={Boolean(familyConfig.familyWhatsapp)}
      />

      {/* Sleek Single-Screen Interface */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col items-center justify-center gap-4 sm:gap-5 no-print">
        {/* Centered Living Shield Orb */}
        <LivingShieldOrb
          analyserNode={analyserNode}
          isListening={isListening}
          isThreat={hasAlert || isAiVoice || isFakeCall || isVideoAnomaly}
          statusTitle={clearStatusTitle}
        />

        {/* Mobile Speakerphone Sleek Gold Pill Hint */}
        {isListening && (captureMode === 'mobile' || captureMode === 'mic-fallback') && (
          <div className="max-w-xl w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-champagne/45 bg-champagne/12 text-champagne-pale text-xs sm:text-sm font-medium text-center shadow-gold-glow">
            <Smartphone className="w-4 h-4 text-champagne-light shrink-0" />
            <span>
              Mobile Guardian Active — Put your call on Speakerphone to analyze the caller&apos;s voice.
            </span>
          </div>
        )}

        {/* ONE Primary Action Button + Language Selector */}
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handlePrimaryToggle}
              className={`min-h-[48px] w-full sm:w-auto px-7 py-3.5 rounded-2xl text-base sm:text-lg font-semibold inline-flex items-center justify-center gap-3 transition-all ${
                isListening
                  ? 'bg-gradient-to-r from-crimson to-rose-700 text-white shadow-crimson-glow hover:brightness-110'
                  : 'gold-button shadow-gold-glow'
              }`}
            >
              {isListening ? (
                <>
                  <PhoneOff className="w-5 h-5" />
                  Stop Live Protection
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Protect Live Call
                </>
              )}
            </button>

            <div className="min-h-[48px] w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-espresso/90 border border-champagne/25 text-sm">
              <Languages className="w-4 h-4 text-champagne-light shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={isListening}
                aria-label="Call Language"
                className="bg-transparent text-[#F5F2EB] focus:outline-none cursor-pointer disabled:opacity-60"
              >
                <option value="en-IN" className="bg-espresso">English (en-IN)</option>
                <option value="hi-IN" className="bg-espresso">Hindi (hi-IN)</option>
                <option value="kn-IN" className="bg-espresso">Kannada (kn-IN)</option>
              </select>
            </div>
          </div>

          {inlineNotice && (
            <div className="max-w-xl w-full rounded-2xl border border-amber-500/45 bg-amber-500/12 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-200">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" />
              <span>{inlineNotice}</span>
            </div>
          )}
        </div>

        {/* Two Large Side-by-Side Status Badges */}
        <section className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {/* 1) Real vs AI Voice */}
          <div
            className={`luxury-glass rounded-2xl p-4 sm:p-6 flex items-center justify-between gap-3 sm:gap-4 border transition-all duration-300 ${
              isAiVoice
                ? 'border-crimson/65 shadow-crimson-glow bg-crimson/10'
                : 'border-emerald-500/35'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border shrink-0 ${
                  isAiVoice
                    ? 'bg-crimson/20 border-crimson/50 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                }`}
              >
                {isAiVoice ? <Bot className="w-6 h-6" /> : <UserCheck className="w-6 h-6" />}
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#A8A092]">
                  Real vs. AI Voice
                </div>
                <div
                  className={`font-serif text-base sm:text-lg font-bold mt-0.5 ${
                    isAiVoice ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {voiceLabel}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div
                className={`font-serif text-2xl sm:text-3xl font-bold ${
                  isAiVoice ? 'text-rose-300' : 'text-champagne-pale'
                }`}
              >
                {voiceConfidence}%
              </div>
              <div className="text-[10px] font-mono uppercase text-[#8D8578]">Confidence</div>
            </div>
          </div>

          {/* 2) Genuine vs Fake Call */}
          <div
            className={`luxury-glass rounded-2xl p-4 sm:p-6 flex items-center justify-between gap-3 sm:gap-4 border transition-all duration-300 ${
              isFakeCall
                ? 'border-crimson/65 shadow-crimson-glow bg-crimson/10'
                : 'border-emerald-500/35'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border shrink-0 ${
                  isFakeCall
                    ? 'bg-crimson/20 border-crimson/50 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                }`}
              >
                {isFakeCall ? (
                  <ShieldAlert className="w-6 h-6" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" />
                )}
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#A8A092]">
                  Genuine vs. Fake Call
                </div>
                <div
                  className={`font-serif text-base sm:text-lg font-bold mt-0.5 ${
                    isFakeCall ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {callLabel}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div
                className={`font-serif text-2xl sm:text-3xl font-bold ${
                  isFakeCall ? 'text-rose-300' : 'text-champagne-pale'
                }`}
              >
                {callConfidence}%
              </div>
              <div className="text-[10px] font-mono uppercase text-[#8D8578]">Confidence</div>
            </div>
          </div>
        </section>

        {/* Feature B: 3rd Compact Video Deepfake Pill + Live Telemetry Pill */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-mono ${
              isVideoAnomaly
                ? 'border-crimson/55 bg-crimson/15 text-rose-200'
                : videoVerdict === 'AUTHENTIC'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-champagne/25 bg-espresso/80 text-[#B8B0A2]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>
              Video Feed:{' '}
              {isVideoAnomaly
                ? `Deepfake / Loop Anomaly (${videoConfidence}%)`
                : videoVerdict === 'AUTHENTIC'
                  ? 'Authentic'
                  : 'Audio-Only / Waiting'}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-champagne/25 bg-espresso/80 text-[11px] font-mono text-[#C9C0B1]">
            <Activity
              className={`w-3.5 h-3.5 ${
                isListening && audioRms > 0.003 ? 'text-emerald-400 animate-pulse' : 'text-champagne-light'
              }`}
            />
            <span>Audio RMS: {audioRms.toFixed(4)}</span>
            <span className="text-[#736B5E]">•</span>
            <span>Last Sync: {lastSyncTime || 'Waiting'}</span>
          </div>

          {waMeUrl && (
            <a
              href={waMeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 text-xs font-medium transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Send Call History to Family WhatsApp
            </a>
          )}
        </div>

        {/* Feature C: Safe Word Challenge Banner when AI Voice Clone detected */}
        {isAiVoice && familyConfig.safeWordPrompt && (
          <div className="w-full rounded-2xl border border-champagne/55 bg-champagne/12 px-5 py-3.5 flex items-center gap-3">
            <KeyRound className="w-5 h-5 text-champagne-light shrink-0" />
            <div className="text-xs sm:text-sm text-[#F5F2EB]">
              <span className="font-mono uppercase text-[11px] text-champagne-pale mr-2 font-semibold">
                Verify Caller Now:
              </span>
              {familyConfig.safeWordPrompt}
            </div>
          </div>
        )}

        {/* Plain-English Explanation */}
        <div className="w-full luxury-glass rounded-2xl px-6 py-4 text-center space-y-1.5">
          <p className="text-sm sm:text-base text-[#EDE8DF] leading-relaxed">
            {simpleExplanation}
          </p>
          {liveTranscript && (
            <p className="text-xs text-[#9E9587] truncate">
              Heard: &ldquo;{liveTranscript}&rdquo;
            </p>
          )}
        </div>
      </main>

      <footer className="relative z-10 border-t border-champagne/10 py-3.5 text-center text-xs text-[#736B5E] no-print">
        KavachAI (kavach-ai.in) • 16kHz PCM Audio, Video Deepfake &amp; Family Shield • Helpline 1930
      </footer>

      {/* Full-Screen "Pause & Breathe" Warning Overlay */}
      <InterventionModal
        isOpen={showIntervention}
        clearStatusTitle={clearStatusTitle}
        simpleExplanation={simpleExplanation}
        voiceType={voiceType}
        aiVoiceConfidence={aiVoiceConfidence}
        callAuthenticity={callAuthenticity}
        fakeCallConfidence={fakeCallConfidence}
        safeWordPrompt={familyConfig.safeWordPrompt}
        waMeUrl={waMeUrl}
        twilioSent={twilioSent}
        onEndCall={handleEndCall}
        onSaveReport={() => {
          setShowIntervention(false);
          setShowReportModal(true);
        }}
        onDismiss={() => setShowIntervention(false)}
      />

      {/* 1930 Cybercrime Report Modal */}
      <Report1930Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        transcript={liveTranscript}
        aiVoiceConfidence={aiVoiceConfidence}
        fakeCallConfidence={fakeCallConfidence}
        flaggedPhrases={flaggedPhrases}
      />

      {/* Slide-Over Family Shield Setup & Call History Drawer */}
      <FamilyShieldDrawer
        isOpen={showFamilyDrawer}
        onClose={() => setShowFamilyDrawer(false)}
        familyConfig={familyConfig}
        onSaveConfig={handleSaveFamilyConfig}
        twilioConfigured={twilioConfigured}
      />
    </div>
  );
}
