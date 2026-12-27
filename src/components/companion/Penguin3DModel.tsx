import * as React from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { type ThemeId } from '@/lib/themes';

export type PenguinActionState =
  | 'idle'
  | 'walk'
  | 'wave'
  | 'celebrate'
  | 'gift'
  | 'breathe'
  | 'sleep';

interface Penguin3DModelProps {
  action: PenguinActionState;
  walkDirection: -1 | 0 | 1; // -1 walking left, 1 walking right, 0 facing front
  pointerNormalized: { x: number; y: number };
  isSpeaking: boolean;
  activeTheme?: ThemeId;
  onPet: () => void;
}

/**
 * Generates a subtle procedural downy-fluff bump texture so the baby penguin looks soft & plush.
 */
function useFluffyDownTexture(): THREE.CanvasTexture | null {
  return React.useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const shade = 102 + Math.floor(Math.random() * 64);
      const length = 1.5 + Math.random() * 4;
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      ctx.lineWidth = 0.45 + Math.random() * 0.65;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 2, y + length);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    tex.anisotropy = 4;
    return tex;
  }, []);
}

const SNOW_FLAKES_ON_CROWN: [number, number, number, number][] = [
  [-0.14, 0.46, 0.16, 0.022],
  [0.06, 0.50, 0.12, 0.026],
  [0.19, 0.43, 0.18, 0.02],
  [-0.24, 0.37, 0.22, 0.018],
  [0.0, 0.48, 0.24, 0.021],
  [0.27, 0.33, 0.20, 0.019],
  [-0.08, 0.51, 0.03, 0.024],
  [0.14, 0.47, 0.02, 0.018],
  [-0.29, 0.28, 0.15, 0.017],
  [0.22, 0.38, 0.27, 0.016],
];

const DAISY_PETAL_ANGLES = Array.from({ length: 11 }, (_, i) => (i / 11) * Math.PI * 2);

