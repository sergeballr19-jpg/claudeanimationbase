import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Spot} from './Spot';
import {FPS, H, TOTAL, W} from './timeline';

const Root: React.FC = () =>
  React.createElement(Composition, {id: 'Spot', component: Spot, durationInFrames: TOTAL, fps: FPS, width: W, height: H});

registerRoot(Root);
