import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { Main } from "./Main";
import job from "./job.json";

// Size and length come from src/job.json, written by the app for every job.
// Audio is NOT rendered here: the workflow adds the voice-over to the finished video.
export const Root: React.FC = () => (
  <Composition
    id="Main"
    component={Main}
    durationInFrames={job.durationInFrames}
    fps={job.fps}
    width={job.width}
    height={job.height}
  />
);
