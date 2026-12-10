import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {Code, Plate, Window} from './components';
import {gradText, hue, ink, plateText, plates, syntax, type PlateName} from './tokens';

const {fontFamily: SANS} = loadInter('normal', {weights: ['400', '500', '600'], subsets: ['latin']});
const {fontFamily: MONO} = loadMono('normal', {weights: ['400', '500'], subsets: ['latin']});

const SAMPLE = `// The house style, in one place
import { Plate, Window, Code } from './brand';

const shot = await render({ plate: 'dusk', size: 1080 });
if (shot.ok) publish(\`video-\${shot.id}.mp4\`, 0.5);`;

/** One still that shows the whole kit: `pnpm still:brand`. Open it before designing a new video. */
export const BrandSheet: React.FC = () => (
  <AbsoluteFill style={{background: ink.stage, fontFamily: SANS, color: ink.text, padding: 80}}>
    <div style={{fontSize: 64, fontWeight: 600, letterSpacing: '-0.045em'}}>
      <span style={gradText()}>House style. </span>
      <span style={plateText('dusk')}>One kit.</span>
    </div>
    <div style={{fontSize: 24, color: ink.dim, marginTop: 6}}>src/brand · tokens.ts holds every colour, components.tsx the Plate, Window and Code</div>
    <Plate x={80} y={250} w={1060} h={420} name="dusk" pad={44}>
      <Window title="brand/example.ts">
        <div style={{padding: '14px 32px'}}>
          <Code src={SAMPLE} size={24} font={MONO} />
        </div>
      </Window>
    </Plate>
    <div style={{position: 'absolute', left: 1210, top: 250, width: 630}}>
      <div style={{fontSize: 18, color: ink.dim, marginBottom: 12}}>Plates</div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
        {(Object.keys(plates) as PlateName[]).map((p) => (
          <div key={p} style={{height: 92, borderRadius: 18, background: plates[p], display: 'flex', alignItems: 'flex-end', padding: 14, fontSize: 18, fontWeight: 600, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)'}}>{p}</div>
        ))}
      </div>
      <div style={{fontSize: 18, color: ink.dim, margin: '26px 0 12px'}}>Colours</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 10}}>
        {Object.entries(hue).map(([k, v]) => (
          <div key={k} style={{width: 112}}>
            <div style={{height: 40, borderRadius: 10, background: v, border: `1px solid ${ink.line}`}} />
            <div style={{fontSize: 14, color: ink.sub, marginTop: 4}}>{k}</div>
          </div>
        ))}
      </div>
      <div style={{fontSize: 18, color: ink.dim, margin: '26px 0 12px'}}>Syntax</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '6px 18px', fontFamily: MONO, fontSize: 18}}>
        {Object.entries(syntax).map(([k, v]) => (
          <span key={k} style={{color: v}}>{k}</span>
        ))}
      </div>
    </div>
    <div style={{position: 'absolute', left: 80, bottom: 70, display: 'flex', gap: 40, fontSize: 20, color: ink.sub}}>
      <span>Stage {ink.stage}</span>
      <span>Type: Inter 600, tight tracking · JetBrains Mono 500</span>
      <span>One plate per scene, on the hero object</span>
    </div>
  </AbsoluteFill>
);
