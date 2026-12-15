import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, continueRender, delayRender } from 'remotion';
import { createEngine } from './engine.generated';
import { loadFonts } from './fonts';
import { SOUND } from './sound';

type Engine = ReturnType<typeof createEngine>;

// Figure, captions, background and camera come unchanged from the Derealisation code:
// every frame is a pure function of time, drawn into one 1920x1080 canvas.
export const Depersonalisation: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [handle] = useState(() => delayRender('Drawing frame'));

  useLayoutEffect(() => { loadFonts().then(() => setFontsReady(true)); }, []);

  useLayoutEffect(() => {
    if (!fontsReady || !ref.current) return;
    // a CPU-backed canvas: every frame is fully drawn before Remotion takes its screenshot
    if (!engine.current) { ref.current.getContext('2d', { willReadFrequently: true }); engine.current = createEngine(ref.current); }
    engine.current.draw(frame);
    continueRender(handle);
  }, [frame, fontsReady, handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0918' }}>
      <canvas ref={ref} width={1920} height={1080} style={{ width: '100%', height: '100%' }} />
      {SOUND.voice && <Audio src={staticFile(SOUND.voice)} />}
      {SOUND.sfx.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * 60)} layout="none">
          <Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
