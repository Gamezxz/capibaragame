import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSound } from '@/hooks/useSound';
import { MapPin, Skull, Trophy, Leaf, RotateCcw, ShoppingBag, Home } from 'lucide-react';

export function GameOverScreen() {
  const { 
    distance, 
    enemiesDefeated, 
    upgradesCollected, 
    chillPointsEarnedThisRun,
    startRun,
    setScreen 
  } = useGameStore();
  const { playGameOver, playStart } = useSound();

  // Play game over sound on mount
  useEffect(() => {
    playGameOver();
  }, [playGameOver]);

  const handleRestart = () => {
    playStart();
    startRun();
  };

  // Count upgrades by type
  const upgradeCounts = upgradesCollected.reduce((acc, type) => {
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-red-900/90 to-black/95 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-4">
            <Skull className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-4xl font-black text-gray-800 mb-1">Run Complete!</h2>
          <p className="text-gray-600">Your capybara needs a nap...</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-2xl text-center">
            <MapPin className="w-6 h-6 text-blue-600 mx-auto mb-1" />
            <p className="text-2xl font-black text-blue-800">{Math.floor(distance)}m</p>
            <p className="text-xs text-blue-600 font-semibold">Distance</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-2xl text-center">
            <Skull className="w-6 h-6 text-red-600 mx-auto mb-1" />
            <p className="text-2xl font-black text-red-800">{enemiesDefeated}</p>
            <p className="text-xs text-red-600 font-semibold">Enemies Defeated</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-2xl text-center">
            <Trophy className="w-6 h-6 text-purple-600 mx-auto mb-1" />
            <p className="text-2xl font-black text-purple-800">{upgradesCollected.length}</p>
            <p className="text-xs text-purple-600 font-semibold">Upgrades</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-2xl text-center">
            <Leaf className="w-6 h-6 text-green-600 mx-auto mb-1" />
            <p className="text-2xl font-black text-green-800">+{chillPointsEarnedThisRun}</p>
            <p className="text-xs text-green-600 font-semibold">Chill Points</p>
          </div>
        </div>

        {/* Upgrades Collected */}
        {Object.keys(upgradeCounts).length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-700 mb-2">Upgrades Collected:</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(upgradeCounts).map(([type, count]) => (
                <span
                  key={type}
                  className="px-3 py-1 bg-gray-100 rounded-full text-sm font-semibold text-gray-700"
                >
                  {type === 'health' && '❤️'}
                  {type === 'attack' && '⚔️'}
                  {type === 'defense' && '🛡️'}
                  {type === 'speed' && '⚡'}
                  {type === 'vampirism' && '🧛'}
                  {type === 'crit' && '💥'}
                  {' '}x{count}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={handleRestart}
            className="game-button flex items-center justify-center gap-2 w-full"
          >
            <RotateCcw className="w-5 h-5" />
            GO Again!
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
              onClick={() => setScreen('menu')}
              className="game-button-secondary flex items-center justify-center px-6"
            >
              <Home className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
