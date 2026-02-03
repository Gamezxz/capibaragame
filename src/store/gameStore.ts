import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GameState,
  GameScreen,
  Enemy,
  EnemyType,
  Upgrade,
  UpgradeType,
  PermanentUpgrade,
} from '@/types/game';
import {
  ENEMY_DEFINITIONS,
  UPGRADE_DEFINITIONS,
  INITIAL_PERMANENT_UPGRADES,
  GAME_CONSTANTS,
} from '@/types/game';

interface GameActions {
  // Screen navigation
  setScreen: (screen: GameScreen) => void;

  // Game flow
  startRun: () => void;
  endRun: () => void;
  restartRun: () => void;

  // Combat
  spawnEnemy: () => void;
  playerAttack: () => void;
  enemyAttack: () => void;
  defeatEnemy: () => void;
  takeDamage: (damage: number) => void;

  // Upgrades
  generateRewardUpgrades: () => void;
  selectUpgrade: (upgradeType: UpgradeType) => void;
  applyUpgrade: (upgradeType: UpgradeType) => void;

  // Permanent upgrades
  buyPermanentUpgrade: (upgradeType: PermanentUpgrade['type']) => boolean;
  
  // Progress
  updateDistance: (delta: number) => void;
  
  // Settings
  toggleSound: () => void;
  toggleVibration: () => void;
  
  // Reset
  resetGame: () => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const getRandomEnemyType = (): EnemyType => {
  const types: EnemyType[] = ['slime', 'goblin', 'bird'];
  return types[Math.floor(Math.random() * types.length)];
};

const getRandomUpgrades = (count: number): Upgrade[] => {
  const types = Object.keys(UPGRADE_DEFINITIONS) as UpgradeType[];
  const shuffled = [...types].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(type => UPGRADE_DEFINITIONS[type]);
};

const calculateDamage = (attack: number, defense: number): number => {
  return Math.max(1, attack - defense);
};

const initialPlayerStats = (baseStats: { health: number; attack: number; defense: number }) => ({
  hp: GAME_CONSTANTS.PLAYER_BASE_HP + baseStats.health,
  maxHp: GAME_CONSTANTS.PLAYER_BASE_HP + baseStats.health,
  attack: GAME_CONSTANTS.PLAYER_BASE_ATTACK + baseStats.attack,
  defense: GAME_CONSTANTS.PLAYER_BASE_DEFENSE + baseStats.defense,
  attackSpeed: GAME_CONSTANTS.PLAYER_BASE_ATTACK_SPEED,
  critChance: 0.05, // 5% base crit chance
  critDamage: 1.5, // 1.5x crit damage
});

// Scale enemy difficulty based on enemies defeated
const scaleEnemy = (enemy: Enemy, enemiesDefeated: number, distance: number): Enemy => {
  const scalingFactor = 1 + (enemiesDefeated * 0.1) + (distance / 1000);
  return {
    ...enemy,
    maxHp: Math.floor(enemy.maxHp * scalingFactor),
    hp: Math.floor(enemy.maxHp * scalingFactor),
    attack: Math.floor(enemy.attack * scalingFactor),
    defense: Math.floor(enemy.defense * scalingFactor),
  };
};

const initialState: Omit<GameState, 'chillPoints' | 'baseStats' | 'permanentUpgrades' | 'soundEnabled' | 'vibrationEnabled'> = {
  currentScreen: 'menu',
  playerStats: initialPlayerStats({ health: 0, attack: 0, defense: 0 }),
  chillPointsEarnedThisRun: 0,
  distance: 0,
  enemiesDefeated: 0,
  upgradesCollected: [],
  currentEnemy: null,
  isInCombat: false,
  lastAttackTime: 0,
  enemyLastAttackTime: 0,
  availableUpgrades: [],
  rewardTimer: GAME_CONSTANTS.REWARD_TIMER_SECONDS,
};

type GameStore = GameState & GameActions;

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      // Initial state
      ...initialState,
      chillPoints: 0,
      baseStats: { health: 0, attack: 0, defense: 0 },
      permanentUpgrades: INITIAL_PERMANENT_UPGRADES,
      soundEnabled: true,
      vibrationEnabled: true,

