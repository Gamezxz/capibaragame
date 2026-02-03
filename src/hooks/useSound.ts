import { useCallback, useRef, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';

// Sound effect URLs
const SOUNDS = {
  start: '/assets/sfx_start.mp3',
  attack: '/assets/sfx_attack.mp3',
  hit: '/assets/sfx_hit.mp3',
  upgrade: '/assets/sfx_upgrade.mp3',
  gameover: '/assets/sfx_gameover.mp3',
  purchase: '/assets/sfx_purchase.mp3',
};

type SoundType = keyof typeof SOUNDS;

export function useSound() {
  const { soundEnabled } = useGameStore();
  const audioRefs = useRef<Record<SoundType, HTMLAudioElement | null>>({
    start: null,
    attack: null,
    hit: null,
    upgrade: null,
    gameover: null,
    purchase: null,
  });

  // Initialize audio elements
  useEffect(() => {
    Object.entries(SOUNDS).forEach(([key, url]) => {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audioRefs.current[key as SoundType] = audio;
    });

    return () => {
      Object.values(audioRefs.current).forEach(audio => {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      });
    };
  }, []);

  const playSound = useCallback((soundType: SoundType) => {
    if (!soundEnabled) return;

    const audio = audioRefs.current[soundType];
    if (audio) {
      // Clone the audio to allow overlapping sounds
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = 0.5;
      clone.play().catch(() => {
        // Ignore autoplay errors
      });
      // Clean up the cloned audio after it finishes playing
      clone.onended = () => {
        clone.remove();
      };
      // Fallback cleanup in case onended doesn't fire
      setTimeout(() => {
        clone.remove();
      }, 3000);
    }
  }, [soundEnabled]);

  const playStart = useCallback(() => playSound('start'), [playSound]);
  const playAttack = useCallback(() => playSound('attack'), [playSound]);
  const playHit = useCallback(() => playSound('hit'), [playSound]);
  const playUpgrade = useCallback(() => playSound('upgrade'), [playSound]);
  const playGameOver = useCallback(() => playSound('gameover'), [playSound]);
  const playPurchase = useCallback(() => playSound('purchase'), [playSound]);

  return {
    playStart,
    playAttack,
    playHit,
    playUpgrade,
    playGameOver,
    playPurchase,
  };
}
