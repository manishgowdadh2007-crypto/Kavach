export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

export async function checkBackendHealth() {
  const res = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
  return res.json();
}

export async function analyzeLiveCall({
  wavBlob,
  videoFrameBlob,
  transcript,
  language,
  sessionId,
}) {
  const formData = new FormData();
  if (wavBlob && wavBlob.size > 0) {
    formData.append('audio', wavBlob, 'live-chunk.wav');
  }
  if (videoFrameBlob && videoFrameBlob.size > 0) {
    formData.append('video_frame', videoFrameBlob, 'frame.jpg');
  }
  formData.append('transcript', transcript || '');
  formData.append('language', language || 'en-IN');
  formData.append('session_id', sessionId || 'live-session');

  const res = await fetch(`${API_BASE_URL}/api/analyze-live-call`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Analyze live call failed (${res.status})`);
  }
  return res.json();
}

export async function notifyFamilyOnBackend(payload) {
  const res = await fetch(`${API_BASE_URL}/api/notify-family`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Notify family failed (${res.status})`);
  return res.json();
}

export async function fetchCallHistory() {
  const res = await fetch(`${API_BASE_URL}/api/call-history`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Fetch call history failed: ${res.status}`);
  return res.json();
}

export function getCallAudioDownloadUrl(callId) {
  return `${API_BASE_URL}/api/call-history/${encodeURIComponent(callId)}/audio.wav`;
}

export function getCallReportDownloadUrl(callId) {
  return `${API_BASE_URL}/api/call-history/${encodeURIComponent(callId)}/report.txt`;
}

export async function generate1930PacketOnBackend(payload) {
  const res = await fetch(`${API_BASE_URL}/api/generate-1930-packet`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Packet generation failed: ${res.status}`);
  return res.json();
}

export async function fetchSavedIncidents() {
  const res = await fetch(`${API_BASE_URL}/api/incidents`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Fetch incidents failed: ${res.status}`);
  return res.json();
}
