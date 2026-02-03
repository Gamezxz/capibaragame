import { useGameStore } from '@/store/gameStore';
import { Heart, Sword, Shield, Zap, MapPin, Skull, Sparkles } from 'lucide-react';

export function GameHUD() {
  const { playerStats, distance, chillPointsEarnedThisRun, enemiesDefeated } = useGameStore();

  const hpPercent = (playerStats.hp / playerStats.maxHp) * 100;
  const hpColorClass = hpPercent > 60 ? 'high' : hpPercent > 30 ? 'medium' : 'low';

  return (
    <div className="absolute top-0 left-0 right-0 p-4 z-10">
      {/* Top Bar */}
      <div className="flex flex-col gap-3">
        {/* HP Bar */}
        <div className="flex items-center gap-3">
          <Heart className="w-6 h-6 text-red-500 flex-shrink-0" fill="currentColor" />
          <div className="hp-bar-container flex-1">
            <div
              className={`hp-bar-fill ${hpColorClass}`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
          <span className="text-sm font-bold text-gray-800 min-w-[70px] text-right">
            {playerStats.hp}/{playerStats.maxHp}
          </span>
        </div>

        {/* Stats Row */}
        <div className="flex flex-wrap gap-2">
          <div className="stat-box flex items-center gap-1">
            <Sword className="w-4 h-4 text-yellow-400" />
            <span>{playerStats.attack}</span>
          </div>
          <div className="stat-box flex items-center gap-1">
            <Shield className="w-4 h-4 text-blue-400" />
            <span>{playerStats.defense}</span>
          </div>
          <div className="stat-box flex items-center gap-1">
            <Zap className="w-4 h-4 text-purple-400" />
            <span>{playerStats.attackSpeed.toFixed(1)}x</span>
          </div>
          {(playerStats.critChance ?? 0) > 0.05 && (
            <div className="stat-box flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-yellow-300">{Math.round((playerStats.critChance ?? 0) * 100)}%</span>
            </div>
          )}
          <div className="stat-box flex items-center gap-1">
            <MapPin className="w-4 h-4 text-green-400" />
            <span>{Math.floor(distance)}m</span>
          </div>
          <div className="stat-box flex items-center gap-1">
            <Skull className="w-4 h-4 text-red-400" />
            <span>{enemiesDefeated}</span>
          </div>
          <div className="stat-box flex items-center gap-1 bg-yellow-900/60">
            <span className="text-yellow-400">🌿</span>
            <span className="text-yellow-300">+{chillPointsEarnedThisRun}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
