import React from 'react';
import {Composition} from 'remotion';
import {Process, PROCESS_FRAMES, FPS} from './Process';
import {Trailer, TRAILER_FRAMES, TRAILER_FPS} from './Trailer';
import {Trailer8, T8_FRAMES} from './Trailer8';
import {Trailer9, T9_FRAMES} from './Trailer9';
import {Trailer10, T10_FRAMES} from './Trailer10';
import {Trailer11, T11_FRAMES} from './Trailer11';
import {Trailer12, T12_FRAMES} from './Trailer12';
import {Process8, P8_FRAMES} from './Process8';
import {Process9, P9_FRAMES} from './Process9';
import {Process9a, P9A_FRAMES} from './Process9a';
import {Process10, P10_FRAMES} from './Process10';
import {Draft11} from './v11/Draft11';
import {Process11, P11_FRAMES} from './Process11';
import {Process12, P12_FRAMES} from './Process12';
import {Process13, P13_FRAMES} from './Process13';
import {Process14, P14_FRAMES} from './Process14';
import {Process15, P15_FRAMES} from './Process15';

export const Root: React.FC = () => (
  <>
    <Composition id="Process" component={Process} durationInFrames={PROCESS_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Draft11" component={Draft11} durationInFrames={160} fps={30} width={1920} height={1080} defaultProps={{shot: 'S05'}} />
    <Composition id="Process11" component={Process11} durationInFrames={P11_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process12" component={Process12} durationInFrames={P12_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process15" component={Process15} durationInFrames={P15_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process14" component={Process14} durationInFrames={P14_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process13" component={Process13} durationInFrames={P13_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process10" component={Process10} durationInFrames={P10_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process9a" component={Process9a} durationInFrames={P9A_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process9" component={Process9} durationInFrames={P9_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Process8" component={Process8} durationInFrames={P8_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Trailer12" component={Trailer12} durationInFrames={T12_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Trailer11" component={Trailer11} durationInFrames={T11_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Trailer10" component={Trailer10} durationInFrames={T10_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Trailer9" component={Trailer9} durationInFrames={T9_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Trailer8" component={Trailer8} durationInFrames={T8_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Trailer" component={Trailer} durationInFrames={TRAILER_FRAMES} fps={TRAILER_FPS} width={1920} height={1080} />
  </>
);
