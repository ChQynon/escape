import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect } from 'react';
import { OvenRoomScene } from './components/OvenRoomScene';
import { PlayerController } from './components/PlayerController';
import { useGameStore } from './store/gameStore';

function Hud() {
  const { timer, temperature, maxTemperature, message, gameState, gameOverText } = useGameStore();

  return (
    <div className="pointer-events-none absolute inset-0 text-white">
      <div className="flex justify-between p-4 text-sm md:text-base">
        <div className="rounded bg-black/45 px-3 py-2">Таймер: {timer}s</div>
        <div className="rounded bg-black/45 px-3 py-2">Температура: {temperature.toFixed(1)}°C / {maxTemperature}°C</div>
      </div>

      <div className="absolute left-1/2 top-8 w-[min(92vw,680px)] -translate-x-1/2 rounded bg-black/60 px-4 py-2 text-center text-sm md:text-base">
        {message}
      </div>

      {(gameState === 'WIN' || gameState === 'LOSE') && (
        <div className={`absolute inset-0 flex items-center justify-center text-4xl font-bold ${gameState === 'LOSE' ? 'bg-red-900/75' : 'bg-black/85'}`}>
          {gameOverText}
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded bg-black/55 px-3 py-2 text-xs md:text-sm">
        Кликните по экрану для захвата мыши. WASD + мышь. Кликайте на объекты для взаимодействия.
      </div>
    </div>
  );
}

export default function App() {
  const { start, tick, evaporationTick } = useGameStore();

  useEffect(() => {
    start();
    const heatTimer = window.setInterval(() => tick(), 1000);
    const evaporation = window.setInterval(() => evaporationTick(), 5000);

    return () => {
      window.clearInterval(heatTimer);
      window.clearInterval(evaporation);
    };
  }, [evaporationTick, start, tick]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      <Canvas camera={{ position: [0, 1.7, 6.5], fov: 70 }} shadows>
        <Suspense fallback={null}>
          <OvenRoomScene />
          <PlayerController />
        </Suspense>
      </Canvas>
      <Hud />
    </main>
  );
}