export const Penguin3DModel: React.FC<Penguin3DModelProps> = ({
  action,
  walkDirection,
  pointerNormalized,
  isSpeaking,
  activeTheme = 'avocado',
  onPet,
}) => {
  const rootRef = React.useRef<THREE.Group>(null);
  const bodyGroupRef = React.useRef<THREE.Group>(null);
  const headGroupRef = React.useRef<THREE.Group>(null);
  const leftFlipperRef = React.useRef<THREE.Group>(null);
  const rightFlipperRef = React.useRef<THREE.Group>(null);
  const leftFootRef = React.useRef<THREE.Group>(null);
  const rightFootRef = React.useRef<THREE.Group>(null);
  const daisyGroupRef = React.useRef<THREE.Group>(null);
  const lowerBeakRef = React.useRef<THREE.Mesh>(null);
  const leftEyeGroupRef = React.useRef<THREE.Group>(null);
  const rightEyeGroupRef = React.useRef<THREE.Group>(null);
  const breatheHaloRef = React.useRef<THREE.Mesh>(null);

  const downTexture = useFluffyDownTexture();
  const blinkTimer = React.useRef(0);
  const isBlinking = React.useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!rootRef.current || !bodyGroupRef.current || !headGroupRef.current) return;

    // Periodic natural eye blink
    blinkTimer.current += delta;
    if (!isBlinking.current && blinkTimer.current > 3.4 + Math.sin(t) * 0.8) {
      isBlinking.current = true;
      blinkTimer.current = 0;
    } else if (isBlinking.current && blinkTimer.current > 0.13) {
      isBlinking.current = false;
      blinkTimer.current = 0;
    }

    const happySquint = action === 'celebrate' || action === 'gift';
    const sleeping = action === 'sleep';
    const eyeScaleY = sleeping ? 0.12 : isBlinking.current ? 0.12 : happySquint ? 0.52 : 1;

    if (leftEyeGroupRef.current && rightEyeGroupRef.current) {
      leftEyeGroupRef.current.scale.y = THREE.MathUtils.lerp(
        leftEyeGroupRef.current.scale.y,
        eyeScaleY,
        0.35
      );
      rightEyeGroupRef.current.scale.y = THREE.MathUtils.lerp(
        rightEyeGroupRef.current.scale.y,
        eyeScaleY,
        0.35
      );
    }

    // Target body Y rotation (turn slightly toward walking direction, or toward user)
    const targetYaw =
      action === 'walk' && walkDirection !== 0
        ? walkDirection * 0.48
        : pointerNormalized.x * 0.18;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      targetYaw,
      0.1
    );

    // Base breathing & action kinematics
    let targetRootY = -0.58;
    let targetBodyRoll = 0;
    let targetBodyPitch = 0;
    let targetHeadRoll = -0.14 + Math.sin(t * 1.3) * 0.04; // Signature cute tilted head from photo!
    let targetHeadPitch = -pointerNormalized.y * 0.16;
    let targetHeadYaw = pointerNormalized.x * 0.25;

    // Flippers default: holding the white daisy together in front of chest!
    let leftFlipperRot: [number, number, number] = [0.48, 0.42, -0.52];
    let rightFlipperRot: [number, number, number] = [0.48, -0.42, 0.52];
    let daisyPos: [number, number, number] = [0, 0.12, 0.72];
    let daisyRotZ = -0.1 + Math.sin(t * 1.8) * 0.05;

    let leftFootY = 0;
    let rightFootY = 0;
    let leftFootZ = 0.14;
    let rightFootZ = 0.14;

    if (action === 'walk') {
      const waddleSpeed = 9.5;
      targetBodyRoll = Math.sin(t * waddleSpeed) * 0.15;
      targetRootY = -0.58 + Math.abs(Math.sin(t * waddleSpeed)) * 0.11;
      targetHeadRoll = -targetBodyRoll * 0.7;
      leftFootY = Math.max(0, Math.sin(t * waddleSpeed)) * 0.14;
      rightFootY = Math.max(0, -Math.sin(t * waddleSpeed)) * 0.14;
      leftFootZ = 0.14 + Math.sin(t * waddleSpeed) * 0.12;
      rightFootZ = 0.14 - Math.sin(t * waddleSpeed) * 0.12;
      leftFlipperRot = [0.35, 0.25, -0.78 - Math.sin(t * waddleSpeed) * 0.12];
      rightFlipperRot = [0.35, -0.25, 0.78 - Math.sin(t * waddleSpeed) * 0.12];
      daisyPos = [-0.05, 0.1, 0.7];
    } else if (action === 'wave') {
      targetRootY = -0.58 + Math.abs(Math.sin(t * 6)) * 0.07;
      targetHeadRoll = -0.22;
      // Right flipper waves high & cheerfully!
      rightFlipperRot = [-0.35, -0.2, -2.15 + Math.sin(t * 13) * 0.38];
      // Left flipper holds the daisy snugly
      leftFlipperRot = [0.52, 0.45, -0.45];
      daisyPos = [-0.14, 0.12, 0.71];
      daisyRotZ = 0.12;
    } else if (action === 'celebrate') {
      const hop = Math.abs(Math.sin(t * 8.5));
      targetRootY = -0.58 + hop * 0.28;
      targetBodyRoll = Math.sin(t * 8.5) * 0.1;
      targetHeadRoll = Math.sin(t * 8.5) * 0.16;
      leftFlipperRot = [-0.2, 0.2, -1.85 - Math.sin(t * 15) * 0.3];
      rightFlipperRot = [-0.2, -0.2, 1.85 + Math.sin(t * 15) * 0.3];
      daisyPos = [0, 0.24 + hop * 0.06, 0.76];
    } else if (action === 'gift') {
      targetBodyPitch = 0.14;
      targetHeadRoll = -0.18;
      leftFlipperRot = [0.78, 0.32, -0.35];
      rightFlipperRot = [0.78, -0.32, 0.35];
      daisyPos = [0, 0.18, 0.92];
      daisyRotZ = Math.sin(t * 4) * 0.08;
    } else if (action === 'breathe') {
      // Calm 8-second breathing rhythm
      const breath = (Math.sin(t * ((Math.PI * 2) / 8)) + 1) / 2; // 0..1
      const scale = 1 + breath * 0.085;
      bodyGroupRef.current.scale.set(scale, scale, scale);
      targetHeadPitch = -0.06 + breath * 0.1;
      if (breatheHaloRef.current) {
        breatheHaloRef.current.visible = true;
        const haloScale = 0.9 + breath * 0.55;
        breatheHaloRef.current.scale.set(haloScale, haloScale, 1);
      }
    } else if (action === 'sleep') {
      targetHeadPitch = 0.22;
      targetHeadRoll = -0.24;
      targetHeadYaw = 0;
      targetRootY = -0.62;
    }

    if (action !== 'breathe') {
      const idleBreath = 1 + Math.sin(t * 2.2) * 0.016;
      bodyGroupRef.current.scale.lerp(new THREE.Vector3(1, idleBreath, 1), 0.15);
      if (breatheHaloRef.current) {
        breatheHaloRef.current.visible = false;
      }
    }

    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      targetRootY,
      0.18
    );
    bodyGroupRef.current.rotation.z = THREE.MathUtils.lerp(
      bodyGroupRef.current.rotation.z,
      targetBodyRoll,
      0.16
    );
    bodyGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      bodyGroupRef.current.rotation.x,
      targetBodyPitch,
      0.14
    );

    headGroupRef.current.rotation.z = THREE.MathUtils.lerp(
      headGroupRef.current.rotation.z,
      targetHeadRoll,
      0.14
    );
    headGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      headGroupRef.current.rotation.x,
      targetHeadPitch,
      0.14
    );
    headGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      headGroupRef.current.rotation.y,
      targetHeadYaw,
      0.14
    );

    if (leftFlipperRef.current && rightFlipperRef.current) {
      leftFlipperRef.current.rotation.x = THREE.MathUtils.lerp(
        leftFlipperRef.current.rotation.x,
        leftFlipperRot[0],
        0.18
      );
      leftFlipperRef.current.rotation.y = THREE.MathUtils.lerp(
        leftFlipperRef.current.rotation.y,
        leftFlipperRot[1],
        0.18
      );
      leftFlipperRef.current.rotation.z = THREE.MathUtils.lerp(
        leftFlipperRef.current.rotation.z,
        leftFlipperRot[2],
        0.18
      );

      rightFlipperRef.current.rotation.x = THREE.MathUtils.lerp(
        rightFlipperRef.current.rotation.x,
        rightFlipperRot[0],
        0.18
      );
      rightFlipperRef.current.rotation.y = THREE.MathUtils.lerp(
        rightFlipperRef.current.rotation.y,
        rightFlipperRot[1],
        0.18
      );
      rightFlipperRef.current.rotation.z = THREE.MathUtils.lerp(
        rightFlipperRef.current.rotation.z,
        rightFlipperRot[2],
        0.18
      );
    }

    if (daisyGroupRef.current) {
      daisyGroupRef.current.position.lerp(
        new THREE.Vector3(daisyPos[0], daisyPos[1], daisyPos[2]),
        0.2
      );
      daisyGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        daisyGroupRef.current.rotation.z,
        daisyRotZ,
        0.18
      );
    }

    if (leftFootRef.current && rightFootRef.current) {
      leftFootRef.current.position.y = THREE.MathUtils.lerp(
        leftFootRef.current.position.y,
        -0.66 + leftFootY,
        0.25
      );
      rightFootRef.current.position.y = THREE.MathUtils.lerp(
        rightFootRef.current.position.y,
        -0.66 + rightFootY,
        0.25
      );
      leftFootRef.current.position.z = THREE.MathUtils.lerp(
        leftFootRef.current.position.z,
        leftFootZ,
        0.25
      );
      rightFootRef.current.position.z = THREE.MathUtils.lerp(
        rightFootRef.current.position.z,
        rightFootZ,
        0.25
      );
    }

    // Beak chirp animation when speaking or waving
    if (lowerBeakRef.current) {
      const chirpOpen =
        isSpeaking || action === 'wave' || action === 'celebrate'
          ? Math.abs(Math.sin(t * 16)) * 0.22
          : 0;
      lowerBeakRef.current.rotation.x = THREE.MathUtils.lerp(
        lowerBeakRef.current.rotation.x,
        0.12 + chirpOpen,
        0.3
      );
    }
  });

  return (
    <group
      ref={rootRef}
      position={[0, -0.58, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onPet();
      }}
    >
      {/* Breathing Mindfulness Aura Halo (visible in 'breathe' mode) */}
      <mesh ref={breatheHaloRef} position={[0, 0.35, -0.45]} visible={false}>
        <ringGeometry args={[0.92, 1.18, 48]} />
        <meshBasicMaterial color="#74A882" transparent opacity={0.35} />
      </mesh>

      {/* Soft Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.71, 0]}>
        <circleGeometry args={[0.74, 32]} />
        <meshBasicMaterial color="#2A241E" transparent opacity={0.18} />
      </mesh>

      {/* MAIN CHUBBY BABY PENGUIN BODY */}
      <group ref={bodyGroupRef}>
        {/* Upper & Mid Pear Torso — Fluffy Silvery Grey Down */}
        <mesh position={[0, 0.04, 0]} scale={[0.78, 0.88, 0.72]}>
          <sphereGeometry args={[1, 36, 36]} />
          <meshStandardMaterial
            color="#8D8C91"
            roughness={0.92}
            metalness={0.02}
            bumpMap={downTexture ?? undefined}
            bumpScale={0.034}
          />
        </mesh>

        {/* Plump Lower Baby Belly — Extra Chubby Pear Bottom */}
        <mesh position={[0, -0.18, 0.05]} scale={[0.84, 0.68, 0.76]}>
          <sphereGeometry args={[1, 36, 32]} />
          <meshStandardMaterial
            color="#9B9A9F"
            roughness={0.94}
            metalness={0.01}
            bumpMap={downTexture ?? undefined}
            bumpScale={0.036}
          />
        </mesh>

        {/* Soft Lighter Cream-Silver Front Tummy Warmth */}
        <mesh position={[0, -0.06, 0.22]} scale={[0.65, 0.74, 0.56]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial
            color="#DDD9D2"
            roughness={0.95}
            metalness={0.01}
            bumpMap={downTexture ?? undefined}
            bumpScale={0.022}
          />
        </mesh>

        {/* HEAD GROUP (Tilted Cutely Like the Photo!) */}
        <group ref={headGroupRef} position={[0, 0.88, 0.05]}>
          {/* Dark Charcoal Downy Crown & Hood */}
          <mesh scale={[0.62, 0.57, 0.58]}>
            <sphereGeometry args={[1, 36, 36]} />
            <meshStandardMaterial
              color="#252529"
              roughness={0.88}
              bumpMap={downTexture ?? undefined}
              bumpScale={0.024}
            />
          </mesh>

          {/* Left & Right Snowy White Heart-Shaped Cheek Patches */}
          <mesh
            position={[-0.2, -0.04, 0.34]}
            rotation={[0.04, -0.22, 0.18]}
            scale={[0.3, 0.31, 0.24]}
          >
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial
              color="#FAF9F6"
              roughness={0.92}
              bumpMap={downTexture ?? undefined}
              bumpScale={0.014}
            />
          </mesh>

          <mesh
            position={[0.2, -0.04, 0.34]}
            rotation={[0.04, 0.22, -0.18]}
            scale={[0.3, 0.31, 0.24]}
          >
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial
              color="#FAF9F6"
              roughness={0.92}
              bumpMap={downTexture ?? undefined}
              bumpScale={0.014}
            />
          </mesh>

          {/* Lower White Chin Connector */}
          <mesh position={[0, -0.2, 0.34]} scale={[0.34, 0.18, 0.22]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color="#F7F6F2" roughness={0.94} />
          </mesh>

          {/* Emperor Chick Dark Forehead Bridge Mask Between the Eyes */}
          <mesh
            position={[0, 0.08, 0.45]}
            rotation={[0.2, 0, 0]}
            scale={[0.145, 0.24, 0.16]}
          >
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color="#252529" roughness={0.88} />
          </mesh>

          {/* Soft Rosy Pink Blushed Cheeks */}
          <mesh
            position={[-0.31, -0.1, 0.48]}
            rotation={[0, -0.35, 0]}
            scale={[0.095, 0.068, 0.04]}
          >
            <sphereGeometry args={[1, 18, 18]} />
            <meshBasicMaterial color="#E89CA8" transparent opacity={0.48} />
          </mesh>
          <mesh
            position={[0.31, -0.1, 0.48]}
            rotation={[0, 0.35, 0]}
            scale={[0.095, 0.068, 0.04]}
          >
            <sphereGeometry args={[1, 18, 18]} />
            <meshBasicMaterial color="#E89CA8" transparent opacity={0.48} />
          </mesh>

          {/* LEFT GLOSSY EYE + DUAL CATCHLIGHT SPARKLES */}
          <group ref={leftEyeGroupRef} position={[-0.21, 0.02, 0.51]}>
            <mesh scale={[0.082, 0.088, 0.065]}>
              <sphereGeometry args={[1, 24, 24]} />
              <meshPhysicalMaterial
                color="#0F1013"
                roughness={0.045}
                metalness={0.05}
                clearcoat={0.9}
                clearcoatRoughness={0.08}
              />
            </mesh>
            {/* Primary Eye Highlight */}
            <mesh position={[-0.024, 0.028, 0.055]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            {/* Secondary Tiny Sparkle */}
            <mesh position={[0.022, -0.022, 0.055]}>
              <sphereGeometry args={[0.011, 10, 10]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* RIGHT GLOSSY EYE + DUAL CATCHLIGHT SPARKLES */}
          <group ref={rightEyeGroupRef} position={[0.21, 0.02, 0.51]}>
            <mesh scale={[0.082, 0.088, 0.065]}>
              <sphereGeometry args={[1, 24, 24]} />
              <meshPhysicalMaterial
                color="#0F1013"
                roughness={0.045}
                metalness={0.05}
                clearcoat={0.9}
                clearcoatRoughness={0.08}
              />
            </mesh>
            <mesh position={[-0.024, 0.028, 0.055]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0.022, -0.022, 0.055]}>
              <sphereGeometry args={[0.011, 10, 10]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* CUTE DARK CHARCOAL BEAK (Upper + Animated Chirping Lower Bill) */}
          <group position={[0, -0.07, 0.55]}>
            {/* Upper Beak */}
            <mesh rotation={[Math.PI / 2.1, 0, 0]} scale={[1.15, 0.95, 0.72]}>
              <coneGeometry args={[0.115, 0.22, 24]} />
              <meshStandardMaterial color="#34363B" roughness={0.38} metalness={0.08} />
            </mesh>
            {/* Subtle Warm Slate Highlight on Beak Bridge */}
            <mesh position={[0, 0.018, 0.06]} scale={[0.045, 0.022, 0.07]}>
              <sphereGeometry args={[1, 14, 14]} />
              <meshStandardMaterial color="#595B61" roughness={0.3} />
            </mesh>
            {/* Lower Smiling Bill */}
            <mesh
              ref={lowerBeakRef}
              position={[0, -0.026, -0.01]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.96, 0.82, 0.55]}
            >
              <coneGeometry args={[0.1, 0.18, 20]} />
              <meshStandardMaterial color="#2B2C30" roughness={0.45} />
            </mesh>
          </group>

          {/* Head Accessory by Active Theme: Avocado Sunhat · Capybara Stacked Yuzu Oranges · Classic Snowflakes */}
          {activeTheme === 'avocado' ? (
            <group position={[0, 0.52, -0.01]} rotation={[-0.08, 0, 0.03]}>
              <mesh position={[0, -0.02, 0]} scale={[1.14, 0.12, 1.08]}>
                <cylinderGeometry args={[0.68, 0.84, 0.18, 32]} />
                <meshStandardMaterial color="#F6E6C9" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.11, 0]} scale={[0.57, 0.27, 0.55]}>
                <sphereGeometry args={[1, 28, 22]} />
                <meshStandardMaterial color="#F8EAD0" roughness={0.76} />
              </mesh>
              <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.54, 0.034, 12, 32]} />
                <meshStandardMaterial color="#EA847D" roughness={0.55} />
              </mesh>
              <mesh position={[-0.02, 0.39, 0]} rotation={[0, 0, 0.22]}>
                <cylinderGeometry args={[0.024, 0.034, 0.22, 12]} />
                <meshStandardMaterial color="#8A5738" roughness={0.7} />
              </mesh>
              <mesh
                position={[0.17, 0.41, 0.02]}
                rotation={[0.15, 0.1, -0.68]}
                scale={[0.11, 0.22, 0.036]}
              >
                <sphereGeometry args={[1, 16, 16]} />
                <meshStandardMaterial color="#68A24E" roughness={0.55} />
              </mesh>
            </group>
          ) : activeTheme === 'capybara' ? (
            /* Double Stacked Plump Yuzu Tangerines + Leaf Balanced on Pip's Head! */
            <group position={[0, 0.62, 0.03]} rotation={[0.04, 0, 0.06]}>
              {/* Bottom Plump Yuzu Tangerine */}
              <mesh scale={[0.19, 0.145, 0.18]}>
                <sphereGeometry args={[1, 22, 20]} />
                <meshStandardMaterial color="#F2852E" roughness={0.42} />
              </mesh>
              {/* Top Baby Yuzu Tangerine */}
              <mesh position={[0.01, 0.19, 0]} scale={[0.13, 0.105, 0.125]}>
                <sphereGeometry args={[1, 20, 18]} />
                <meshStandardMaterial color="#F7943C" roughness={0.42} />
              </mesh>
              {/* Cute Green Yuzu Leaf */}
              <mesh
                position={[0.09, 0.30, 0.01]}
                rotation={[0.1, 0.1, -0.65]}
                scale={[0.055, 0.11, 0.022]}
              >
                <sphereGeometry args={[1, 14, 14]} />
                <meshStandardMaterial color="#639E48" roughness={0.55} />
              </mesh>
            </group>
          ) : (
            SNOW_FLAKES_ON_CROWN.map(([sx, sy, sz, sr], idx) => (
              <mesh key={idx} position={[sx, sy, sz]}>
                <dodecahedronGeometry args={[sr, 0]} />
                <meshStandardMaterial
                  color="#FFFFFF"
                  roughness={0.4}
                  emissive="#FFFFFF"
                  emissiveIntensity={0.18}
                />
              </mesh>
            ))
          )}
        </group>

        {/* CHUBBY FLIPPERS (Left & Right) */}
        <group ref={leftFlipperRef} position={[-0.64, 0.28, 0.18]}>
          <mesh position={[0, -0.22, 0.16]} scale={[0.19, 0.42, 0.14]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial
              color="#9A999E"
              roughness={0.92}
              bumpMap={downTexture ?? undefined}
              bumpScale={0.022}
            />
          </mesh>
        </group>

        <group ref={rightFlipperRef} position={[0.64, 0.28, 0.18]}>
          <mesh position={[0, -0.22, 0.16]} scale={[0.19, 0.42, 0.14]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial
              color="#9A999E"
              roughness={0.92}
              bumpMap={downTexture ?? undefined}
              bumpScale={0.022}
            />
          </mesh>
        </group>

        {/* THE 3D WHITE DAISY HELD IN PIP'S FLIPPERS */}
        <group ref={daisyGroupRef} position={[0, 0.12, 0.72]}>
          {/* Green Botanical Stem */}
          <mesh position={[0.02, -0.11, -0.04]} rotation={[0, 0, -0.16]}>
            <cylinderGeometry args={[0.016, 0.018, 0.46, 12]} />
            <meshStandardMaterial color="#588157" roughness={0.65} />
          </mesh>

          {/* Small Green Stem Leaf */}
          <mesh
            position={[-0.04, -0.02, -0.02]}
            rotation={[0.2, 0.1, 0.6]}
            scale={[0.045, 0.09, 0.02]}
          >
            <sphereGeometry args={[1, 12, 12]} />
            <meshStandardMaterial color="#5F8D5E" roughness={0.65} />
          </mesh>

          {/* Flower Head Facing Slightly Up & Forward */}
          <group position={[0, 0.14, 0.02]} rotation={[0.32, 0, 0]}>
            {/* Sunny Golden Pollen Center */}
            <mesh scale={[0.078, 0.078, 0.048]}>
              <sphereGeometry args={[1, 20, 20]} />
              <meshStandardMaterial color="#F2B129" roughness={0.55} />
            </mesh>

            {/* 11 Soft White Daisy Petals */}
            {DAISY_PETAL_ANGLES.map((angle, i) => (
              <group key={i} rotation={[0, 0, angle]}>
                <mesh
                  position={[0, 0.145, -0.008]}
                  rotation={[0.08, 0, 0]}
                  scale={[0.042, 0.105, 0.018]}
                >
                  <sphereGeometry args={[1, 14, 14]} />
                  <meshStandardMaterial color="#FFFDF9" roughness={0.45} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* Tiny 3D Theme Buddy Sitting Beside Pip's Feet (Avocado or Loafing Capybara!) */}
      {activeTheme === 'avocado' ? (
        <group position={[0.66, -0.52, 0.26]} rotation={[-0.18, -0.35, 0.1]}>
          <mesh scale={[0.19, 0.24, 0.14]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color="#4B803C" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.04]} scale={[0.155, 0.205, 0.11]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color="#ECF6CA" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.04, 0.11]} scale={[0.085, 0.095, 0.075]}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshStandardMaterial color="#965734" roughness={0.35} />
          </mesh>
        </group>
      ) : activeTheme === 'capybara' ? (
        /* Adorable Tiny 3D Loafing Capybara Buddy Beside Pip! */
        <group position={[0.7, -0.55, 0.25]} rotation={[0, -0.45, 0]}>
          {/* Plump Loaf Body */}
          <mesh position={[-0.08, 0, -0.04]} scale={[0.22, 0.16, 0.17]}>
            <sphereGeometry args={[1, 20, 18]} />
            <meshStandardMaterial color="#C28E63" roughness={0.85} />
          </mesh>
          {/* Capybara Head */}
          <mesh position={[0.09, 0.08, 0.06]} scale={[0.15, 0.135, 0.14]}>
            <sphereGeometry args={[1, 20, 18]} />
            <meshStandardMaterial color="#C8966C" roughness={0.84} />
          </mesh>
          {/* Dark Cocoa Snout */}
          <mesh position={[0.16, 0.07, 0.14]} scale={[0.085, 0.085, 0.08]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color="#6E4A32" roughness={0.82} />
          </mesh>
          {/* Little Round Ears */}
          <mesh position={[0.04, 0.2, 0.01]} scale={[0.036, 0.038, 0.03]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshStandardMaterial color="#7D553A" roughness={0.85} />
          </mesh>
          <mesh position={[0.12, 0.2, 0.01]} scale={[0.036, 0.038, 0.03]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshStandardMaterial color="#7D553A" roughness={0.85} />
          </mesh>
          {/* Mini Yuzu Orange on Capybara Buddy's Head */}
          <mesh position={[0.08, 0.23, 0.05]} scale={[0.055, 0.044, 0.055]}>
            <sphereGeometry args={[1, 14, 14]} />
            <meshStandardMaterial color="#F2852E" roughness={0.42} />
          </mesh>
        </group>
      ) : null}

      {/* CUTE DARK WEBBED BABY FEET */}
      <group ref={leftFootRef} position={[-0.27, -0.66, 0.14]}>
        {[-0.06, 0, 0.06].map((toeX, idx) => (
          <mesh
            key={idx}
            position={[toeX, 0, 0.09]}
            rotation={[0, (idx - 1) * 0.22, 0]}
            scale={[0.048, 0.038, 0.13]}
          >
            <sphereGeometry args={[1, 14, 14]} />
            <meshStandardMaterial color="#2C2B2E" roughness={0.55} />
          </mesh>
        ))}
      </group>

      <group ref={rightFootRef} position={[0.27, -0.66, 0.14]}>
        {[-0.06, 0, 0.06].map((toeX, idx) => (
          <mesh
            key={idx}
            position={[toeX, 0, 0.09]}
            rotation={[0, (idx - 1) * 0.22, 0]}
            scale={[0.048, 0.038, 0.13]}
          >
            <sphereGeometry args={[1, 14, 14]} />
            <meshStandardMaterial color="#2C2B2E" roughness={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