      // Screen navigation
      setScreen: (screen) => set({ currentScreen: screen }),

      // Game flow
      startRun: () => {
        const { baseStats } = get();
        set({
          currentScreen: 'playing',
          playerStats: initialPlayerStats(baseStats),
          chillPointsEarnedThisRun: 0,
          distance: 0,
          enemiesDefeated: 0,
          upgradesCollected: [],
          currentEnemy: null,
          isInCombat: false,
          lastAttackTime: 0,
          enemyLastAttackTime: 0,
          availableUpgrades: [],
          rewardTimer: GAME_CONSTANTS.REWARD_TIMER_SECONDS,
        });
        // Spawn first enemy after a short delay
        setTimeout(() => get().spawnEnemy(), 1000);
      },

      endRun: () => {
        const { chillPointsEarnedThisRun, chillPoints } = get();
        set({
          currentScreen: 'gameover',
          chillPoints: chillPoints + chillPointsEarnedThisRun,
          isInCombat: false,
          currentEnemy: null,
          playerStats: { ...get().playerStats, hp: 0 },
        });
      },

      restartRun: () => {
        get().startRun();
      },

      // Combat
      spawnEnemy: () => {
        const { enemiesDefeated, distance } = get();
        const enemyType = getRandomEnemyType();
        const enemyDef = ENEMY_DEFINITIONS[enemyType];
        const baseEnemy: Enemy = {
          ...enemyDef,
          id: generateId(),
          hp: enemyDef.maxHp,
        };
        // Scale enemy difficulty based on progress
        const scaledEnemy = scaleEnemy(baseEnemy, enemiesDefeated, distance);
        set({
          currentEnemy: scaledEnemy,
          isInCombat: true,
        });
      },

      playerAttack: () => {
        const { playerStats, currentEnemy } = get();
        if (!currentEnemy) return;

        const damage = calculateDamage(playerStats.attack, currentEnemy.defense);
        const newHp = currentEnemy.hp - damage;

        if (newHp <= 0) {
          set({
            currentEnemy: { ...currentEnemy, hp: 0 },
          });
          // Use a shorter delay for snappier gameplay
          setTimeout(() => get().defeatEnemy(), 200);
        } else {
          set({
            currentEnemy: { ...currentEnemy, hp: newHp },
          });
        }
      },

      enemyAttack: () => {
        const { playerStats, currentEnemy } = get();
        if (!currentEnemy) return;

        const damage = calculateDamage(currentEnemy.attack, playerStats.defense);
        get().takeDamage(damage);
      },

      defeatEnemy: () => {
        const { 
          currentEnemy, 
          enemiesDefeated, 
          chillPointsEarnedThisRun, 
          upgradesCollected,
          playerStats 
        } = get();
        
        if (!currentEnemy) return;

        // Check for vampirism heal
        const vampirismCount = upgradesCollected.filter(u => u === 'vampirism').length;
        const healAmount = vampirismCount * 2;
        
        let newHp = playerStats.hp;
        if (healAmount > 0) {
          newHp = Math.min(playerStats.maxHp, playerStats.hp + healAmount);
        }

        set({
          enemiesDefeated: enemiesDefeated + 1,
          chillPointsEarnedThisRun: chillPointsEarnedThisRun + currentEnemy.reward,
          currentEnemy: null,
          isInCombat: false,
          playerStats: { ...playerStats, hp: newHp },
        });

        // Generate rewards
        get().generateRewardUpgrades();
      },

