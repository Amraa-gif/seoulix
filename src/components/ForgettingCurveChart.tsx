'use client';

import { useState } from 'react';
import { Brain, Info } from 'lucide-react';
import { SRS_STAGES } from '@/lib/srs';
import { WordProgress } from '@/types';

interface ForgettingCurveChartProps {
  progressMap: Record<string, WordProgress>;
}

const NODE_COORDS = [
  { stage: 0, x: 70, yWithout: 36, yWith: 36, label: 'Эхлэл' },
  { stage: 1, x: 185, yWithout: 162, yWith: 46, label: '1 хоног' },
  { stage: 2, x: 305, yWithout: 182, yWith: 48, label: '3 хоног' },
  { stage: 3, x: 425, yWithout: 192, yWith: 50, label: '7 хоног' },
  { stage: 4, x: 545, yWithout: 199, yWith: 47, label: '14 хоног' },
  { stage: 5, x: 665, yWithout: 205, yWith: 42, label: '30 хоног' },
  { stage: 6, x: 785, yWithout: 210, yWith: 38, label: '60+ хоног' },
];

export function ForgettingCurveChart({ progressMap }: ForgettingCurveChartProps) {
  const [selectedStage, setSelectedStage] = useState<number>(1);
  const progressValues = Object.values(progressMap);

  const stageCounts: Record<number, number> = {};
  for (let s = 1; s <= 6; s++) {
    stageCounts[s] = progressValues.filter((p) => p.stage === s).length;
  }

  const activeInfo = SRS_STAGES[selectedStage] ?? SRS_STAGES[1];

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-400 shrink-0">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Эббингаузын Марталтын Муруй ба Давталтын Систем
            </h2>
            <p className="text-sm text-slate-300 mt-0.5">
              Цэгүүд дээр дарж шат тус бүрд хэдэн үг тань бат бөх хадгалагдаж байгааг хараарай.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-2 text-emerald-300 font-medium">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-400" /> Давталт хийсэн (95%+)
          </span>
          <span className="inline-flex items-center gap-2 text-rose-300 font-medium">
            <span className="w-3.5 h-3.5 rounded-full bg-rose-400/80" /> Давтахгүй бол мартагдана
          </span>
        </div>
      </div>

      {/* SVG Forgetting Curve */}
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 840 255" className="w-full min-w-[640px] h-auto select-none">
          <defs>
            <linearGradient id="emeraldGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[
            { y: 36, pct: '100%' },
            { y: 84, pct: '75%' },
            { y: 132, pct: '50%' },
            { y: 180, pct: '25%' },
            { y: 220, pct: '0%' },
          ].map((row) => (
            <g key={row.pct}>
              <line
                x1="60"
                y1={row.y}
                x2="805"
                y2={row.y}
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray="4 4"
              />
              <text x="14" y={row.y + 4} fill="#94a3b8" fontSize="13" fontFamily="monospace">
                {row.pct}
              </text>
            </g>
          ))}

          {/* Red/Rose Unreviewed Decay Curve */}
          <path
            d="M 70 36 C 110 130, 145 155, 185 162 C 235 173, 270 179, 305 182 C 360 187, 390 190, 425 192 C 500 197, 620 204, 785 210"
            fill="none"
            stroke="#fb7185"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            opacity="0.75"
          />

          {/* Sawtooth Ebbinghaus Memory Reinforcement Saw-Waves */}
          <path
            d="M 70 36 Q 125 105, 185 46 Q 245 96, 305 48 Q 365 88, 425 50 Q 485 80, 545 47 Q 605 70, 665 42 Q 725 58, 785 38 L 785 220 L 70 220 Z"
            fill="url(#emeraldGlow)"
          />
          <path
            d="M 70 36 Q 125 105, 185 46 Q 245 96, 305 48 Q 365 88, 425 50 Q 485 80, 545 47 Q 605 70, 665 42 Q 725 58, 785 38"
            fill="none"
            stroke="#34d399"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Interactive Stage Nodes */}
          {NODE_COORDS.map((node) => {
            const isSelected = selectedStage === node.stage;
            const count = node.stage === 0 ? null : stageCounts[node.stage] ?? 0;
            return (
              <g
                key={node.stage}
                onClick={() => node.stage > 0 && setSelectedStage(node.stage)}
                className={node.stage > 0 ? 'cursor-pointer' : ''}
              >
                <line
                  x1={node.x}
                  y1={node.yWith}
                  x2={node.x}
                  y2="220"
                  stroke={isSelected ? 'rgba(56,189,248,0.45)' : 'rgba(148,163,184,0.12)'}
                  strokeWidth={isSelected ? '2' : '1'}
                />

                <circle
                  cx={node.x}
                  cy={node.yWith}
                  r={isSelected ? 10 : 7}
                  fill={node.stage === 0 ? '#38bdf8' : isSelected ? '#38bdf8' : '#10b981'}
                  stroke="#0b0f17"
                  strokeWidth="3"
                />

                {count !== null && (
                  <g transform={`translate(${node.x - 22}, ${node.yWith - 31})`}>
                    <rect
                      width="44"
                      height="21"
                      rx="6"
                      fill={isSelected ? '#0284c7' : '#1e293b'}
                      stroke={isSelected ? '#7dd3fc' : '#334155'}
                    />
                    <text
                      x="22"
                      y="14"
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="12"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {count} үг
                    </text>
                  </g>
                )}

                <text
                  x={node.x}
                  y="243"
                  textAnchor="middle"
                  fill={isSelected ? '#7dd3fc' : '#cbd5e1'}
                  fontSize="13"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Stage Explanation Bar */}
      <div className="rounded-2xl border border-sky-500/25 bg-sky-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-base font-bold text-white">
              Шат {activeInfo.stage}: {activeInfo.label} дараах давталт —{' '}
              <span className="text-sky-300">{stageCounts[activeInfo.stage] ?? 0} үг байна</span>
            </p>
            <p className="text-sm text-slate-300 mt-0.5">{activeInfo.description}</p>
          </div>
        </div>
        <div className="text-sm font-mono bg-[#0b0f17] border border-slate-800 px-3.5 py-2 rounded-xl text-emerald-300 shrink-0">
          Санах магадлал: {activeInfo.retentionWithReview}%
        </div>
      </div>
    </div>
  );
}