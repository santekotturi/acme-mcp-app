import React from 'react';
import {Composition, Still} from 'remotion';
import {Tutorial, FRAMES} from './tutorial/Tutorial';
import {Story, STORY_TOTAL} from './Story';
import {BrandSheet} from './brand/Sheet';

export const Root: React.FC = () => (
  <>
    <Composition id="Tutorial" component={Tutorial} durationInFrames={FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Story" component={Story} durationInFrames={STORY_TOTAL} fps={30} width={1920} height={1080} />
    <Still id="BrandSheet" component={BrandSheet} width={1920} height={1080} />
  </>
);
