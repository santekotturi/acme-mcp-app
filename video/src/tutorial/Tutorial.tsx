import React from 'react';
import {AbsoluteFill, Sequence, Html5Audio, staticFile} from 'remotion';
import {Hook, Bloat, Founder, Agent, Artifacts, Turn} from './Opening';
import {McpBuild} from './McpBuild';
import {Outro} from './Build';
import {Tokens} from './Tokens';
import {Clients} from './Clients';
import {ClaudeDemo} from './ClaudeDemo';
import {useSeconds, pop, pos, glide, ink} from './Design';

const scenes: [React.FC, number][] = [
  [Hook, 6],
  [Bloat, 7],
  [Founder, 5],
  [Agent, 7],
  [Artifacts, 7],
  [Turn, 6],
  [McpBuild, 20],
  [ClaudeDemo, 50],
  [Tokens, 10],
  [Clients, 8],
  [Outro, 12],
];
export const FRAMES = scenes.reduce((n, [, d]) => n + d * 30, 0);
function Wipe() {
  const s = useSeconds();
  return (
    <div
      style={{
        ...pos(-2970 + 5430 * glide(s, 0, 16 / 30), -500, 2420, 2100),
        background: pop,
        transform: 'skewX(-17deg)',
        borderRight: '65px solid ' + ink,
      }}
    />
  );
}
export function Tutorial() {
  let from = 0;
  return (
    <AbsoluteFill style={{background: ink}}>
      <Html5Audio src={staticFile('tutorial.wav')} />
      {scenes.map(([Scene, d], i) => {
        const start = from;
        from += d * 30;
        return (
          <Sequence key={i} from={start} durationInFrames={30 * d} premountFor={9}>
            <Scene />
          </Sequence>
        );
      })}
      {[6, 18, 38, 58, 82, 100, 108, 118, 126].map((at) => (
        <Sequence key={at} from={at * 30 - 8} durationInFrames={17} premountFor={6}>
          <Wipe />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
