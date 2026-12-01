import React from "react";
import { Composition, registerRoot } from "remotion";
import { MASTER_VIDEO } from "@winplaybox/video-core/core";
import { Component, DEMO, durationOf, Schema } from "./style";

export const COMPOSITION = "Post";

const Root: React.FC = () => (
  <Composition
    id={COMPOSITION}
    component={Component}
    schema={Schema}
    width={MASTER_VIDEO.width}
    height={MASTER_VIDEO.height}
    fps={MASTER_VIDEO.fps}
    durationInFrames={durationOf(DEMO)}
    defaultProps={DEMO}
    calculateMetadata={({ props }) => ({ durationInFrames: durationOf(props) })}
  />
);
registerRoot(Root);
