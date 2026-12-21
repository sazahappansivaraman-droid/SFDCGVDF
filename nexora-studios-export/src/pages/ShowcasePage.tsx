import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Eye, Gamepad2, RotateCw, Sparkles, Sun } from 'lucide-react';
import {
  AnimationPreset,
  LightingPreset,
  ShowcaseModelId,
  ShowcaseViewer3D,
} from '../components/three/ShowcaseViewer3D';
import { NeonPulseMiniGame, OrbitalNexusMiniGame } from '../components/three/PlayableMiniDemos';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

const MODELS: { id: ShowcaseModelId; name: string; type: string; desc: string }[] = [
  {
    id: 'exo-unit',
    name: 'Aether Vanguard Exo-Unit',
    type: 'Character Rig & Animation',
    desc: 'Articulated stylized combat exo-character with animated energy halo, forearm blade, and posture state presets.',
  },
  {
    id: 'citadel-env',
    name: 'Orbital Citadel Arena',
    type: '3D Game Environment',
    desc: 'Modular sci-fi arena diorama featuring floating energy crystal, rotating portal arch, and tactical cover pillars.',
  },
  {
    id: 'energy-blade',
    name: 'Chronos Energy Blade',
    type: '3D Hero Prop',
    desc: 'Hard-surface sci-fi weapon prop with emissive plasma edge and metallic hilt shading.',
  },
];

export const ShowcasePage: React.FC = () => {
  const [modelId, setModelId] = useState<ShowcaseModelId>('exo-unit');
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [animState, setAnimState] = useState<AnimationPreset>('idle');
  const [lighting, setLighting] = useState<LightingPreset>('cyber');

  const activeModel = MODELS.find((m) => m.id === modelId) || MODELS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <SeoHead
        title="Interactive 3D Showcase"
        description="Rotate and zoom interactive 3D characters, environments, and props, and play browser-ready 2D and 3D prototypes crafted by NEXORA STUDIOS."
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3 max-w-2xl">
          <Badge variant="blue">Real-Time Three.js &amp; WebGL Lab</Badge>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-slate-900 dark:text-white">
            Interactive 3D &amp; Playable Showcase
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Inspect rotatable and zoomable 3D models, switch animation state presets and studio
            lighting, or test our browser-playable 2D and 3D prototypes directly below.
          </p>
        </div>
        <Link to="/consultation">
          <Button icon={<Sparkles className="w-4 h-4" />}>Commission Custom 3D Work</Button>
        </Link>
      </div>

      {/* 3D MODEL INSPECTOR */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <ShowcaseViewer3D
            modelId={modelId}
            wireframe={wireframe}
            autoRotate={autoRotate}
            animState={animState}
            lighting={lighting}
          />
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="nx-card p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Box className="w-4 h-4 text-cyan-400" />
              Select 3D Demonstration
            </h2>
            <div className="space-y-2.5">
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModelId(m.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    modelId === m.id
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-slate-200 dark:border-white/10 hover:border-purple-500/40'
                  }`}
                >
                  <p className="text-xs font-mono text-purple-600 dark:text-cyan-300">{m.type}</p>
                  <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                    {m.name}
                  </p>
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeModel.desc}
            </p>
          </div>

          <div className="nx-card p-6 space-y-4">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Viewport &amp; Animation Controls
            </h3>

            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase text-slate-500">Animation State</p>
              <div className="grid grid-cols-3 gap-2">
                {(['idle', 'combat', 'hover'] as AnimationPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAnimState(preset)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold capitalize border transition-all ${
                      animState === preset
                        ? 'bg-purple-600 text-white border-purple-400'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase text-slate-500 flex items-center gap-1">
                <Sun className="w-3 h-3" /> Lighting Rig
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(['cyber', 'solar', 'moonlight'] as LightingPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLighting(preset)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold capitalize border transition-all ${
                      lighting === preset
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setWireframe((w) => !w)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                  wireframe
                    ? 'bg-purple-600 text-white border-purple-400'
                    : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Wireframe
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((a) => !a)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                  autoRotate
                    ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border-cyan-400/50'
                    : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" /> Auto-Orbit
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PLAYABLE BROWSER DEMONSTRATIONS */}
      <section className="space-y-6">
        <div className="space-y-2">
          <Badge variant="emerald">Browser-Playable Builds</Badge>
          <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Gamepad2 className="w-7 h-7 text-cyan-400" />
            Playable Prototype Demonstrations
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Test two lightweight browser-playable builds directly in your browser—illustrating our
            2D HTML5 Canvas physics loop and 3D WebGL interactive raycasting.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <NeonPulseMiniGame />
          <OrbitalNexusMiniGame />
        </div>
      </section>
    </div>
  );
};
