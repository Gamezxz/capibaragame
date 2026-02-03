import { useEffect, useState, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSound } from '@/hooks/useSound';
import type { UpgradeType } from '@/types/game';
import { Timer } from 'lucide-react';
import { GAME_CONSTANTS } from '@/types/game';

export function RewardScreen() {
  const { availableUpgrades, selectUpgrade } = useGameStore();
  const { playUpgrade } = useSound();
  const [timeLeft, setTimeLeft] = useState(GAME_CONSTANTS.REWARD_TIMER_SECONDS);
  const [selectedUpgrade, setSelectedUpgrade] = useState<UpgradeType | null>(null);

  const handleSelect = useCallback((upgradeType: UpgradeType) => {
    if (selectedUpgrade) return;

    setSelectedUpgrade(upgradeType);
    playUpgrade();

    // Delay to show selection feedback
    setTimeout(() => {
      selectUpgrade(upgradeType);
    }, 500);
  }, [selectedUpgrade, selectUpgrade, playUpgrade]);

  // Reset timer when upgrades change (new reward screen)
  useEffect(() => {
    if (availableUpgrades.length > 0) {
      setTimeLeft(GAME_CONSTANTS.REWARD_TIMER_SECONDS);
      setSelectedUpgrade(null);
    }
  }, [availableUpgrades.length]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      // Auto-select first upgrade
      if (availableUpgrades.length > 0 && !selectedUpgrade) {
        handleSelect(availableUpgrades[0].type);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 0.1);
    }, 100);

    return () => clearInterval(timer);
  }, [timeLeft, availableUpgrades, selectedUpgrade, handleSelect]);

  const getUpgradeColor = (type: UpgradeType) => {
    switch (type) {
      case 'health': return 'from-red-400 to-red-600';
      case 'attack': return 'from-orange-400 to-orange-600';
      case 'defense': return 'from-blue-400 to-blue-600';
      case 'speed': return 'from-purple-400 to-purple-600';
      case 'vampirism': return 'from-pink-400 to-pink-600';
      case 'crit': return 'from-yellow-400 to-yellow-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getUpgradeBorderColor = (type: UpgradeType) => {
    switch (type) {
      case 'health': return 'border-red-400';
      case 'attack': return 'border-orange-400';
      case 'defense': return 'border-blue-400';
      case 'speed': return 'border-purple-400';
      case 'vampirism': return 'border-pink-400';
      case 'crit': return 'border-yellow-400';
      default: return 'border-gray-400';
    }
  };

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-3xl md:text-4xl font-black text-gray-800 mb-2">
            Choose Your Upgrade!
          </h2>
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <Timer className="w-5 h-5" />
            <span className="font-bold">Auto-select in {timeLeft.toFixed(1)}s</span>
          </div>
        </div>

        {/* Timer Bar */}
        <div className="timer-bar mb-6">
          <div 
            className="timer-bar-fill"
            style={{ width: `${(timeLeft / GAME_CONSTANTS.REWARD_TIMER_SECONDS) * 100}%` }}
          />
        </div>

        {/* Upgrade Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {availableUpgrades.map((upgrade) => (
            <button
              key={upgrade.type}
              onClick={() => handleSelect(upgrade.type)}
              disabled={selectedUpgrade !== null}
              className={`upgrade-card relative overflow-hidden ${
                selectedUpgrade === upgrade.type ? 'selected' : ''
              } ${selectedUpgrade && selectedUpgrade !== upgrade.type ? 'opacity-50' : ''}`}
            >
              {/* Glow effect for selected */}
              {selectedUpgrade === upgrade.type && (
                <div className="absolute inset-0 glow-effect rounded-xl" />
              )}

              {/* Icon */}
              <div className={`w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br ${getUpgradeColor(upgrade.type)} flex items-center justify-center text-3xl shadow-lg`}>
                {upgrade.icon}
              </div>

              {/* Name */}
              <h3 className="text-lg font-bold text-gray-800 mb-2 text-center">
                {upgrade.name}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-600 text-center">
                {upgrade.description}
              </p>

              {/* Border indicator */}
              <div className={`absolute inset-0 rounded-xl border-2 ${getUpgradeBorderColor(upgrade.type)} pointer-events-none`} />
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Tap a card to select your upgrade!
        </p>
      </div>
    </div>
  );
}
