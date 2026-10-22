"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// The browser's speech API is not in TypeScript's DOM types.
type SpeechResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const SILENCE_STOP_MS = 3000; // the mic turns itself off after this long without any sound
const SOUND_LEVEL = 0.05; // the live volume (0 to 1) above which something counts as sound

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type Options = {
  /** The text in the box now. Speech is added after it. */
  text: string;
  setText: (text: string) => void;
  maxLength: number;
};

/**
 * Voice input through the browser's speech recognition (FR-DESC-3 and FR-DESC-5): what is said appears
 * in the box as it is spoken. `supported` is null until the browser has been checked; the mic only
 * can be tapped anywhere: `unavailable` is true after a tap in a browser without speech recognition.
 * `denied` is true after the browser refuses the microphone.
 */
export function useVoiceInput({ text, setText, maxLength }: Options) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [denied, setDenied] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const baseRef = useRef("");
  const askingRef = useRef(false); // a permission prompt is open: another tap does nothing
  // The microphone's live volume for the voice meter: the stream the permission gave is kept while listening and read through a Web Audio analyser.
  const audioRef = useRef<{ stream: MediaStream; ctx: AudioContext; analyser: AnalyserNode; data: Uint8Array } | null>(null);
  const [metering, setMetering] = useState(false);
  const lastSoundRef = useRef(0); // when sound was last heard (speech recognised, or the live volume above SOUND_LEVEL)

  const stopMeter = () => {
    const a = audioRef.current;
    audioRef.current = null;
    setMetering(false);
    if (!a) return;
    a.stream.getTracks().forEach((t) => t.stop());
    void a.ctx.close().catch(() => {});
  };
  const startMeter = (stream: MediaStream) => {
    try {
      const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const AC = w.AudioContext ?? w.webkitAudioContext;
      if (!AC) throw new Error("no Web Audio");
      const ctx = new AC();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      audioRef.current = { stream, ctx, analyser, data: new Uint8Array(analyser.fftSize) };
      setMetering(true);
    } catch {
      stream.getTracks().forEach((t) => t.stop()); // no meter: the bars fall back to the made-up levels
    }
  };
  /** The newest volume from the microphone, 0 (silence) to 1 (loud): the RMS of the waveform, with the room's noise taken off. */
  const getLevel = useCallback(() => {
    const a = audioRef.current;
    if (!a) return 0;
    a.analyser.getByteTimeDomainData(a.data);
    let sum = 0;
    for (let i = 0; i < a.data.length; i++) {
      const d = (a.data[i] - 128) / 128;
      sum += d * d;
    }
    const rms = Math.sqrt(sum / a.data.length);
    return Math.min(1, Math.max(0, (rms - 0.01) * 6));
  }, []);

  // While listening: if no sound has been heard for 3 seconds, stop listening (the box keeps what was said).
  useEffect(() => {
    if (!listening) return;
    lastSoundRef.current = performance.now();
    const id = setInterval(() => {
      if (audioRef.current && getLevel() > SOUND_LEVEL) lastSoundRef.current = performance.now();
      if (performance.now() - lastSoundRef.current >= SILENCE_STOP_MS) recRef.current?.stop();
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  useEffect(() => {
    setSupported(getRecognitionCtor() !== null);
    return () => {
      recRef.current?.stop();
      stopMeter();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Asks the browser for the microphone, so the permission prompt appears when the mic is tapped (FR-DESC-3, FR-DESC-5). Returns false when
  // the visitor (or the browser) refuses. Where the browser cannot ask on its own (no mediaDevices), speech recognition asks when it starts.
  const askForMicrophone = async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia) return true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      startMeter(stream); // kept open while listening, for the live voice meter
      return true;
    } catch (err) {
      const name = (err as { name?: string }).name;
      // Refused, or no microphone at all: the box keeps working by typing. Any other failure is left to the recognition.
      return !(name === "NotAllowedError" || name === "SecurityError" || name === "NotFoundError");
    }
  };

  const toggle = async () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      // The mic always shows (product owner, 2026-10-16), so a browser without speech recognition says so when tapped.
      setUnavailable(true);
      return;
    }
    if (askingRef.current) return;
    setUnavailable(false);
    setDenied(false);
    askingRef.current = true;
    const allowed = await askForMicrophone();
    askingRef.current = false;
    if (!allowed) {
      setDenied(true);
      return;
    }
    const rec = new Ctor();
    // FR-DESC-3 asks for en-IN for Indian visitors and en-US otherwise. The visitor's
    // country is not known yet, so this uses the browser's language setting.
    rec.lang = navigator.language === "en-IN" ? "en-IN" : "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    baseRef.current = text && !/\s$/.test(text) ? text + " " : text;
    rec.onresult = (e) => {
      lastSoundRef.current = performance.now();
      let transcript = "";
      for (let i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      setText((baseRef.current + transcript).slice(0, maxLength));
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setDenied(true);
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      stopMeter();
    };
    setDenied(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  /** `getLevel` is given only when the microphone's volume can be read; the meter then shows the real voice, otherwise made-up levels. */
  return { supported, listening, denied, unavailable, toggle, getLevel: metering ? getLevel : undefined };
}
