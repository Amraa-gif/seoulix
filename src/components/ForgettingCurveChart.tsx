'use client';

import { useState } from 'react';
import { Brain, Info } from 'lucide-react';
import { SRS_STAGES } from '@/lib/srs';
import { WordProgress } from '@/types';

interface ForgettingCurveChartProps {
  progressMap: Record<string, WordProgress>;
}

// Y тэнхлэг: 100% = y:58, 90% = y:103, 80% = y:148, 70% = y:193, 60% = y:238
const STAGES_GEOMETRY = [
  { stage: 1, x: 185, dropY: 148, label: '1 хоног', shortDay: '1' },
  { stage: 2, x: 315, dropY: 148, label: '3 хоног', shortDay: '3' },
  { stage: 3, x: 455, dropY: 148, label: '7 хоног', shortDay: '7' },
  { stage: 4, x: 600, dropY: 128, label: '14 хоног', shortDay: '14' },
  { stage: 5, x: 745, dropY: 103, label: '30 хоног', shortDay: '30' },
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
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              МАРТАЛТЫН МУРУЙ <span className="text-sky-300 font-semibold">(H. Ebbinghaus)</span>
            </h2>
            <p className="text-sm text-slate-300 mt-0.5">
              Давталт хийх бүрд санах ой 100% руу сэргэж, мартагдах хурд нь удааширна.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-2 text-teal-300 font-semibold">
            <span className="w-4 h-1 rounded-full bg-teal-400" /> Давтсан үед (сэргэнэ)
          </span>
          <span className="inline-flex items-center gap-2 text-slate-400 font-medium">
            <span className="w-4 h-1 rounded-full bg-slate-500" /> Давтахгүй бол (мартагдана)
          </span>
        </div>
      </div>

      {/* Ebbinghaus Curve SVG matching the reference diagram */}
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 850 295" className="w-full min-w-[680px] h-auto select-none">
          <defs>
            <marker
              id="orangeArrow"
              markerWidth="8"
              markerHeight="8"
              refX="4"
              refY="4"
              orient="auto"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#f59e0b" />
            </marker>
          </defs>

          {/* Top Annotations: "Анх сурсан" & "ДАВТСАН" */}
          <text
            x="92"
            y="22"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="13"
            fontWeight="bold"
          >
            Анх сурсан
          </text>
          <line
            x1="92"
            y1="28"
            x2="92"
            y2="48"
            stroke="#f59e0b"
            strokeWidth="2"
            markerEnd="url(#orangeArrow)"
          />

          <text
            x="465"
            y="18"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="14"
            fontWeight="extrabold"
            letterSpacing="1"
          >
            ДАВТСАН
          </text>
          {/* Horizontal orange bracket connecting review points */}
          <line x1="185" y1="28" x2="745" y2="28" stroke="#f59e0b" strokeWidth="1.8" />
          {STAGES_GEOMETRY.map((st) => (
            <line
              key={`arrow-${st.stage}`}
              x1={st.x}
              y1="28"
              x2={st.x}
              y2="48"
              stroke="#f59e0b"
              strokeWidth="1.8"
              markerEnd="url(#orangeArrow)"
            />
          ))}

          {/* Y-Axis Label */}
          <text
            x="18"
            y="148"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="13"
            fontWeight="bold"
            transform="rotate(-90, 18, 148)"
          >
            Санах хувь (%)
          </text>

          {/* Fine Grid & Y-Axis Ticks (100%, 90%, 80%, 70%, 60%) */}
          {[
            { y: 58, label: '100%' },
            { y: 103, label: '90%' },
            { y: 148, label: '80%' },
            { y: 193, label: '70%' },
            { y: 238, label: '60%' },
          ].map((row) => (
            <g key={row.label}>
              <line
                x1="92"
                y1={row.y}
                x2="815"
                y2={row.y}
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="1"
              />
              <text
                x="82"
                y={row.y + 4}
                textAnchor="end"
                fill="#cbd5e1"
                fontSize="12"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {row.label}
              </text>
            </g>
          ))}

          {/* Vertical Grid Lines at Stage Positions */}
          {[92, ...STAGES_GEOMETRY.map((s) => s.x), 815].map((vx, i) => (
            <line
              key={`vg-${i}`}
              x1={vx}
              y1="58"
              x2={vx}
              y2="238"
              stroke="rgba(148, 163, 184, 0.12)"
              strokeWidth="1"
            />
          ))}

          {/* Main Left & Bottom Axes */}
          <line x1="92" y1="54" x2="92" y2="242" stroke="#94a3b8" strokeWidth="2" />
          <line x1="88" y1="238" x2="820" y2="238" stroke="#94a3b8" strokeWidth="2" />

          {/* Faint Gray Unreviewed Decay Branches (if you DON'T review) */}
          <path
            d="M 185 148 Q 230 198, 315 238"
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            opacity="0.65"
          />
          <path
            d="M 315 148 Q 395 196, 515 238"
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            opacity="0.65"
          />
          <path
            d="M 455 148 Q 565 186, 710 222"
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            opacity="0.65"
          />
          <path
            d="M 600 128 Q 700 162, 815 188"
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            opacity="0.65"
          />

          {/* Vertical Dashed Teal Recovery Lines (Jumping back to 100% upon review) */}
          {STAGES_GEOMETRY.map((st) => (
            <line
              key={`dash-${st.stage}`}
              x1={st.x}
              y1="58"
              x2={st.x}
              y2={st.dropY}
              stroke="#2dd4bf"
              strokeWidth="2.2"
              strokeDasharray="4 4"
            />
          ))}

          {/* Active Teal Ebbinghaus Curves (Progressive Flattening after each review) */}
          {/* 0 -> Day 1 */}
          <path
            d="M 92 58 Q 122 115, 185 148"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Day 1 -> Day 3 */}
          <path
            d="M 185 58 Q 235 112, 315 148"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Day 3 -> Day 7 */}
          <path
            d="M 315 58 Q 375 110, 455 148"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Day 7 -> Day 14 */}
          <path
            d="M 455 58 Q 520 98, 600 128"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Day 14 -> Day 30 */}
          <path
            d="M 600 58 Q 670 84, 745 103"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Day 30+ Long-term retention tail */}
          <path
            d="M 745 58 Q 780 68, 815 76"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Interactive Stage Nodes & Word Count Badges */}
          {STAGES_GEOMETRY.map((st) => {
            const isSelected = selectedStage === st.stage;
            const count = stageCounts[st.stage] ?? 0;
            return (
              <g
                key={st.stage}
                onClick={() => setSelectedStage(st.stage)}
                className="cursor-pointer"
              >
                <circle
                  cx={st.x}
                  cy="58"
                  r={isSelected ? 7.5 : 5.5}
                  fill={isSelected ? '#f59e0b' : '#2dd4bf'}
                  stroke="#0b0f17"
                  strokeWidth="2.5"
                />

                {/* Word count pill */}
                <g transform={`translate(${st.x - 24}, 68)`}>
                  <rect
                    width="48"
                    height="20"
                    rx="6"
                    fill={isSelected ? '#0284c7' : '#1e293b'}
                    stroke={isSelected ? '#7dd3fc' : '#334155'}
                  />
                  <text
                    x="24"
                    y="14"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {count} үг
                  </text>
                </g>

                {/* X-axis tick label */}
                <text
                  x={st.x}
                  y="258"
                  textAnchor="middle"
                  fill={isSelected ? '#7dd3fc' : '#cbd5e1'}
                  fontSize="12"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                >
                  {st.label}
                </text>
              </g>
            );
          })}

          <text x="92" y="258" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">
            0
          </text>

          {/* X-Axis Bottom Title */}
          <text
            x="455"
            y="283"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="13"
            fontWeight="bold"
          >
            Санах хугацаа (өдөр)
          </text>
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
        <div className="text-sm font-mono bg-[#0b0f17] border border-slate-800 px-3.5 py-2 rounded-xl text-teal-300 shrink-0">
          Сэргээгдэх түвшин: 100%
        </div>
      </div>
    </div>
  );
}