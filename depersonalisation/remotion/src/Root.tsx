import React from 'react';
import { Composition } from 'remotion';
import { Depersonalisation } from './Depersonalisation';
import meta from './meta.generated.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Depersonalisation"
    component={Depersonalisation}
    width={1920}
    height={1080}
    fps={meta.fps}
    durationInFrames={meta.durationInFrames}
  />
);
