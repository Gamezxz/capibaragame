import { useGameStore } from '@/store/gameStore';
import { useSound } from '@/hooks/useSound';
import { Settings, ShoppingBag, Play, Volume2, VolumeX, Smartphone, Vibrate } from 'lucide-react';
import { useState } from 'react';

export function MainMenu() {
  const { chillPoints, startRun, setScreen, soundEnabled, vibrationEnabled, toggleSound, toggleVibration } = useGameStore();
  const [showSettings, setShowSettings] = useState(false);
  const { playStart } = useSound();

  const handleStartRun = () => {
    playStart();
    startRun();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      {/* Title */}
      <div className="mb-8 text-center">
        <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text mb-2"
            style={{
              backgroundImage: 'linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #8B4513 100%)',
              textShadow: '3px 3px 6px rgba(0,0,0,0.3)',
              WebkitTextStroke: '2px #5D3A1A',
            }}>
          Capybara Go!
        </h1>
        <p className="text-lg text-gray-600 font-semibold">Chill. Fight. Upgrade. Repeat.</p>
      </div>

      {/* Capybara Mascot */}
      <div className="relative mb-8">
        <div className="character-bounce">
          <img 
            src="/assets/capybara_walk.png" 
            alt="Capybara Warrior" 
            className="w-48 h-48 md:w-64 md:h-64 object-contain drop-shadow-2xl"
          />
        </div>
        {/* Floating chill points */}
        <div className="absolute -top-4 -right-4 bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full font-bold shadow-lg border-2 border-yellow-500">
          <span className="text-xl">🌿</span> {chillPoints}
        </div>
      </div>

      {/* Main Actions */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={handleStartRun}
          className="game-button flex items-center justify-center gap-3 text-2xl py-5"
        >
          <Play className="w-8 h-8" fill="currentColor" />
          GO!
        </button>

        <div className="flex gap-3">
          <button
            onClick={() => setScreen('shop')}
            className="game-button-secondary flex-1 flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            Shop
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="game-button-secondary flex items-center justify-center px-4"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="mt-6 p-4 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border-2 border-gray-200 w-full max-w-xs">
          <h3 className="text-lg font-bold text-gray-800 mb-3 text-center">Settings</h3>
          <div className="flex flex-col gap-3">
            <button
              onClick={toggleSound}
              className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                soundEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
              }`}
            >
              <span className="font-semibold flex items-center gap-2">
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                Sound
              </span>
              <span className="text-sm font-bold">{soundEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              onClick={toggleVibration}
              className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                vibrationEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
              }`}
            >
              <span className="font-semibold flex items-center gap-2">
                {vibrationEnabled ? <Smartphone className="w-5 h-5" /> : <Vibrate className="w-5 h-5" />}
                Vibration
              </span>
              <span className="text-sm font-bold">{vibrationEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="mt-8 flex gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <span className="text-xl">💰</span>
          <span className="font-semibold">{chillPoints} Chill Points</span>
        </div>
      </div>

      {/* Footer */}
      <p className="mt-8 text-xs text-gray-400">Tap GO! to start your adventure</p>
    </div>
  );
}
