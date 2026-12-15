import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {COLORS, FPS} from './timing';
import {prog, lerp, eInOut, eOut, clamp} from './ease';

type V3 = [number, number, number];
const v = (a: V3) => new THREE.Vector3(...a);
const UP = new THREE.Vector3(0, 1, 0);
const PHONE = '#E6ECFF';

// ---------- pose helpers ----------
const solveIK = (s: THREE.Vector3, t: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) => {
  const d = t.clone().sub(s);
  let len = d.length();
  len = clamp(len, Math.abs(a - b) + 1e-3, a + b - 1e-3);
  const dir = d.clone().normalize();
  const target = s.clone().add(dir.clone().multiplyScalar(len));
  const cosA = (a * a + len * len - b * b) / (2 * a * len);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const perp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const elbow = s.clone().add(dir.multiplyScalar(a * cosA)).add(perp.multiplyScalar(a * sinA));
  return {elbow, target};
};

const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material}> = ({a, b, r, mat}) => {
  const d = b.clone().sub(a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q} material={mat} castShadow receiveShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len), 6, 16]} />
    </mesh>
  );
};

type Pose = {
  pelvis: V3;
  lean: number; // forward lean of spine (rad)
  headTilt: number; // extra head pitch down
  handL: V3; handR: V3;
  footL: V3; footR: V3;
  elbowPole: V3[]; // [L, R]
  yaw: number;
  breathe: number;
};

