// Game State Types
export type GameScreen = 'menu' | 'playing' | 'reward' | 'gameover' | 'shop';

export type EnemyType = 'slime' | 'goblin' | 'bird';

export type UpgradeType = 'health' | 'attack' | 'defense' | 'speed' | 'vampirism' | 'crit';

export interface CharacterStats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  attackSpeed: number;
  critChance?: number; // 0-1, chance to deal 1.5x damage
  critDamage?: number; // multiplier for crit damage
}

export interface Enemy {
  id: string;
  type: EnemyType;
  name: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  attackSpeed: number;
  attackRange: number;
  reward: number;
}

export interface Upgrade {
  type: UpgradeType;
  name: string;
  description: string;
  icon: string;
}

export interface PermanentUpgrade {
  type: 'baseHealth' | 'baseAttack' | 'baseDefense';
  name: string;
  description: string;
  cost: number;
  costIncrease: number;
  value: number;
  level: number;
}

export interface GameState {
  // Screen state
  currentScreen: GameScreen;
  
  // Player stats (current run)
  playerStats: CharacterStats;
  
  // Base stats (permanent upgrades)
  baseStats: {
    health: number;
    attack: number;
    defense: number;
  };
  
  // Currency
  chillPoints: number;
  chillPointsEarnedThisRun: number;
  
  // Run progress
  distance: number;
  enemiesDefeated: number;
  upgradesCollected: UpgradeType[];
  
  // Current enemy
  currentEnemy: Enemy | null;
  
  // Combat state
  isInCombat: boolean;
  lastAttackTime: number;
  enemyLastAttackTime: number;
  
  // Reward state
  availableUpgrades: Upgrade[];
  rewardTimer: number;
  
  // Permanent upgrades
  permanentUpgrades: PermanentUpgrade[];
  
  // Settings
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

// Enemy definitions
export const ENEMY_DEFINITIONS: Record<EnemyType, Omit<Enemy, 'id' | 'hp'>> = {
  slime: {
    type: 'slime',
    name: 'Slime',
    maxHp: 30,
    attack: 5,
    defense: 0,
    attackSpeed: 0.8,
    attackRange: 50,
    reward: 10,
  },
  goblin: {
    type: 'goblin',
    name: 'Goblin',
    maxHp: 50,
    attack: 8,
    defense: 2,
    attackSpeed: 1.0,
    attackRange: 60,
    reward: 15,
  },
  bird: {
    type: 'bird',
    name: 'Bird',
    maxHp: 25,
    attack: 6,
    defense: 0,
    attackSpeed: 1.5,
    attackRange: 55,
    reward: 12,
  },
};

// Upgrade definitions
export const UPGRADE_DEFINITIONS: Record<UpgradeType, Upgrade> = {
  health: {
    type: 'health',
    name: 'Health Up',
    description: '+20 Max HP, heal 10 HP',
    icon: '❤️',
  },
  attack: {
    type: 'attack',
    name: 'Attack Up',
    description: '+3 Attack Damage',
    icon: '⚔️',
  },
  defense: {
    type: 'defense',
    name: 'Defense Up',
    description: '-1 Damage Taken',
    icon: '🛡️',
  },
  speed: {
    type: 'speed',
    name: 'Speed Up',
    description: '+10% Attack Speed',
    icon: '⚡',
  },
  vampirism: {
    type: 'vampirism',
    name: 'Vampirism',
    description: 'Heal 2 HP per enemy killed',
    icon: '🧛',
  },
  crit: {
    type: 'crit',
    name: 'Critical Strike',
    description: '+5% Crit Chance, +0.2x Crit Damage',
    icon: '💥',
  },
};

// Initial permanent upgrades
export const INITIAL_PERMANENT_UPGRADES: PermanentUpgrade[] = [
  {
    type: 'baseHealth',
    name: 'Starting Health',
    description: '+10 Starting HP',
    cost: 100,
    costIncrease: 50,
    value: 10,
    level: 0,
  },
  {
    type: 'baseAttack',
    name: 'Starting Attack',
    description: '+2 Starting Attack',
    cost: 150,
    costIncrease: 75,
    value: 2,
    level: 0,
  },
  {
    type: 'baseDefense',
    name: 'Starting Defense',
    description: '+1 Starting Defense',
    cost: 200,
    costIncrease: 100,
    value: 1,
    level: 0,
  },
];

// Game constants
export const GAME_CONSTANTS = {
  PLAYER_BASE_HP: 100,
  PLAYER_BASE_ATTACK: 10,
  PLAYER_BASE_DEFENSE: 0,
  PLAYER_BASE_ATTACK_SPEED: 1.0,
  
  ENEMY_SPAWN_MIN: 3000,
  ENEMY_SPAWN_MAX: 5000,
  
  REWARD_TIMER_SECONDS: 5,
  
  DISTANCE_PER_SECOND: 10,
  
  ATTACK_RANGE: 80,
};
