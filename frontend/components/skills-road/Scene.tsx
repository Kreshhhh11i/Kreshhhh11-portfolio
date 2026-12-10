'use client';

import React, { useRef, useState, useEffect, useLayoutEffect, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerformanceMonitor, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { SkillItem, SkillCategory } from './data';
import { TileLayoutPoint, TILE_SPACING } from './layouts';
import { Tile } from './Tile';
import { Token } from './Token';

// Filter benign upstream Three.js deprecation notices and ANGLE HLSL precision warnings
if (typeof window !== 'undefined') {
  const origWarn = console.warn;
  console.warn = (...args: any[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : '';
    if (
      msg.includes('THREE.Clock:') ||
      msg.includes('PCFSoftShadowMap') ||
      msg.includes('X4122') ||
      msg.includes('Program Info Log') ||
      msg.includes('cannot be represented accurately')
    ) {
      return;
    }
    origWarn.apply(console, args);
  };
}

function Board() {
  const shape = useMemo(() => {
    const halfWidth = 5.1;
    const halfDepth = 3.6;
    const radius = 0.25;
    const board = new THREE.Shape();
    board.moveTo(-halfWidth + radius, -halfDepth);
    board.lineTo(halfWidth - radius, -halfDepth);
    board.quadraticCurveTo(halfWidth, -halfDepth, halfWidth, -halfDepth + radius);
    board.lineTo(halfWidth, halfDepth - radius);
    board.quadraticCurveTo(halfWidth, halfDepth, halfWidth - radius, halfDepth);
    board.lineTo(-halfWidth + radius, halfDepth);
    board.quadraticCurveTo(-halfWidth, halfDepth, -halfWidth, halfDepth - radius);
    board.lineTo(-halfWidth, -halfDepth + radius);
    board.quadraticCurveTo(-halfWidth, -halfDepth, -halfWidth + radius, -halfDepth);
    return board;
  }, []);

  return (
    <mesh position={[0, -0.455, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <extrudeGeometry args={[shape, { depth: 0.45, bevelEnabled: false, curveSegments: 8 }]} />
      <meshPhysicalMaterial color="#0b0a08" roughness={0.52} metalness={0.08} clearcoat={0.3} clearcoatRoughness={0.35} />
    </mesh>
  );
}

interface SceneProps {
  starsRef: React.RefObject<HTMLDivElement | null>;
  skills: SkillItem[];
  layoutPoints: TileLayoutPoint[];
  currentIndex: number;
  targetIndex: number;
  moveMode: 'step' | 'jump';
  activeCategory: SkillCategory | 'All';
  isFlatView: boolean;
  isReducedMotion: boolean;
  introStarted: boolean;
  layoutTransitioning: boolean;
  isInView?: boolean;
  hoveredTileId: string | null;
  onTileHover: (id: string | null) => void;
  onTileClick: (index: number) => void;
  onTokenStepComplete: (newIndex: number) => void;
  onReady: () => void;
}

// Signal only after the canvas has had an opportunity to draw its first frame.
function FirstFrame({ onReady }: { onReady: () => void }) {
  const reported = useRef(false);
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate]);
  useFrame(() => {
    if (reported.current) return;
    reported.current = true;
    onReady();
  });
  return null;
}

function AnimateOnChange({ values }: { values: readonly unknown[] }) {
  const invalidate = useThree(state => state.invalidate);
  const until = useRef(0);
  useEffect(() => {
    until.current = performance.now() + 4000;
    invalidate();
  // values contains the scene inputs that can start an animation.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invalidate, ...values]);
  useFrame(() => {
    if (performance.now() < until.current) invalidate();
  });
  return null;
}

/**
 * Rectangular surface grid with exactly 1 row of empty surface tiles on all four sides.
 * Road span: X [-3.76, 3.76], Z [-2.35, 2.35]
 * Board Grid: X [-4.70, 4.70], Z [-3.29, 3.29]
 */
function BoardGrid() {
  const lineGeometry = useMemo(() => {
    const points: number[] = [];
    const minX = -4.70;
    const maxX = 4.70;
    const minZ = -3.29;
    const maxZ = 3.29;
    const step = TILE_SPACING; // 0.94

    // Vertical lines along Z (constant X)
    for (let x = minX; x <= maxX + 0.01; x += step) {
      points.push(x, 0.002, minZ, x, 0.002, maxZ);
    }
    // Horizontal lines along X (constant Z)
    for (let z = minZ; z <= maxZ + 0.01; z += step) {
      points.push(minX, 0.002, z, maxX, 0.002, z);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return geom;
  }, []);

  return (
    <lineSegments geometry={lineGeometry}>
      <lineBasicMaterial color="#2c2822" transparent opacity={0.85} />
    </lineSegments>
  );
}

const VIEW_TRANSITION_MS = 650;
const FLAT_UP = new THREE.Vector3(0, 0, -1);

function CameraRig({
  isFlatView,
  isReducedMotion,
  starsRef,
}: {
  isFlatView: boolean;
  isReducedMotion: boolean;
  starsRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { camera, size, invalidate } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  // OrbitControls owns this pose. The rendered camera can ease toward it while
  // a pointer is already rotating it, even on the first frame back in 3D.
  const orbitCamera = useMemo(() => camera.clone(), [camera]);
  const fromPosition = useRef(new THREE.Vector3());
  const fromUp = useRef(new THREE.Vector3());
  const transitionStart = useRef(-Infinity);
  const previousMode = useRef<boolean | null>(null);

  // Responsive zoom / height calculation based on aspect ratio
  const aspect = size.width / Math.max(1, size.height);
  const zoomMultiplier = aspect < 0.85 ? 1.35 : aspect < 1.1 ? 1.15 : 1.0;
  const isoRadius = 18.5 * zoomMultiplier;

  // Zoomed-in height for 90-degree zenith view so icons are clearly visible
  // Board is 10.2 x 7.2, FOV is 26 deg
  const flatHeight = Math.max(16.5, 23.5 / Math.max(0.42, aspect));

  const flatPosition = useMemo(() => new THREE.Vector3(0, flatHeight, 0), [flatHeight]);

  useLayoutEffect(() => {
    if (previousMode.current === isFlatView) return;
    fromPosition.current.copy(camera.position);
    fromUp.current.copy(camera.up);
    transitionStart.current = previousMode.current === null ? -Infinity : performance.now();
    previousMode.current = isFlatView;

    if (!isFlatView) {
      const controls = controlsRef.current;
      // Discard momentum from the previous 3D session before restoring its starting angle.
      if (controls) {
        controls.enableDamping = false;
        controls.update();
        controls.enableDamping = true;
      }
      orbitCamera.up.set(0, 1, 0);
      orbitCamera.position.setFromSphericalCoords(isoRadius, THREE.MathUtils.degToRad(52), Math.PI / 4);
      orbitCamera.lookAt(0, 0, 0);
      controls?.update();
    }
    invalidate();
  }, [camera, invalidate, isFlatView, isoRadius, orbitCamera]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // One orbit scrolls each repeating star layer exactly one tile, including across ±π.
    const syncStars = () => {
      const stars = starsRef.current;
      if (!stars || isReducedMotion) return;
      const turn = Math.PI * 2;
      stars.style.setProperty('--sky-turn', String(-controls.getAzimuthalAngle() / turn));
      stars.style.setProperty('--sky-tilt', String((Math.PI / 4 - controls.getPolarAngle()) / turn));
    };

    syncStars();
    controls.addEventListener('change', syncStars);
    return () => {
      controls.removeEventListener('change', syncStars);
    };
  }, [isReducedMotion, starsRef]);

  useFrame(() => {
    const position = isFlatView ? flatPosition : orbitCamera.position;
    const up = isFlatView ? FLAT_UP : orbitCamera.up;
    const progress = (performance.now() - transitionStart.current) / VIEW_TRANSITION_MS;
    if (!isReducedMotion && progress < 1) {
      const blend = 1 - (1 - progress) ** 3;
      camera.position.lerpVectors(fromPosition.current, position, blend);
      camera.up.lerpVectors(fromUp.current, up, blend).normalize();
      invalidate();
    } else {
      camera.position.copy(position);
      camera.up.copy(up);
    }
    camera.lookAt(0, 0, 0);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      camera={orbitCamera}
      enabled={!isFlatView}
      enableZoom={false}
      enablePan={false}
      enableRotate={!isFlatView}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={(Math.PI * 72) / 180}
      enableDamping
      dampingFactor={0.06}
    />
  );
}

export default function Scene({
  starsRef,
  skills,
  layoutPoints,
  currentIndex,
  targetIndex,
  moveMode,
  activeCategory,
  isFlatView,
  isReducedMotion,
  introStarted,
  layoutTransitioning,
  isInView = true,
  hoveredTileId,
  onTileHover,
  onTileClick,
  onTokenStepComplete,
  onReady,
}: SceneProps) {
  const tileRefs = useRef<(THREE.Group | null)[]>([]);
  const [dpr, setDpr] = useState(1.25);
  const [lightTheme, setLightTheme] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setLightTheme(root.dataset.theme === 'light');
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  const [firstDrawn, setFirstDrawn] = useState(false);
  const handleReady = useCallback(() => {
    setFirstDrawn(true);
    onReady();
  }, [onReady]);

  return (
    <Canvas
      frameloop={isInView || !firstDrawn ? 'demand' : 'never'}
      dpr={dpr}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: 'high-performance',
      }}
      camera={{
        fov: 26,
        position: [14, 16, 16],
        near: 0.1,
        far: 100,
      }}
      className={`w-full h-full touch-none ${isFlatView ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
      style={{ touchAction: 'none' }}
    >
      <FirstFrame onReady={handleReady} />
      <AnimateOnChange values={[layoutPoints, currentIndex, targetIndex, activeCategory, isFlatView, hoveredTileId, introStarted, isInView]} />
      <PerformanceMonitor onIncline={() => setDpr(1.25)} onDecline={() => setDpr(1)} />
      <AdaptiveDpr />

      {/* Lighting Architecture */}
      <ambientLight intensity={0.45} />

      {/* Dynamic Key directional light casting real-time soft shadows that match tile movement */}
      <directionalLight
        position={[6, 20, 6]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={45}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0001}
      />

      {/* Warm accent rim light */}
      <directionalLight position={[-10, 10, -10]} intensity={0.7} color={lightTheme ? '#f4e7cb' : '#f5643e'} />

      {/* Subtle fill light */}
      <directionalLight position={[0, -10, 10]} intensity={0.2} color="#ffffff" />

      {/* Studio / City HDRI Environment at low intensity */}
      <Environment preset="city" environmentIntensity={0.32} />

      {/* Camera Rig: Locked in Flat View, orbit with drag retention in Isometric */}
      <CameraRig
        isFlatView={isFlatView}
        isReducedMotion={isReducedMotion}
        starsRef={starsRef}
      />

      {/* Dark Glossy Board Slab with shadows (with 1 row margin of surface tiles on all 4 sides) */}
      <group position={[0, 0, 0]}>
        <Board />

        {/* Faint rectangular grid lines with exactly 1 row margin on all 4 sides */}
        <BoardGrid />
      </group>

      {/* Skill Tiles with real-time shadow casting (pure meshes without DOM roots) */}
      <group>
        {skills.map((skill, index) => {
          const pt = layoutPoints[index] ?? { x: 0, z: 0 };
          const isHovered = hoveredTileId === skill.id;
          const isActive = currentIndex === index;
          const isDimmed =
            activeCategory !== 'All' &&
            skill.category !== activeCategory;

          return (
            <Tile
              tileRefs={tileRefs}
              key={skill.id}
              skill={skill}
              index={index}
              targetPos={[pt.x, 0, pt.z]}
              isHovered={isHovered}
              isActive={isActive}
              isDimmed={isDimmed}
              isReducedMotion={isReducedMotion}
              introStarted={introStarted}
              onHover={onTileHover}
              onClick={onTileClick}
            />
          );
        })}
      </group>

      {/* Interactive Hopping Token */}
      <Token
        tileRefs={tileRefs}
        layoutTransitioning={layoutTransitioning}
        lightTheme={lightTheme}
        currentIndex={currentIndex}
        targetIndex={targetIndex}
        moveMode={moveMode}
        layoutPoints={layoutPoints}
        skills={skills}
        isReducedMotion={isReducedMotion}
        onStepComplete={onTokenStepComplete}
      />

      {/* Postprocessing: ACES Bloom & Vignette */}
      <EffectComposer enableNormalPass={false} multisampling={0}>
        <Bloom mipmapBlur intensity={0.52} luminanceThreshold={0.72} luminanceSmoothing={0.3} />
        <Vignette eskil={false} offset={0.16} darkness={0.82} />
      </EffectComposer>
    </Canvas>
  );
}
