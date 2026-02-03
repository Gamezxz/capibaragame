import { useEffect, useRef, useState, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSound } from '@/hooks/useSound';
import type { Enemy } from '@/types/game';

interface DamageNumber {
  id: string;
  value: number;
  x: number;
  y: number;
  isPlayer: boolean;
  isCrit?: boolean;
}

interface Particle {
  id: string;
  x: number;
  y: number;
}

export function CombatArea() {
  const { 
    playerStats, 
    currentEnemy, 
    isInCombat, 
    vibrationEnabled 
  } = useGameStore();
  
  const { playAttack, playHit } = useSound();
  
  const [playerAnim, setPlayerAnim] = useState<'walk' | 'attack' | 'hurt' | 'idle'>('walk');
  const [enemyAnim, setEnemyAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [playerFlash, setPlayerFlash] = useState(false);
  const [enemyFlash, setEnemyFlash] = useState(false);
  
  const combatLoopRef = useRef<number | undefined>(undefined);
  const lastPlayerAttackRef = useRef<number>(0);
  const lastEnemyAttackRef = useRef<number>(0);

  // Add damage number
  const addDamageNumber = useCallback((value: number, x: number, y: number, isPlayer: boolean, isCrit = false) => {
    const id = Math.random().toString(36).substr(2, 9);
    setDamageNumbers(prev => [...prev, { id, value, x, y, isPlayer, isCrit }]);
    setTimeout(() => {
      setDamageNumbers(prev => prev.filter(d => d.id !== id));
    }, isCrit ? 1500 : 1000);
  }, []);

  // Add particle effect
  const addParticle = useCallback((x: number, y: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    setParticles(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 300);
  }, []);

  // Combat loop
  useEffect(() => {
    if (!isInCombat || !currentEnemy) {
      setPlayerAnim('walk');
      setEnemyAnim('idle');
      return;
    }

    const combatLoop = (currentTime: number) => {
      const store = useGameStore.getState();

      // Player attack
      const playerAttackInterval = 1000 / store.playerStats.attackSpeed;
      if (currentTime - lastPlayerAttackRef.current >= playerAttackInterval) {
        // Calculate damage with crit
        const critChance = store.playerStats.critChance || 0;
        const critDamage = store.playerStats.critDamage || 1.5;
        const isCrit = Math.random() < critChance;
        const baseDamage = Math.max(1, store.playerStats.attack - currentEnemy.defense);
        const damage = isCrit ? Math.floor(baseDamage * critDamage) : baseDamage;

        // Player attacks
        setPlayerAnim('attack');
        setTimeout(() => setPlayerAnim('walk'), 300);

        // Visual feedback
        setEnemyFlash(true);
        setTimeout(() => setEnemyFlash(false), 150);
        addParticle(65, 50);
        addDamageNumber(damage, 65, 40, false, isCrit);

        // Sound effect - louder sound on crit
        if (isCrit) {
          playAttack(); // Could have a separate crit sound
        } else {
          playAttack();
        }

        // Vibration - stronger on crit
        if (vibrationEnabled && navigator.vibrate) {
          navigator.vibrate(isCrit ? [50, 30, 50] : 50);
        }

        lastPlayerAttackRef.current = currentTime;

        // Actually perform the attack in the store
        store.playerAttack();

        // Check if enemy was defeated
        const updatedStore = useGameStore.getState();
        if (!updatedStore.currentEnemy || updatedStore.currentEnemy.hp <= 0) {
          return; // Enemy defeated, exit combat loop
        }
      }

      // Enemy attack
      const enemyAttackInterval = 1000 / currentEnemy.attackSpeed;
      if (currentTime - lastEnemyAttackRef.current >= enemyAttackInterval) {
        // Calculate damage for visual display
        const damage = Math.max(1, currentEnemy.attack - store.playerStats.defense);

        // Enemy attacks
        setEnemyAnim('attack');
        setTimeout(() => setEnemyAnim('idle'), 300);

        // Visual feedback
        setPlayerFlash(true);
        setTimeout(() => setPlayerFlash(false), 150);
        addParticle(35, 50);
        addDamageNumber(damage, 35, 40, true);

        // Sound effect
        playHit();

        // Vibration
        if (vibrationEnabled && navigator.vibrate) {
          navigator.vibrate(100);
        }

        lastEnemyAttackRef.current = currentTime;

        // Actually perform the attack in the store
        store.enemyAttack();

        // Check if player was defeated
        const updatedStore = useGameStore.getState();
        if (updatedStore.playerStats.hp <= 0) {
          return; // Player defeated, exit combat loop
        }
      }

      combatLoopRef.current = requestAnimationFrame(combatLoop);
    };

    combatLoopRef.current = requestAnimationFrame(combatLoop);

    return () => {
      if (combatLoopRef.current !== undefined) {
        cancelAnimationFrame(combatLoopRef.current);
      }
    };
  }, [isInCombat, currentEnemy?.id, vibrationEnabled, addDamageNumber, addParticle, playAttack, playHit]);

  // Reset attack timing when entering combat (new enemy spawns)
  useEffect(() => {
    if (isInCombat && currentEnemy) {
      // Reset attack timers when a new enemy appears
      lastPlayerAttackRef.current = performance.now();
      lastEnemyAttackRef.current = performance.now();
    }
  }, [currentEnemy?.id, isInCombat]);

  const getEnemyImage = (enemy: Enemy | null) => {
    if (!enemy) return '';
    switch (enemy.type) {
      case 'slime': return '/assets/enemy_slime.png';
      case 'goblin': return '/assets/enemy_goblin.png';
      case 'bird': return '/assets/enemy_bird.png';
      default: return '';
    }
  };

  const getPlayerImage = () => {
    if (playerAnim === 'attack') return '/assets/capybara_attack.png';
    if (playerAnim === 'hurt') return '/assets/capybara_hurt.png';
    return '/assets/capybara_walk.png';
  };

  return (
    <div className="relative flex-1 flex items-center justify-center">
      {/* Ground */}
      <div className="ground">
        <div className="ground-pattern" />
      </div>

      {/* Combat Arena */}
      <div className="relative w-full max-w-2xl h-64 flex items-end justify-center pb-8">
        {/* Player (Capybara) - Left side */}
        <div className="relative flex-1 flex justify-end pr-8">
          <div 
            className={`relative transition-all duration-150 ${
              playerAnim === 'attack' ? 'character-attack' : 
              playerAnim === 'hurt' ? 'character-hurt' : 
              playerAnim === 'walk' ? 'character-walk' : ''
            }`}
          >
            <img 
              src={getPlayerImage()} 
              alt="Capybara" 
              className={`w-32 h-32 md:w-40 md:h-40 object-contain transition-all duration-150 ${
                playerFlash ? 'brightness-200' : ''
              }`}
            />
            {/* Player HP bar */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-24">
              <div className="hp-bar-container h-2">
                <div 
                  className={`hp-bar-fill h-full ${
                    (playerStats.hp / playerStats.maxHp) * 100 > 60 ? 'high' : 
                    (playerStats.hp / playerStats.maxHp) * 100 > 30 ? 'medium' : 'low'
                  }`}
                  style={{ width: `${(playerStats.hp / playerStats.maxHp) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* VS indicator */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          {isInCombat && (
            <div className="text-4xl font-black text-red-500 animate-pulse" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
              VS
            </div>
          )}
        </div>

        {/* Enemy - Right side */}
        <div className="relative flex-1 flex justify-start pl-8">
          {currentEnemy && (
            <div 
              className={`relative transition-all duration-150 ${
                enemyAnim === 'attack' ? 'character-attack' : 
                enemyAnim === 'hurt' ? 'character-hurt' : ''
              }`}
              style={{ transform: 'scaleX(-1)' }} // Flip enemy to face player
            >
              <img 
                src={getEnemyImage(currentEnemy)} 
                alt={currentEnemy.name} 
                className={`w-28 h-28 md:w-36 md:h-36 object-contain transition-all duration-150 ${
                  enemyFlash ? 'brightness-200' : ''
                }`}
              />
              {/* Enemy HP bar */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-24" style={{ transform: 'scaleX(-1)' }}>
                <div className="hp-bar-container h-2">
                  <div 
                    className="hp-bar-fill h-full high"
                    style={{ width: `${(currentEnemy.hp / currentEnemy.maxHp) * 100}%` }}
                  />
                </div>
              </div>
              {/* Enemy name */}
              <div 
                className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap"
                style={{ transform: 'scaleX(-1)' }}
              >
                <span className="px-2 py-1 bg-black/60 text-white text-xs font-bold rounded">
                  {currentEnemy.name}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Damage Numbers */}
      {damageNumbers.map(dmg => (
        <div
          key={dmg.id}
          className={`absolute damage-number font-black pointer-events-none z-20 ${
            dmg.isPlayer ? 'text-red-500' : 'text-yellow-400'
          } ${dmg.isCrit ? 'text-4xl damage-crit' : 'text-2xl'}`}
          style={{
            left: `${dmg.x}%`,
            top: `${dmg.y}%`,
            textShadow: dmg.isCrit
              ? '0 0 10px #ff6600, 0 0 20px #ff6600, 3px 3px 6px rgba(0,0,0,0.8)'
              : '2px 2px 4px rgba(0,0,0,0.8)'
          }}
        >
          {dmg.isCrit && '💥 '} -{dmg.value}
        </div>
      ))}

      {/* Particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute hit-spark pointer-events-none z-10"
          style={{ 
            left: `${particle.x}%`, 
            top: `${particle.y}%`,
          }}
        />
      ))}

      {/* Walking dust effect */}
      {!isInCombat && (
        <div className="absolute bottom-20 left-1/4 w-8 h-8 bg-white/30 rounded-full animate-ping" />
      )}
    </div>
  );
}
