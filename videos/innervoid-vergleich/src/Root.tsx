import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/inter/900.css';
import {Main} from './Main';
import {FPS, TOTAL} from './anim';

export const RemotionRoot: React.FC = () => (
  <Composition id="Main" component={Main} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={1920} height={1080} />
);
