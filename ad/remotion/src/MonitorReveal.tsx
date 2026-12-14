import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {BADGES, FPS} from './timeline';

// Real panel proportions of a 24.5" 16:9 monitor: 54.2 x 30.5 cm.
const PW = 2.4;
const PH = (PW * 9) / 16;
const BEZEL = 0.02;
const CHIN = 0.075;

const useTex = (file: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender('tex ' + file));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile(file), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
      continueRender(handle);
    });
  }, [file, handle]);
  return tex;
};

// Diagonal light band used for the sweep across the housing and screen.
const useSweepTex = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 512, 0);
    grd.addColorStop(0.0, 'rgba(255,255,255,0)');
    grd.addColorStop(0.44, 'rgba(255,255,255,0)');
    grd.addColorStop(0.5, 'rgba(255,255,255,0.85)');
    grd.addColorStop(0.56, 'rgba(255,255,255,0)');
    grd.addColorStop(1.0, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.ClampToEdgeWrapping;
    return t;
  }, []);

const Monitor: React.FC<{screen: THREE.Texture; logo: THREE.Texture; sweep: number; sweepTex: THREE.Texture; screenOn: number}> = ({screen, logo, sweep, sweepTex, screenOn}) => {
  const frameW = PW + BEZEL * 2;
  const frameH = PH + BEZEL + CHIN;
  const cy = (CHIN - BEZEL) / 2; // frame center offset relative to panel center
  sweepTex.offset.x = sweep;
  return (
    <group>
      {/* housing */}
      <mesh position={[0, -cy, -0.03]}>
        <boxGeometry args={[frameW, frameH, 0.05]} />
        <meshStandardMaterial color="#0b0b0e" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* back bulge */}
      <mesh position={[0, -0.05, -0.1]}>
        <boxGeometry args={[PW * 0.55, PH * 0.5, 0.1]} />
        <meshStandardMaterial color="#0b0b0e" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* screen */}
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[PW, PH]} />
        <meshBasicMaterial map={screen} toneMapped={false} color={new THREE.Color(screenOn, screenOn, screenOn)} />
      </mesh>
      {/* original logo on the chin, cropped from the product photo */}
      <mesh position={[0, -PH / 2 - CHIN / 2, 0.001]}>
        <planeGeometry args={[0.3, 0.3 * (16 / 90)]} />
        <meshBasicMaterial map={logo} transparent toneMapped={false} />
      </mesh>
      {/* light sweep across housing + screen */}
      <mesh position={[0, -cy, 0.004]}>
        <planeGeometry args={[frameW, frameH]} />
        <meshBasicMaterial map={sweepTex} transparent blending={THREE.AdditiveBlending} opacity={0.55} depthWrite={false} />
      </mesh>
      {/* neck */}
      <mesh position={[0, -PH / 2 - CHIN - 0.38, -0.08]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[0.07, 0.8, 0.03]} />
        <meshStandardMaterial color="#111114" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* three-prong base */}
      {[-1, 0, 1].map((k) => (
        <mesh key={k} position={[k * 0.32, -PH / 2 - CHIN - 0.79, k === 0 ? -0.32 : 0.05]} rotation={[0, k === 0 ? Math.PI / 2 : k * 0.55, 0]}>
          <boxGeometry args={[k === 0 ? 0.5 : 0.8, 0.025, 0.05]} />
          <meshStandardMaterial color="#111114" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

const Badge: React.FC<{label: string; icon?: 'speaker'; startFrame: number; x: number; y: number}> = ({label, icon, startFrame, x, y}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: f - startFrame, fps, config: {damping: 9, stiffness: 180, mass: 0.6}});
  if (f < startFrame) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sp}) rotate(${(1 - sp) * -8}deg)`,
      padding: '18px 34px', borderRadius: 26, background: 'linear-gradient(135deg, rgba(40,20,90,0.85), rgba(10,30,80,0.85))',
      border: '3px solid rgba(160,120,255,0.9)', boxShadow: '0 0 34px rgba(140,90,255,0.65), inset 0 0 18px rgba(0,229,255,0.25)',
      color: 'white', fontFamily: 'Inter Display', fontWeight: 900, fontSize: 62, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap'}}>
      {icon === 'speaker' ? (
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5z" fill="white" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a10 10 0 0 1 0 14" />
        </svg>
      ) : null}
      {label}
    </div>
  );
};

export const MonitorReveal: React.FC<{from: number; dur: number}> = ({from, dur}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const screen = useTex('img/screen_clean.png');
  const logo = useTex('img/bezel_logo.png');
  const sweepTex = useSweepTex();

  // Camera: swings in from the right and dollies forward, ends with a slow drift.
  const t = interpolate(f, [0, dur], [0, 1], {extrapolateRight: 'clamp'});
  const ease = Easing.out(Easing.cubic)(interpolate(f, [0, 40], [0, 1], {extrapolateRight: 'clamp'}));
  const angle = interpolate(ease, [0, 1], [0.95, 0.14]) - t * 0.24;
  const dist = interpolate(ease, [0, 1], [13.5, 8.9]) - t * 0.5;
  const camY = interpolate(ease, [0, 1], [-1.8, -0.2]);
  const rotIn = interpolate(f, [0, 30], [-0.6, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4))});
  const sweep = interpolate(f, [26, 56], [0.65, -0.65], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const screenOn = interpolate(f, [4, 16], [0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const badgeFrames = BADGES.map((b) => Math.round(b.at * FPS) - from);
  const pos = [
    {x: 300, y: 290},
    {x: 690, y: 290},
    {x: 300, y: 410},
    {x: 540, y: 530},
  ];

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, #3a1c7a 0%, #160b3d 45%, #05030f 100%)'}}>
      {/* haze motes */}
      {Array.from({length: 40}, (_, i) => {
        const x = random(`mx${i}`) * width;
        const y = (random(`my${i}`) * height - f * (0.6 + random(`ms${i}`))) % height;
        return <div key={i} style={{position: 'absolute', left: x, top: (y + height) % height, width: 6, height: 6, borderRadius: 6, background: i % 2 ? 'rgba(0,229,255,0.35)' : 'rgba(180,120,255,0.35)', filter: 'blur(2px)'}} />;
      })}
      {/* floor glow line */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1450, height: 6, background: 'linear-gradient(90deg, transparent, #7c4dff, #00e5ff, #7c4dff, transparent)', filter: 'blur(3px)', opacity: 0.8}} />
      {screen && logo ? (
        <ThreeCanvas width={width} height={height} camera={{fov: 32, position: [0, 0, 6]}} gl={{antialias: true}}>
          <CameraRig angle={angle} dist={dist} y={camY} />
          <ambientLight intensity={0.35} />
          <pointLight position={[-3, 2, 3]} intensity={30} color="#7c4dff" />
          <pointLight position={[3, 1, 2]} intensity={25} color="#00e5ff" />
          <pointLight position={[0, 0.2, 1.2]} intensity={6 * screenOn} color="#ff8a3d" />
          <group rotation={[0, rotIn, 0]} position={[0, 0.25, 0]}>
            <Monitor screen={screen} logo={logo} sweep={sweep} sweepTex={sweepTex} screenOn={screenOn} />
          </group>
        </ThreeCanvas>
      ) : null}
      {BADGES.map((b, i) => (
        <Badge key={b.label} label={b.label} icon={b.icon} startFrame={badgeFrames[i]} x={pos[i].x} y={pos[i].y} />
      ))}
    </AbsoluteFill>
  );
};

const CameraRig: React.FC<{angle: number; dist: number; y: number}> = ({angle, dist, y}) => {
  const {camera} = useThree();
  camera.position.set(Math.sin(angle) * dist, y, Math.cos(angle) * dist);
  camera.lookAt(0, 0.05, 0);
  return null;
};
