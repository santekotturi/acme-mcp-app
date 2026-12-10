import React from 'react';
import {Composition} from 'remotion';
import {Story, STORY_TOTAL} from './Story';

export const Root: React.FC = () => (
  <Composition id="Story" component={Story} durationInFrames={STORY_TOTAL} fps={30} width={1920} height={1080} />
);
