import { useThree } from '@react-three/fiber';
import React, { useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CAR_INTRO, CAR_STEP, T } from './timeline';

/**
 * Stylised procedural 3D cars (no external models): each car is an extruded side profile with
 * real wheel arches, a glass greenhouse, wheels with rims, head- and tail-lights.
 * Proportions follow each model's real length / height / wheelbase so they read as Matiz, Spark, Cobalt…
 */
export type CarSpec = {
  name: string; L: number; W: number; H: number; belt: number; hood: number; trunk: number;
  kind: 'sedan' | 'hatch' | 'suv' | 'van'; wr: number; wb: number; clear: number; color: string;
};

export const CARS: CarSpec[] = [
  { name: 'Matiz', L: 3.5, W: 1.5, H: 1.5, belt: 0.86, hood: 0.62, trunk: 0, kind: 'hatch', wr: 0.27, wb: 2.34, clear: 0.2, color: '#e9edf2' },
  { name: 'Spark', L: 3.64, W: 1.6, H: 1.52, belt: 0.9, hood: 0.78, trunk: 0, kind: 'hatch', wr: 0.3, wb: 2.37, clear: 0.21, color: '#1d63d8' },
  { name: 'Nexia 3', L: 4.4, W: 1.7, H: 1.5, belt: 0.9, hood: 1.0, trunk: 0.86, kind: 'sedan', wr: 0.31, wb: 2.52, clear: 0.21, color: '#b9c0ca' },
  { name: 'Cobalt MCM', L: 4.48, W: 1.73, H: 1.51, belt: 0.93, hood: 1.02, trunk: 0.95, kind: 'sedan', wr: 0.31, wb: 2.62, clear: 0.22, color: '#f4f6f8' },
  { name: 'Gentra', L: 4.52, W: 1.73, H: 1.45, belt: 0.9, hood: 1.06, trunk: 0.9, kind: 'sedan', wr: 0.31, wb: 2.6, clear: 0.2, color: '#14171c' },
  { name: 'Onix', L: 4.47, W: 1.73, H: 1.47, belt: 0.93, hood: 1.0, trunk: 0.88, kind: 'sedan', wr: 0.32, wb: 2.6, clear: 0.2, color: '#9b1b22' },
  { name: 'Tracker', L: 4.27, W: 1.79, H: 1.63, belt: 1.04, hood: 0.96, trunk: 0, kind: 'suv', wr: 0.36, wb: 2.57, clear: 0.3, color: '#3b4a5c' },
  { name: 'Malibu', L: 4.93, W: 1.85, H: 1.46, belt: 0.9, hood: 1.22, trunk: 1.0, kind: 'sedan', wr: 0.34, wb: 2.83, clear: 0.2, color: '#0d0f12' },
  { name: 'Damas', L: 3.23, W: 1.4, H: 1.9, belt: 0.92, hood: 0.32, trunk: 0, kind: 'van', wr: 0.25, wb: 1.84, clear: 0.2, color: '#f2f3f5' },
];

