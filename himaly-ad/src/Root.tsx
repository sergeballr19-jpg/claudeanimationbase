import React from "react";
import { Composition } from "remotion";
import { HimalyAd } from "./HimalyAd";
import { FPS, TOTAL } from "./timing";

export const RemotionRoot: React.FC = () => (
  <Composition id="HimalyAd" component={HimalyAd} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
