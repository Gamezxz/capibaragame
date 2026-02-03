import { useGameStore } from '@/store/gameStore';
import { MainMenu } from '@/components/MainMenu';
import { GameScreen } from '@/components/GameScreen';
import { GameOverScreen } from '@/components/GameOverScreen';
import { ShopScreen } from '@/components/ShopScreen';
import './App.css';

function App() {
  const { currentScreen } = useGameStore();

  return (
    <div className="w-full h-screen overflow-hidden">
      {currentScreen === 'menu' && <MainMenu />}
      {currentScreen === 'playing' && <GameScreen />}
      {currentScreen === 'reward' && <GameScreen />}
      {currentScreen === 'gameover' && (
        <>
          <GameScreen />
          <GameOverScreen />
        </>
      )}
      {currentScreen === 'shop' && <ShopScreen />}
    </div>
  );
}

export default App;
