import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';
import { GameHUD } from './GameHUD';
import { CombatArea } from './CombatArea';
import { RewardScreen } from './RewardScreen';
import { GAME_CONSTANTS } from '@/types/game';

export function GameScreen() {
  const {
    currentScreen,
    updateDistance,
    isInCombat,
    playerStats
  } = useGameStore();

  const lastDistanceUpdateRef = useRef(0);

  // Distance update loop - only during 'playing' screen and when alive
  useEffect(() => {
    // Don't update distance if not playing or if player is dead
    if (currentScreen !== 'playing' || playerStats.hp <= 0) return;

    const distanceLoop = (currentTime: number) => {
      // Check again in case state changed
      const currentState = useGameStore.getState();
      if (currentState.currentScreen !== 'playing' || currentState.playerStats.hp <= 0) {
        return;
      }

      if (currentTime - lastDistanceUpdateRef.current >= 100) {
        // Update distance every 100ms (only when not in combat)
        if (!currentState.isInCombat) {
          updateDistance(GAME_CONSTANTS.DISTANCE_PER_SECOND / 10);
        }
        lastDistanceUpdateRef.current = currentTime;
      }
      requestAnimationFrame(distanceLoop);
    };

    const animationId = requestAnimationFrame(distanceLoop);
    return () => cancelAnimationFrame(animationId);
  }, [currentScreen, isInCombat, playerStats.hp, updateDistance]);

  return (
    <div className="game-container flex flex-col">
      {/* HUD */}
      <GameHUD />

      {/* Combat Area */}
      <CombatArea />

      {/* Reward Screen Overlay */}
      {currentScreen === 'reward' && <RewardScreen />}
    </div>
  );
}