function profiles(c: CarSpec) {
  const xr = -c.L / 2;
  const xf = c.L / 2;
  const fo = (c.L - c.wb) / 2 + (c.kind === 'van' ? -0.12 : 0.02);
  const xFw = xf - fo;
  const xRw = xFw - c.wb;
  const y0 = c.clear;
  const ra = c.wr + 0.06;
  const a0 = Math.asin(Math.max(-0.99, Math.min(0.99, (y0 - c.wr) / ra)));

  const nose = c.kind === 'van' ? c.belt - 0.22 : c.belt - 0.14;
  const xWs = xf - c.hood; // windshield base

  const body = new THREE.Shape();
  body.moveTo(xr + 0.1, y0);
  body.lineTo(xRw - ra * Math.cos(a0), y0);
  body.absarc(xRw, c.wr, ra, Math.PI - a0, a0, true);
  body.lineTo(xFw - ra * Math.cos(a0), y0);
  body.absarc(xFw, c.wr, ra, Math.PI - a0, a0, true);
  body.lineTo(xf - 0.12, y0);
  body.quadraticCurveTo(xf + 0.02, y0 + 0.02, xf + 0.02, y0 + 0.2);
  body.lineTo(xf, nose - 0.05);
  body.quadraticCurveTo(xf - 0.02, nose + 0.02, xf - 0.2, nose + 0.04);
  body.lineTo(xWs, c.belt);
  if (c.kind === 'sedan') {
    body.lineTo(xr + c.trunk, c.belt);
    body.quadraticCurveTo(xr + 0.25, c.belt + 0.03, xr + 0.04, c.belt - 0.06);
  } else {
    body.lineTo(xr + 0.06, c.belt);
  }
  body.lineTo(xr, c.belt - 0.18);
  body.lineTo(xr - 0.02, y0 + 0.18);
  body.quadraticCurveTo(xr - 0.01, y0, xr + 0.1, y0);

  // greenhouse (cabin) above the belt line
  const rise = c.H - c.belt;
  const wsSlope = c.kind === 'van' ? 0.35 : c.kind === 'suv' ? 1.0 : 1.35;
  const xRoofF = xWs - rise * wsSlope;
  let xRearBase: number;
  let xRoofR: number;
  if (c.kind === 'sedan') {
    xRearBase = xr + c.trunk;
    xRoofR = xRearBase + rise * 1.25;
  } else {
    xRearBase = xr + 0.06;
    xRoofR = xr + (c.kind === 'van' ? 0.04 : 0.22);
  }
  const cabinPts: [number, number][] = [
    [xWs, c.belt], [xRoofF, c.H - 0.02], [(xRoofF + xRoofR) / 2, c.H], [xRoofR, c.H - 0.03], [xRearBase, c.belt],
  ];
  const cabin = new THREE.Shape();
  cabin.moveTo(cabinPts[0][0], cabinPts[0][1] - 0.02);
  cabin.lineTo(cabinPts[1][0], cabinPts[1][1]);
  cabin.quadraticCurveTo(cabinPts[2][0], cabinPts[2][1] + 0.03, cabinPts[3][0], cabinPts[3][1]);
  cabin.lineTo(cabinPts[4][0], cabinPts[4][1] - 0.02);
  cabin.closePath();

  // glass: same outline, roof lowered so a painted roof strip remains
  const glass = new THREE.Shape();
  glass.moveTo(xWs - 0.03, c.belt + 0.03);
  glass.lineTo(xRoofF - 0.02, c.H - 0.09);
  glass.lineTo(xRoofR + 0.02, c.H - 0.1);
  glass.lineTo(xRearBase + 0.03, c.belt + 0.03);
  glass.closePath();

  return { body, cabin, glass, xFw, xRw, xf, xr, nose, xWs, xRoofF, xRoofR, xRearBase };
}