      takeDamage: (damage) => {
        const { playerStats } = get();
        const newHp = playerStats.hp - damage;

        if (newHp <= 0) {
          set({
            playerStats: { ...playerStats, hp: 0 },
          });
          setTimeout(() => get().endRun(), 500);
        } else {
          set({
            playerStats: { ...playerStats, hp: newHp },
          });
        }
      },

      // Upgrades
      generateRewardUpgrades: () => {
        const upgrades = getRandomUpgrades(3);
        set({
          availableUpgrades: upgrades,
          rewardTimer: GAME_CONSTANTS.REWARD_TIMER_SECONDS,
          currentScreen: 'reward',
        });
      },

      selectUpgrade: (upgradeType) => {
        get().applyUpgrade(upgradeType);
      },

      applyUpgrade: (upgradeType) => {
        const { playerStats, upgradesCollected } = get();
        let newStats = { ...playerStats };

        switch (upgradeType) {
          case 'health':
            newStats.maxHp += 20;
            newStats.hp = Math.min(newStats.maxHp, newStats.hp + 10);
            break;
          case 'attack':
            newStats.attack += 3;
            break;
          case 'defense':
            newStats.defense += 1;
            break;
          case 'speed':
            newStats.attackSpeed *= 1.1;
            break;
          case 'vampirism':
            // Vampirism is handled in defeatEnemy
            break;
          case 'crit':
            newStats.critChance = (newStats.critChance || 0.05) + 0.05;
            newStats.critDamage = (newStats.critDamage || 1.5) + 0.2;
            break;
        }

        set({
          playerStats: newStats,
          upgradesCollected: [...upgradesCollected, upgradeType],
          currentScreen: 'playing',
          availableUpgrades: [],
        });

        // Spawn next enemy after a short delay
        setTimeout(() => get().spawnEnemy(), 1500);
      },

      // Permanent upgrades
      buyPermanentUpgrade: (upgradeType) => {
        const { chillPoints, permanentUpgrades, baseStats } = get();
        const upgrade = permanentUpgrades.find(u => u.type === upgradeType);
        
        if (!upgrade || chillPoints < upgrade.cost) {
          return false;
        }

        const newUpgrades = permanentUpgrades.map(u => {
          if (u.type === upgradeType) {
            return {
              ...u,
              cost: u.cost + u.costIncrease,
              level: u.level + 1,
            };
          }
          return u;
        });

        const newBaseStats = { ...baseStats };
        switch (upgradeType) {
          case 'baseHealth':
            newBaseStats.health += upgrade.value;
            break;
          case 'baseAttack':
            newBaseStats.attack += upgrade.value;
            break;
          case 'baseDefense':
            newBaseStats.defense += upgrade.value;
            break;
        }

        set({
          chillPoints: chillPoints - upgrade.cost,
          permanentUpgrades: newUpgrades,
          baseStats: newBaseStats,
        });

        return true;
      },

      // Progress
      updateDistance: (delta) => {
        const { distance } = get();
        set({ distance: distance + delta });
      },

      // Settings
      toggleSound: () => {
        set(state => ({ soundEnabled: !state.soundEnabled }));
      },

      toggleVibration: () => {
        set(state => ({ vibrationEnabled: !state.vibrationEnabled }));
      },

      // Reset
      resetGame: () => {
        set({
          ...initialState,
          chillPoints: 0,
          baseStats: { health: 0, attack: 0, defense: 0 },
          permanentUpgrades: INITIAL_PERMANENT_UPGRADES,
          soundEnabled: true,
          vibrationEnabled: true,
        });
      },
    }),
    {
      name: 'capybara-go-storage',
      partialize: (state) => ({
        chillPoints: state.chillPoints,
        baseStats: state.baseStats,
        permanentUpgrades: state.permanentUpgrades,
        soundEnabled: state.soundEnabled,
        vibrationEnabled: state.vibrationEnabled,
      }),
    }
  )
);

// Combat timing helpers - managed in CombatArea component
