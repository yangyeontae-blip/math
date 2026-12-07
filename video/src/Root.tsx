import React from 'react';
import {Composition} from 'remotion';
import {Process, PROCESS_FRAMES, FPS} from './Process';
import {Trailer, TRAILER_FRAMES, TRAILER_FPS} from './Trailer';

export const Root: React.FC = () => (
  <>
    <Composition id="Process" component={Process} durationInFrames={PROCESS_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Trailer" component={Trailer} durationInFrames={TRAILER_FRAMES} fps={TRAILER_FPS} width={1920} height={1080} />
  </>
);
