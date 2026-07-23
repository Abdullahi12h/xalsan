import { useEffect, useRef } from 'react';

const AUDIO_SRC = '/voice-assistant.mp3';

const VoiceAssistant = () => {
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audioRef.current = audio;

    const playChime = () => {
      return new Promise((resolve) => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const now = ctx.currentTime;
          const playNote = (freq, start, dur) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.3, now + start);
            gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + start);
            osc.stop(now + start + dur);
          };
          playNote(880, 0, 0.3);
          playNote(1100, 0.2, 0.3);
          playNote(1320, 0.4, 0.4);
          setTimeout(resolve, 900);
        } catch {
          resolve();
        }
      });
    };

    const start = async () => {
      await playChime();
      audio.play().catch(() => {});
    };

    const timer = setTimeout(start, 1000);

    return () => {
      clearTimeout(timer);
      audio.pause();
      audio.src = '';
    };
  }, []);

  return null;
};

export default VoiceAssistant;
