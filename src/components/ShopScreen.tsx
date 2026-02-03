import { useGameStore } from '@/store/gameStore';
import { useSound } from '@/hooks/useSound';
import { ArrowLeft, Heart, Sword, Shield, Check, X } from 'lucide-react';
import { useState } from 'react';
import type { PermanentUpgrade } from '@/types/game';

export function ShopScreen() {
  const { 
    chillPoints, 
    permanentUpgrades, 
    buyPermanentUpgrade, 
    setScreen,
    baseStats 
  } = useGameStore();
  const { playPurchase } = useSound();
  
  const [purchaseFeedback, setPurchaseFeedback] = useState<{id: string, success: boolean} | null>(null);

  const handleBuy = (upgradeType: PermanentUpgrade['type']) => {
    const success = buyPermanentUpgrade(upgradeType);
    const upgrade = permanentUpgrades.find(u => u.type === upgradeType);
    
    if (upgrade) {
      setPurchaseFeedback({ id: upgradeType, success });
      if (success) {
        playPurchase();
      }
      setTimeout(() => setPurchaseFeedback(null), 1500);
    }
  };

  const getUpgradeIcon = (type: PermanentUpgrade['type']) => {
    switch (type) {
      case 'baseHealth': return <Heart className="w-6 h-6 text-red-500" />;
      case 'baseAttack': return <Sword className="w-6 h-6 text-orange-500" />;
      case 'baseDefense': return <Shield className="w-6 h-6 text-blue-500" />;
    }
  };

  const getUpgradeColor = (type: PermanentUpgrade['type']) => {
    switch (type) {
      case 'baseHealth': return 'from-red-400 to-red-600';
      case 'baseAttack': return 'from-orange-400 to-orange-600';
      case 'baseDefense': return 'from-blue-400 to-blue-600';
    }
  };

  const getCurrentValue = (type: PermanentUpgrade['type']) => {
    switch (type) {
      case 'baseHealth': return baseStats.health;
      case 'baseAttack': return baseStats.attack;
      case 'baseDefense': return baseStats.defense;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setScreen('menu')}
          className="p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
        >
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </button>
        
        <h1 className="text-2xl md:text-3xl font-black text-gray-800">Upgrade Shop</h1>
        
        <div className="px-4 py-2 bg-yellow-400 rounded-full shadow-md border-2 border-yellow-500">
          <span className="text-xl">🌿</span>
          <span className="ml-1 font-bold text-yellow-900">{chillPoints}</span>
        </div>
      </div>

      {/* Current Stats */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-6 shadow-lg">
        <h2 className="text-sm font-bold text-gray-600 mb-3 uppercase tracking-wide">Current Bonuses</h2>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            <span className="font-bold text-gray-800">+{baseStats.health} HP</span>
          </div>
          <div className="flex items-center gap-2">
            <Sword className="w-5 h-5 text-orange-500" />
            <span className="font-bold text-gray-800">+{baseStats.attack} ATK</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-500" />
            <span className="font-bold text-gray-800">+{baseStats.defense} DEF</span>
          </div>
        </div>
      </div>

      {/* Shop Items */}
      <div className="space-y-4 max-w-2xl mx-auto">
        {permanentUpgrades.map((upgrade) => {
          const canAfford = chillPoints >= upgrade.cost;
          const feedback = purchaseFeedback?.id === upgrade.type;
          
          return (
            <div
              key={upgrade.type}
              className={`shop-item relative overflow-hidden ${!canAfford ? 'disabled' : ''}`}
            >
              {/* Purchase feedback overlay */}
              {feedback && (
                <div className={`absolute inset-0 flex items-center justify-center z-10 ${
                  purchaseFeedback.success ? 'bg-green-500/80' : 'bg-red-500/80'
                }`}>
                  {purchaseFeedback.success ? (
                    <Check className="w-12 h-12 text-white" />
                  ) : (
                    <X className="w-12 h-12 text-white" />
                  )}
                </div>
              )}

              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${getUpgradeColor(upgrade.type)} flex items-center justify-center shadow-lg flex-shrink-0`}>
                  {getUpgradeIcon(upgrade.type)}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800">{upgrade.name}</h3>
                  <p className="text-sm text-gray-600">{upgrade.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Level: <span className="font-bold text-purple-600">{upgrade.level}</span> | 
                    Current Bonus: <span className="font-bold text-green-600">+{getCurrentValue(upgrade.type)}</span>
                  </p>
                </div>

                {/* Buy Button */}
                <button
                  onClick={() => handleBuy(upgrade.type)}
                  disabled={!canAfford}
                  className={`px-4 py-3 rounded-xl font-bold transition-all ${
                    canAfford
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 hover:from-yellow-300 hover:to-yellow-400 shadow-lg'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>🌿</span>
                    <span>{upgrade.cost}</span>
                  </div>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tip */}
      <p className="text-center text-sm text-gray-500 mt-8">
        Earn Chill Points by playing runs and defeating enemies!
      </p>
    </div>
  );
}