const Figure: React.FC<{pose: Pose; mat: THREE.Material}> = ({pose, mat}) => {
  const P = v(pose.pelvis);
  const rot = new THREE.Euler(pose.lean, 0, 0);
  const local = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyEuler(rot).add(P);
  const chest = local(0, 0.34, 0);
  const neck = local(0, 0.6, 0);
  const headRot = new THREE.Euler(pose.lean + pose.headTilt, 0, 0);
  const head = neck.clone().add(new THREE.Vector3(0, 0.15, 0).applyEuler(headRot));
  const sh = [local(-0.18, 0.5, 0), local(0.18, 0.5, 0)];
  const hips = [P.clone().add(new THREE.Vector3(-0.1, -0.04, 0)), P.clone().add(new THREE.Vector3(0.1, -0.04, 0))];
  const hands = [v(pose.handL), v(pose.handR)];
  const feet = [v(pose.footL), v(pose.footR)];
  const arms = sh.map((s, i) => solveIK(s, hands[i], 0.29, 0.27, v(pose.elbowPole[i])));
  const legs = hips.map((h, i) => solveIK(h, feet[i], 0.45, 0.45, new THREE.Vector3(0, 0.35, 1)));
  const b = 1 + pose.breathe * 0.025;
  return (
    <group rotation={[0, pose.yaw, 0]}>
      {/* torso */}
      <mesh position={chest} rotation={rot} scale={[1.12 * b, 1, 0.8 * b]} material={mat} castShadow receiveShadow>
        <capsuleGeometry args={[0.135, 0.3, 8, 20]} />
      </mesh>
      <mesh position={P} scale={[1.2, 0.75, 0.9]} material={mat} castShadow>
        <sphereGeometry args={[0.13, 24, 16]} />
      </mesh>
      <Limb a={local(0, 0.52, 0)} b={neck.clone().add(new THREE.Vector3(0, 0.05, 0).applyEuler(headRot))} r={0.045} mat={mat} />
      <mesh position={head} rotation={headRot} scale={[0.95, 1.12, 1]} material={mat} castShadow>
        <sphereGeometry args={[0.12, 32, 24]} />
      </mesh>
      {arms.map((arm, i) => (
        <group key={'a' + i}>
          <mesh position={sh[i]} material={mat} castShadow><sphereGeometry args={[0.058, 16, 12]} /></mesh>
          <Limb a={sh[i]} b={arm.elbow} r={0.052} mat={mat} />
          <Limb a={arm.elbow} b={arm.target} r={0.045} mat={mat} />
          <mesh position={arm.target} scale={[0.8, 1.2, 0.9]} material={mat} castShadow><sphereGeometry args={[0.05, 16, 12]} /></mesh>
        </group>
      ))}
      {legs.map((leg, i) => (
        <group key={'l' + i}>
          <Limb a={hips[i]} b={leg.elbow} r={0.078} mat={mat} />
          <Limb a={leg.elbow} b={leg.target} r={0.062} mat={mat} />
          <mesh position={leg.target.clone().add(new THREE.Vector3(0, -0.04, 0.06))} rotation={[Math.PI / 2, 0, 0]} material={mat} castShadow receiveShadow>
            <capsuleGeometry args={[0.05, 0.13, 6, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- room ----------
const glowTex = (() => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  return t;
})();

const Glow: React.FC<{pos: THREE.Vector3 | V3; color: string; size: number; opacity: number}> = ({pos, color, size, opacity}) => (
  <sprite position={pos as any} scale={[size, size, 1]}>
    <spriteMaterial map={glowTex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </sprite>
);

const Room: React.FC<{mats: Record<string, THREE.Material>; doorGlow: number}> = ({mats, doorGlow}) => (
  <group>
    {/* floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.floor} receiveShadow>
      <planeGeometry args={[14, 14]} />
    </mesh>
    {/* back wall */}
    <mesh position={[0, 2, -1.6]} material={mats.wall} receiveShadow>
      <planeGeometry args={[14, 5]} />
    </mesh>
    {/* right wall with doorway */}
    <mesh position={[2.6, 2, -2.2]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall} receiveShadow>
      <planeGeometry args={[5, 5]} />
    </mesh>
    <mesh position={[2.6, 1.6 + 1.25, 0.9]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}>
      <planeGeometry args={[1.0, 1.7]} />
    </mesh>
    <mesh position={[2.6, 2, 3.9]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall} receiveShadow>
      <planeGeometry args={[5, 5]} />
    </mesh>
    {/* door opening (emissive) */}
    <mesh position={[2.62, 1.0, 0.9]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[1.0, 2.0]} />
      <meshBasicMaterial color={new THREE.Color(COLORS.warm).multiplyScalar(doorGlow * 1.25)} toneMapped={false} />
    </mesh>
    {/* bed */}
    <mesh position={[-0.45, 0.17, -0.72]} material={mats.bedFrame} castShadow receiveShadow>
      <boxGeometry args={[2.3, 0.34, 1.6]} />
    </mesh>
    <mesh position={[-0.45, 0.42, -0.72]} material={mats.mattress} castShadow receiveShadow>
      <boxGeometry args={[2.2, 0.17, 1.5]} />
    </mesh>
    <mesh position={[-0.45, 0.9, -1.55]} material={mats.bedFrame} castShadow receiveShadow>
      <boxGeometry args={[2.3, 1.1, 0.08]} />
    </mesh>
    {/* blanket, rumpled */}
    <mesh position={[-0.9, 0.52, -0.7]} scale={[1.1, 0.12, 0.75]} material={mats.blanket} castShadow receiveShadow>
      <sphereGeometry args={[1, 32, 16]} />
    </mesh>
    {/* pillow */}
    <mesh position={[-1.15, 0.58, -1.25]} scale={[0.45, 0.1, 0.22]} material={mats.pillow} castShadow receiveShadow>
      <sphereGeometry args={[1, 24, 12]} />
    </mesh>
    {/* nightstand */}
    <mesh position={[1.25, 0.3, -1.25]} material={mats.bedFrame} castShadow receiveShadow>
      <boxGeometry args={[0.55, 0.6, 0.5]} />
    </mesh>
  </group>
);

// ---------- poses ----------
const sitBase = (t: number): Pose => ({
  pelvis: [0, 0.6, -0.02],
  lean: 0.42,
  headTilt: 0.75,
  handL: [-0.045, 0.82, 0.36],
  handR: [0.05, 0.81, 0.36],
  footL: [-0.14, 0.1, 0.5],
  footR: [0.15, 0.1, 0.46],
  elbowPole: [[-1, -1, -0.3], [1, -1, -0.3]],
  yaw: 0,
  breathe: Math.sin(t * 1.7),
});

const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: V3, y: V3): V3 => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)];
  return {
    pelvis: m(a.pelvis, b.pelvis), lean: lerp(a.lean, b.lean, k), headTilt: lerp(a.headTilt, b.headTilt, k),
    handL: m(a.handL, b.handL), handR: m(a.handR, b.handR), footL: m(a.footL, b.footL), footR: m(a.footR, b.footR),
    elbowPole: [m(a.elbowPole[0], b.elbowPole[0]), m(a.elbowPole[1], b.elbowPole[1])],
    yaw: lerp(a.yaw, b.yaw, k), breathe: lerp(a.breathe, b.breathe, k),
  };
};

// ---------- scene ----------
export const Bedroom3D: React.FC<{mode: 'night' | 'dawn'; t0: number}> = ({mode, t0}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = frame / FPS + t0; // global seconds
  const mats = useMemo(() => {
    const std = (c: string, r = 0.92) => new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: 0});
    return {
      figure: std(COLORS.figure, 0.9),
      floor: std('#141414'),
      wall: std('#0e0e0e'),
      bedFrame: std('#1c1c1c'),
      mattress: std('#2c2c2c'),
      blanket: std('#242424'),
      pillow: std('#383838'),
      phoneBody: std('#0a0a0a', 0.4),
    };
  }, []);

  let pose: Pose;
  let cam: {pos: V3; look: V3; fov: number};
  let phone: {pos: V3; rot: V3; screen: number};
  let doorGlow = 0;
  let ambient = 0.5;

  if (mode === 'night') {
    const lt = t; // 0..6.45
    const buzz = lt < 0.9 ? Math.sin(lt * 120) * 0.004 * (1 - lt / 0.9) : 0;
    pose = sitBase(lt);
    // thumb scroll: right hand nudges
    const scroll = Math.max(0, Math.sin(lt * 2.3 - 1)) ** 4;
    pose.handR = [0.05, 0.81 + scroll * 0.012, 0.36];
    pose.headTilt = 0.75 + 0.04 * Math.sin(lt * 0.6);
    const k = prog(lt, 0, 7.0, (x) => x * x * (3 - 2 * x) * 0.8 + x * 0.2);
    cam = {
      pos: [lerp(-1.75, -0.95, k), lerp(1.32, 1.12, k), lerp(3.15, 1.95, k)],
      look: [lerp(0.08, 0.05, k), lerp(0.82, 0.98, k), lerp(0.1, 0.2, k)],
      fov: lerp(38, 35, k),
    };
    phone = {pos: [0 + buzz, 0.84, 0.37], rot: [-0.95, 0, buzz * 8], screen: 0.85 + 0.15 * Math.sin(lt * 3.1) * Math.sin(lt * 1.3)};
    ambient = 0.9;
  } else {
    const lt = t - 25.0;
    const base = sitBase(lt);
    base.handL = [-0.17, 0.66, 0.36];
    base.handR = [0.17, 0.66, 0.34];
    base.elbowPole = [[-1, 0, -0.5], [1, 0, -0.5]];
    base.headTilt = lerp(0.55, 0.05, prog(lt, 1.0, 1.9));
    base.lean = lerp(0.38, 0.22, prog(lt, 1.0, 1.9));
    // stand: 1.55 -> 2.75 (global 26.4 -> 27.6)
    const s1 = prog(lt, 1.5, 2.15, eInOut); // lean forward, shift
    const s2 = prog(lt, 1.95, 2.85, eInOut); // rise
    const mid: Pose = {...base, pelvis: [0, 0.66, 0.2], lean: 0.85, headTilt: -0.1, handL: [-0.2, 0.62, 0.52], handR: [0.2, 0.62, 0.52], footL: [-0.14, 0.1, 0.4], footR: [0.15, 0.1, 0.38]};
    const stand: Pose = {
      ...base, pelvis: [0, 1.0, 0.32], lean: 0.04, headTilt: -0.04,
      handL: [-0.26, 0.42, 0.3], handR: [0.26, 0.42, 0.34],
      footL: [-0.12, 0.1, 0.34], footR: [0.13, 0.1, 0.33],
      elbowPole: [[-0.3, 0, -1], [0.3, 0, -1]], yaw: 0.85,
    };
    pose = mixPose(mixPose(base, mid, s1), stand, s2);
    pose.yaw = lerp(0, 0.85, prog(lt, 1.9, 3.0, eInOut));
    // step: 2.75 -> 3.45, landing at ~3.4 (global 28.25)
    const st = prog(lt, 2.75, 3.4, eInOut);
    const lift = Math.sin(clamp((lt - 2.75) / 0.65) * Math.PI);
    pose.footR = [0.13, 0.1 + lift * 0.13, lerp(0.33, 0.78, st)];
    pose.pelvis = [0, 1.0 + lift * 0.02 - (s2 < 1 ? (1 - s2) * 0 : 0), lerp(pose.pelvis[2], 0.6, prog(lt, 2.8, 3.6, eInOut))];
    if (s2 < 1) pose.pelvis = mixPose(mixPose(base, mid, s1), stand, s2).pelvis;
    const sw = Math.sin(clamp((lt - 2.75) / 0.8) * Math.PI);
    pose.handL = [-0.26, 0.42 + sw * 0.03, pose.handL[2] + sw * 0.1];
    pose.handR = [0.26, 0.42, pose.handR[2] - sw * 0.06];
    if (s2 < 0.6) { const p0 = mixPose(mixPose(base, mid, s1), stand, s2); pose.handL = p0.handL; pose.handR = p0.handR; }
    pose.breathe = Math.sin(lt * 1.5);
    // hands follow pelvis z in stand
    pose.handL[2] += pose.pelvis[2] - 0.32 > 0 && s2 >= 0.6 ? pose.pelvis[2] - 0.32 : 0;
    pose.handR[2] += pose.pelvis[2] - 0.32 > 0 && s2 >= 0.6 ? pose.pelvis[2] - 0.32 : 0;
    const fl = prog(lt, 3.45, 4.15, eInOut);
    const liftL = Math.sin(clamp((lt - 3.45) / 0.7) * Math.PI);
    pose.footL = [pose.footL[0], pose.footL[1] + liftL * 0.06, lerp(pose.footL[2], 0.66, fl)];
    pose.pelvis = [pose.pelvis[0], pose.pelvis[1], pose.pelvis[2] + fl * 0.06];
    pose.headTilt = lerp(pose.headTilt, -0.12, prog(lt, 3.6, 5.0, eInOut));
    doorGlow = 0.55 + 0.45 * prog(lt, 1.5, 4.5);
    const k = prog(lt, 0.8, 9.4, (x) => x);
    cam = {
      pos: [lerp(-2.7, -2.25, k), lerp(1.25, 1.2, k), lerp(4.6, 4.05, k)],
      look: [lerp(0.45, 0.65, k), lerp(1.12, 1.1, k), lerp(0.3, 0.5, k)],
      fov: 40,
    };
    phone = {pos: [-0.38, 0.515, -0.25], rot: [Math.PI / 2, 0, 0.4], screen: Math.max(0, 0.25 - lt * 0.2)};
    ambient = 1.0;
  }

  const redTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 0.8, 0.1); return o; }, []);
  const spotTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0.4, 0, 0.6); return o; }, []);
  const camera = useMemo(() => new THREE.PerspectiveCamera(38, width / height, 0.05, 50), [width, height]);
  camera.position.set(...cam.pos);
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  camera.lookAt(...cam.look);

  const phoneObj = new THREE.Object3D();
  phoneObj.position.set(...phone.pos);
  phoneObj.rotation.set(...phone.rot);
  phoneObj.updateMatrixWorld();
  const screenNormal = new THREE.Vector3(0, 0, 1).applyEuler(phoneObj.rotation);
  const lightPos = v(phone.pos).add(screenNormal.clone().multiplyScalar(0.07));

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={camera}
      shadows
      gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace}}
      style={{background: COLORS.bg}}
    >
      <color attach="background" args={[COLORS.bg]} />
      <fog attach="fog" args={[COLORS.bg, 3.5, 9]} />
      <hemisphereLight args={['#9a9a9a', '#000000', ambient * 0.55]} />
      <directionalLight position={[1.8, 2.2, 2.5]} color="#ffffff" intensity={mode === 'night' ? 0.55 : 0.25} />
      {/* red key light from the upper left, like a stage light */}
      <spotLight position={[-1.2, 3.2, 1.0]} target={redTarget} color={COLORS.red} intensity={mode === 'night' ? 16 : 9} distance={9} angle={0.55} penumbra={0.85} decay={2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0015} />
      <primitive object={redTarget} />
      {/* phone light */}
      <pointLight
        position={lightPos}
        color={PHONE}
        intensity={(mode === 'night' ? 0.32 : 0.15) * phone.screen}
        distance={4}
        decay={2}
        castShadow={mode === 'night'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.002}
      />
      {mode === 'night' && <pointLight position={lightPos.clone().add(new THREE.Vector3(0, 0.15, -0.05))} color={PHONE} intensity={0.12 * phone.screen} distance={1.2} decay={2} />}
      {/* phone */}
      <group position={phone.pos} rotation={phone.rot}>
        <mesh material={mats.phoneBody} castShadow>
          <boxGeometry args={[0.075, 0.155, 0.009]} />
        </mesh>
        <mesh position={[0, 0, 0.0047]}>
          <planeGeometry args={[0.068, 0.145]} />
          <meshBasicMaterial color={new THREE.Color(PHONE).multiplyScalar(0.3 + phone.screen * 1.4)} toneMapped={false} />
        </mesh>
      </group>
      {mode === 'night' && <Glow pos={lightPos} color={PHONE} size={0.55} opacity={0.55 * phone.screen} />}
      {mode === 'dawn' && phone.screen > 0.01 && <Glow pos={[-0.38, 0.52, -0.25]} color={PHONE} size={0.25} opacity={phone.screen} />}
      {/* warm light from door */}
      {mode === 'dawn' && (
        <>
          <spotLight
            position={[3.6, 1.6, 1.0]}
            target={spotTarget}
            color={COLORS.warm}
            intensity={doorGlow * 260}
            distance={9}
            angle={0.75}
            penumbra={0.9}
            decay={2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-bias={-0.0015}
          />
          <pointLight position={[2.2, 1.2, 0.9]} color={COLORS.warm} intensity={doorGlow * 6} distance={6} decay={2} />
          <Glow pos={[2.55, 1.0, 0.9]} color={COLORS.warm} size={3.2} opacity={0.35 * doorGlow} />
        </>
      )}
      <primitive object={spotTarget} />
      <Room mats={mats} doorGlow={doorGlow} />
      <Figure pose={pose} mat={mats.figure} />
    </ThreeCanvas>
  );
};