const Car: React.FC<{ spec: CarSpec; env: THREE.Texture }> = ({ spec, env }) => {
  const g = useMemo(() => {
    const p = profiles(spec);
    const bevel = { bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 4, curveSegments: 24 };
    const bodyGeo = new THREE.ExtrudeGeometry(p.body, { depth: spec.W - 0.14, ...bevel });
    bodyGeo.translate(0, 0, -(spec.W - 0.14) / 2);
    const cabW = spec.W * 0.8;
    const cabGeo = new THREE.ExtrudeGeometry(p.cabin, { depth: cabW - 0.1, ...bevel, bevelThickness: 0.06, bevelSize: 0.04 });
    cabGeo.translate(0, 0, -(cabW - 0.1) / 2);
    const glassGeo = new THREE.ExtrudeGeometry(p.glass, { depth: cabW - 0.04, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.012, bevelSegments: 2 });
    glassGeo.translate(0, 0, -(cabW - 0.04) / 2);
    return { p, bodyGeo, cabGeo, glassGeo };
  }, [spec]);

  const paint = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: spec.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 1.3,
  }), [spec.color, env]);
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#0a0f18', metalness: 0.9, roughness: 0.05, envMap: env, envMapIntensity: 1.6,
  }), [env]);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.85 }), []);
  const rim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 1, roughness: 0.25, envMap: env }), [env]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#08090b', roughness: 0.5, metalness: 0.3 }), []);
  const head = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#dff0ff', emissiveIntensity: 2.5 }), []);
  const tail = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ff1a2a', emissive: '#ff1a2a', emissiveIntensity: 2.2 }), []);

  const { p } = g;
  const zW = spec.W / 2 - 0.13;
  const tireW = 0.24;
  const lampZ = spec.W / 2 - 0.2;
  const bPillarX = (p.xWs + p.xRearBase) / 2 - 0.05;

  return (
    <group>
      <mesh geometry={g.bodyGeo} material={paint} />
      <mesh geometry={g.cabGeo} material={paint} />
      <mesh geometry={g.glassGeo} material={glassMat} />
      {spec.kind !== 'van' ? (
        <mesh position={[bPillarX, (spec.belt + spec.H) / 2 - 0.03, 0]} material={paint}>
          <boxGeometry args={[0.1, spec.H - spec.belt - 0.1, spec.W * 0.8 + 0.06]} />
        </mesh>
      ) : null}
      {/* wheels */}
      {[p.xFw, p.xRw].flatMap((x) => [zW, -zW].map((z) => (
        <group key={`${x}${z}`} position={[x, spec.wr, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={tire}><cylinderGeometry args={[spec.wr, spec.wr, tireW, 32]} /></mesh>
          <mesh material={rim} position={[0, z > 0 ? tireW / 2 + 0.005 : -tireW / 2 - 0.005, 0]}>
            <cylinderGeometry args={[spec.wr * 0.66, spec.wr * 0.66, 0.02, 24]} />
          </mesh>
          <mesh material={dark} position={[0, z > 0 ? tireW / 2 + 0.012 : -tireW / 2 - 0.012, 0]}>
            <cylinderGeometry args={[spec.wr * 0.2, spec.wr * 0.2, 0.02, 16]} />
          </mesh>
        </group>
      )))}
      {/* grille + lamps */}
      <mesh position={[p.xf + 0.06, p.nose - 0.16, 0]} material={dark}>
        <boxGeometry args={[0.06, 0.14, spec.W * 0.42]} />
      </mesh>
      {[lampZ, -lampZ].map((z) => (
        <mesh key={`h${z}`} position={[p.xf - 0.04, p.nose - 0.06, z]} material={head}>
          <boxGeometry args={[0.18, 0.08, 0.34]} />
        </mesh>
      ))}
      {[lampZ, -lampZ].map((z) => (
        <mesh key={`t${z}`} position={[p.xr - 0.03, spec.belt - 0.14, z]} material={tail}>
          <boxGeometry args={[0.08, 0.1, 0.3]} />
        </mesh>
      ))}
    </group>
  );
};

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const grd = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,0.85)');
  grd.addColorStop(0.6, 'rgba(0,0,0,0.35)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/** Which model is in front at a given local frame of the cars scene (for the caption). */
export function carProgress(local: number) {
  const t = Math.max(0, local - CAR_INTRO);
  const k = Math.floor(t / CAR_STEP);
  const f = (t - k * CAR_STEP) / CAR_STEP;
  const ease = Easing.bezier(0.65, 0, 0.35, 1)(interpolate(f, [0.45, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const pos = Math.min(k + ease, CARS.length - 1);
  return { pos, index: Math.min(Math.round(pos), CARS.length - 1) };
}

export const CarCarousel: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - T.cars.from;
  const { gl, camera } = useThree();
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return tex;
  }, [gl]);
  const shadow = useMemo(shadowTexture, []);

  const N = CARS.length;
  const R = 6.2;
  const { pos } = carProgress(local);
  const theta = (-pos * 2 * Math.PI) / N;

  // camera: dolly-in during the intro, gentle drift after
  const intro = Easing.out(Easing.cubic)(interpolate(local, [0, CAR_INTRO + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const camZ = interpolate(intro, [0, 1], [21, 12.2]);
  const camY = interpolate(intro, [0, 1], [6.5, 2.7]);
  camera.position.set(Math.sin(local / 40) * 0.35, camY, camZ);
  camera.lookAt(0, 0.35, -0.6);

  const ringGlow = 0.6 + 0.4 * Math.sin(local / 3);

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 5]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-5, 3, -4]} intensity={1.6} color="#4f8dff" />
      <pointLight position={[0, 3.2, 2.5]} intensity={18} distance={12} color="#8fc0ff" />
      <pointLight position={[-3, 0.6, 2]} intensity={10} distance={8} color="#1f7bff" />
      <pointLight position={[3, 0.6, 2]} intensity={6} distance={8} color="#ff2a3a" />

      {/* glossy floor */}
      <fog attach="fog" args={['#04070e', 14, 34]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, -R]}>
        <circleGeometry args={[60, 96]} />
        <meshStandardMaterial color="#070b14" roughness={0.22} metalness={0.75} envMap={env} envMapIntensity={0.5} />
      </mesh>
      {/* turntable rings under the hero spot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[2.75, 2.85, 128]} />
        <meshBasicMaterial color="#4da3ff" transparent opacity={0.9 * ringGlow} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[2.55, 3.2, 128]} />
        <meshBasicMaterial color="#1f7bff" transparent opacity={0.18 * ringGlow} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <circleGeometry args={[2.75, 96]} />
        <meshStandardMaterial color="#0b1222" roughness={0.3} metalness={0.6} envMap={env} envMapIntensity={0.4} />
      </mesh>

      <group position={[0, 0, -R]} rotation={[0, theta, 0]}>
        {CARS.map((c, i) => {
          const a = (i * 2 * Math.PI) / N;
          return (
            <group key={c.name} position={[R * Math.sin(a), 0, R * Math.cos(a)]} rotation={[0, a - 0.55, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[c.L * 0.62, c.W * 0.85, 1]}>
                <planeGeometry args={[2, 2]} />
                <meshBasicMaterial map={shadow} transparent depthWrite={false} />
              </mesh>
              <Car spec={c} env={env} />
            </group>
          );
        })}
      </group>
    </>
  );
};
