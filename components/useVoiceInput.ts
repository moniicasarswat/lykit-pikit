"use client";

import { useEffect, useRef, useState } from "react";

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

  useEffect(() => {
    setSupported(getRecognitionCtor() !== null);
    return () => recRef.current?.stop();
  }, []);

  const toggle = () => {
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
    setUnavailable(false);
    const rec = new Ctor();
    // FR-DESC-3 asks for en-IN for Indian visitors and en-US otherwise. The visitor's
    // country is not known yet, so this uses the browser's language setting.
    rec.lang = navigator.language === "en-IN" ? "en-IN" : "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    baseRef.current = text && !/\s$/.test(text) ? text + " " : text;
    rec.onresult = (e) => {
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
    };
    setDenied(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  return { supported, listening, denied, unavailable, toggle };
}
