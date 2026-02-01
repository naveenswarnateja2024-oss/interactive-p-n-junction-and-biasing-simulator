
import React from 'react';
import { DIODE_PARAMS, PHYSICAL_CONSTANTS } from '../constants';
import { SemiconductorMaterial } from '../types';

interface Props {
  voltage: number;
  material: SemiconductorMaterial;
}

export const DiodeVisualizer: React.FC<Props> = ({ voltage, material }) => {
  const config = DIODE_PARAMS[material];
  
  // Normalized depletion width: 
  // Max width in reverse, min width in forward (but doesn't vanish entirely easily)
  // V_effective = Vb - V
  const baseWidth = 40;
  const effectiveBarrier = Math.max(0.1, config.Vb - voltage);
  const depletionWidth = Math.sqrt(effectiveBarrier) * 60;
  
  const isForward = voltage > 0;
  const isReverse = voltage < 0;

  return (
    <div className="relative w-full aspect-video bg-white rounded-xl border border-slate-200 shadow-inner overflow-hidden flex items-center justify-center p-8">
      <svg viewBox="0 0 800 400" className="w-full h-full drop-shadow-lg">
        {/* Terminals */}
        <line x1="50" y1="200" x2="150" y2="200" stroke="#475569" strokeWidth="6" />
        <line x1="650" y1="200" x2="750" y2="200" stroke="#475569" strokeWidth="6" />
        
        {/* Labels for terminals */}
        <text x="30" y="210" className="text-2xl font-bold" fill="#475569">
          {voltage >= 0 ? '+' : '-'}
        </text>
        <text x="760" y="210" className="text-2xl font-bold" fill="#475569">
          {voltage >= 0 ? '-' : '+'}
        </text>

        {/* P-Region */}
        <rect x="150" y="100" width="250" height="200" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" rx="4" />
        <text x="170" y="130" fill="#ef4444" className="font-bold">P-TYPE</text>
        
        {/* N-Region */}
        <rect x="400" y="100" width="250" height="200" fill="#dcfce7" stroke="#22c55e" strokeWidth="2" rx="4" />
        <text x="580" y="130" fill="#22c55e" className="font-bold">N-TYPE</text>

        {/* Depletion Region Masking */}
        <rect 
          x={400 - depletionWidth / 2} 
          y="100" 
          width={depletionWidth} 
          height="200" 
          fill="#cbd5e1" 
          fillOpacity="0.8"
          className="transition-all duration-300 ease-in-out"
        />
        <text 
          x={400} 
          y={330} 
          textAnchor="middle" 
          fill="#64748b" 
          className="text-sm font-medium transition-all duration-300"
          style={{ opacity: depletionWidth > 10 ? 1 : 0 }}
        >
          Depletion Region (Width: {Math.round(depletionWidth)}μm)
        </text>

        {/* Holes and Electrons Animation */}
        <HolesAndElectrons 
          isForward={isForward} 
          isReverse={isReverse} 
          voltage={voltage} 
          depletionWidth={depletionWidth} 
        />

        {/* Junction Line */}
        <line x1="400" y1="100" x2="400" y2="300" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />
      </svg>
      
      <div className="absolute top-4 left-4 bg-slate-800 text-white px-3 py-1 rounded-full text-xs font-mono">
        Status: {voltage === 0 ? 'Equilibrium' : voltage > 0 ? 'Forward Bias' : 'Reverse Bias'}
      </div>
    </div>
  );
};

const HolesAndElectrons: React.FC<{ isForward: boolean; isReverse: boolean; voltage: number; depletionWidth: number }> = ({ 
  isForward, isReverse, voltage, depletionWidth 
}) => {
  // Simple simulation of carriers
  const count = 10;
  const opacity = Math.abs(voltage) > 0.1 ? 1 : 0.5;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const y = 120 + (i * 18);
        const xOffsetHole = isForward ? (Math.sin(Date.now() / 200 + i) * 10 + 20) : isReverse ? -20 : 0;
        const xOffsetElec = isForward ? -(Math.sin(Date.now() / 200 + i) * 10 + 20) : isReverse ? 20 : 0;

        return (
          <g key={i} style={{ opacity }}>
            {/* Hole (+ Charge) in P side */}
            <circle 
              cx={200 + (isForward ? 150 - depletionWidth / 2 : isReverse ? -20 : 0)} 
              cy={y} 
              r="6" 
              fill="#ef4444" 
            />
            {/* Electron (- Charge) in N side */}
            <circle 
              cx={600 + (isForward ? -150 + depletionWidth / 2 : isReverse ? 20 : 0)} 
              cy={y} 
              r="5" 
              fill="#22c55e" 
            />
          </g>
        );
      })}
    </>
  );
};
