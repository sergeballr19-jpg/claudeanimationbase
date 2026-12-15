import { continueRender, delayRender, staticFile } from 'remotion';

// Inter and Inter Display, the caption font of the Derealisation video, shipped with the project.
const WEIGHTS: [string, number][] = [['SemiBold', 600], ['Bold', 700], ['ExtraBold', 800], ['Black', 900]];
let ready: Promise<void> | null = null;

export const loadFonts = () => {
  if (ready) return ready;
  const handle = delayRender('Loading Inter');
  const faces = WEIGHTS.flatMap(([name, weight]) => [
    new FontFace('Inter', `url(${staticFile(`fonts/Inter-${name}.otf`)})`, { weight: String(weight) }),
    new FontFace('Inter Display', `url(${staticFile(`fonts/InterDisplay-${name}.otf`)})`, { weight: String(weight) }),
  ]);
  ready = Promise.all(faces.map(f => f.load().then(l => { document.fonts.add(l); }))).then(() => continueRender(handle));
  return ready;
};
