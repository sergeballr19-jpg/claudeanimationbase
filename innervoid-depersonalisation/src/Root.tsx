import React from 'react';
import {Composition} from 'remotion';
import {FPS, Main, TOTAL_SEC} from './Main';

export const Root: React.FC = () => (
  <Composition id="Main" component={Main} durationInFrames={TOTAL_SEC * FPS} fps={FPS} width={1080} height={1920} />
);
