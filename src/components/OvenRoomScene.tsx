import { Text } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

const stop = (e: ThreeEvent<MouseEvent>) => e.stopPropagation();

export function OvenRoomScene() {
  const ceilingRef = useRef<THREE.Group>(null);
  const glassRef = useRef<THREE.Mesh>(null);
  const ventRef = useRef<THREE.Mesh>(null);
  const chandelierRef = useRef<THREE.Mesh>(null);

  const {
    gameState,
    handleBroken,
    dialVisible,
    glassOpen,
    phoneBlink,
    ovenEnabled,
    ceilingOpen,
    redLight,
    chandelierDrop,
    ventOpen,
    hasKey,
    flaskPicked,
    flaskPlaced,
    coastersPressed,
    clickDoorHandle,
    pickupKey,
    clickGlass,
    clickPhone,
    clickDial,
    readBook,
    clickCooler,
    clickCoaster,
    pickupFlask,
    placeFlask,
    tryEscape
  } = useGameStore();

  const heatColor = useMemo(() => {
    if (!ovenEnabled) return '#8b6b4e';
    if (gameState === 'CHANDELIER_FIRE' || gameState === 'COASTERS_REVEAL' || gameState === 'WATER_WEIGHT' || gameState === 'ESCAPE') {
      return '#d25a3f';
    }
    return '#ab7b52';
  }, [gameState, ovenEnabled]);

  useFrame((_, dt) => {
    if (ceilingRef.current) {
      const x = THREE.MathUtils.damp(ceilingRef.current.position.x, -ceilingOpen * 2.2, 5, dt);
      ceilingRef.current.position.x = x;
    }
    if (glassRef.current) {
      glassRef.current.position.x = THREE.MathUtils.damp(glassRef.current.position.x, glassOpen ? 2.2 : 0.5, 6, dt);
    }
    if (ventRef.current) {
      ventRef.current.rotation.y = THREE.MathUtils.damp(ventRef.current.rotation.y, -ventOpen * 1.4, 5, dt);
    }
    if (chandelierRef.current) {
      chandelierRef.current.position.y = THREE.MathUtils.damp(chandelierRef.current.position.y, 4 - chandelierDrop * 2.2, 4, dt);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5 - redLight * 0.2} color={redLight ? '#ff8877' : '#ffffff'} />
      <pointLight position={[0, 4.5, 0]} intensity={2 + redLight * 1.5} color={redLight ? '#ff4a2a' : '#fff2d0'} />

      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[18, 0.5, 18]} />
        <meshStandardMaterial color={heatColor} />
      </mesh>

      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[18, 0.3, 18]} />
        <meshStandardMaterial color={ovenEnabled ? '#5f2a2a' : '#8b7b6d'} />
      </mesh>

      <group>
        <mesh position={[0, 2.5, -9]}>
          <boxGeometry args={[18, 5, 0.2]} />
          <meshStandardMaterial color={heatColor} />
        </mesh>
        <mesh position={[0, 2.5, 9]}>
          <boxGeometry args={[18, 5, 0.2]} />
          <meshStandardMaterial color={heatColor} />
        </mesh>
        <mesh position={[-9, 2.5, 0]}>
          <boxGeometry args={[0.2, 5, 18]} />
          <meshStandardMaterial color={heatColor} />
        </mesh>
        <mesh position={[9, 2.5, 0]}>
          <boxGeometry args={[0.2, 5, 18]} />
          <meshStandardMaterial color={heatColor} />
        </mesh>
      </group>

      <mesh position={[0, 2, -8.8]}>
        <boxGeometry args={[2.5, 4, 0.1]} />
        <meshStandardMaterial color="#3b2e2e" />
      </mesh>
      {!handleBroken && (
        <mesh position={[0.8, 2, -8.6]} onClick={(e) => (stop(e), clickDoorHandle())}>
          <sphereGeometry args={[0.12, 20, 20]} />
          <meshStandardMaterial color="#d8ba8e" />
        </mesh>
      )}
      {dialVisible && (
        <mesh position={[0.8, 2, -8.6]} onClick={(e) => (stop(e), clickDial())}>
          <cylinderGeometry args={[0.18, 0.18, 0.07, 32]} />
          <meshStandardMaterial color="#8e949f" metalness={0.6} roughness={0.3} />
        </mesh>
      )}

      <mesh position={[-4.6, 1.2, -5]}>
        <boxGeometry args={[2.8, 1, 1.2]} />
        <meshStandardMaterial color="#4a5568" />
      </mesh>

      {!hasKey && (
        <mesh position={[-4.4, 1.8, -5]} onClick={(e) => (stop(e), pickupKey())}>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial color="#f4d35e" />
        </mesh>
      )}

      <mesh position={[5.5, 1.4, -2.4]}>
        <boxGeometry args={[3, 1.8, 1.2]} />
        <meshStandardMaterial color="#4b2f2a" />
      </mesh>

      <mesh ref={glassRef} position={[0.5, 2.5, -2.4]} onClick={(e) => (stop(e), clickGlass())}>
        <boxGeometry args={[2.2, 1.3, 0.08]} />
        <meshStandardMaterial color="#9fb6bf" roughness={0.8} transparent opacity={0.75} />
      </mesh>

      <mesh position={[6.2, 1.6, -2.2]}>
        <capsuleGeometry args={[0.2, 0.8, 8, 12]} />
        <meshStandardMaterial color="#d7d6d3" />
      </mesh>

      <mesh position={[5.3, 1.55, -2.0]} onClick={(e) => (stop(e), clickPhone())}>
        <boxGeometry args={[0.45, 0.15, 0.35]} />
        <meshStandardMaterial emissive={phoneBlink ? '#ff3333' : '#000000'} color="#1a1a1a" />
      </mesh>

      <mesh position={[-1.5, 0.8, 1.6]}>
        <boxGeometry args={[2.8, 0.2, 1.8]} />
        <meshStandardMaterial color="#6e4b2f" />
      </mesh>

      {Array.from({ length: 6 }).map((_, i) => {
        const row = i < 3 ? -0.35 : 0.35;
        const col = (i % 3) - 1;
        const filled = i < coastersPressed;
        return (
          <mesh
            key={i}
            position={[-1.5 + col * 0.8, 0.92, 1.6 + row]}
            onClick={(e) => (stop(e), flaskPicked && i === 5 ? placeFlask() : clickCoaster())}
          >
            <cylinderGeometry args={[0.18, 0.18, 0.03, 24]} />
            <meshStandardMaterial color={filled || (flaskPlaced && i === 5) ? '#4fa3ff' : '#d9c7a5'} />
          </mesh>
        );
      })}

      <mesh position={[-2.4, 1.0, 1.2]} onClick={(e) => (stop(e), readBook())}>
        <boxGeometry args={[0.45, 0.08, 0.65]} />
        <meshStandardMaterial color="#7a1f1f" />
      </mesh>

      <mesh position={[2.8, 1.2, 2]} onClick={(e) => (stop(e), clickCooler())}>
        <boxGeometry args={[0.9, 2.1, 0.9]} />
        <meshStandardMaterial color="#d6e3f8" />
      </mesh>

      <mesh ref={ventRef} position={[8.8, 2.8, 3.2]} onClick={(e) => (stop(e), tryEscape())}>
        <boxGeometry args={[0.1, 1.5, 2.3]} />
        <meshStandardMaterial color="#7a7f84" />
      </mesh>

      <mesh ref={chandelierRef} position={[0, 4, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.22, 24]} />
        <meshStandardMaterial color="#b88455" emissive={chandelierDrop ? '#ff7a00' : '#000'} emissiveIntensity={chandelierDrop ? 1.5 : 0} />
      </mesh>

      <group ref={ceilingRef} position={[0, 4.85, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[4, 0.18, 2]} />
          <meshStandardMaterial color="#666" />
        </mesh>
        {ovenEnabled && (
          <>
            <mesh position={[0, -0.4, 0.55]}>
              <cylinderGeometry args={[0.09, 0.09, 2.8, 16]} />
              <meshStandardMaterial color="#ff2525" emissive="#ff1010" emissiveIntensity={1.5} />
            </mesh>
            <mesh position={[0, -0.4, -0.55]}>
              <cylinderGeometry args={[0.09, 0.09, 2.8, 16]} />
              <meshStandardMaterial color="#ff2525" emissive="#ff1010" emissiveIntensity={1.5} />
            </mesh>
          </>
        )}
      </group>

      {!flaskPicked && (
        <mesh position={[7.2, 0.85, 7]} onClick={(e) => (stop(e), pickupFlask())}>
          <capsuleGeometry args={[0.14, 0.45, 8, 12]} />
          <meshStandardMaterial color="#b8c2ce" metalness={0.95} roughness={0.2} />
        </mesh>
      )}

      <Text position={[0, 5.2, -7]} fontSize={0.25} color="white">
        Escape Room: Печь
      </Text>
    </>
  );
}
