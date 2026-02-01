
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Label } from 'recharts';
import { DIODE_PARAMS, PHYSICAL_CONSTANTS } from '../constants';
import { SemiconductorMaterial } from '../types';

interface Props {
  material: SemiconductorMaterial;
  currentVoltage: number;
}

export const GraphView: React.FC<Props> = ({ material, currentVoltage }) => {
  const config = DIODE_PARAMS[material];
  
  const data = useMemo(() => {
    const points = [];
    const { q, k, T_room } = PHYSICAL_CONSTANTS;
    const Vt = (k * T_room) / q; // Thermal voltage ~26mV

    // Generate points from -5V to +1V
    for (let v = -5; v <= 1; v += 0.05) {
      // Diode current equation: I = I0 * (exp(V/Vt) - 1)
      let current = config.I0 * (Math.exp(v / Vt) - 1);
      
      // Breakdown simulation (very simple)
      if (v < -4.5) {
        current = -10; // Rapid negative rise
      }

      points.push({
        voltage: parseFloat(v.toFixed(2)),
        current: current * 1000, // Convert to mA
      });
    }
    return points;
  }, [material]);

  const currentI = useMemo(() => {
    const { q, k, T_room } = PHYSICAL_CONSTANTS;
    const Vt = (k * T_room) / q;
    const iVal = config.I0 * (Math.exp(currentVoltage / Vt) - 1);
    return iVal * 1000;
  }, [currentVoltage, material]);

  return (
    <div className="w-full h-[400px] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-center font-semibold text-slate-700 mb-4">V-I Characteristics ({material})</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="voltage" 
            type="number" 
            domain={[-5, 1]} 
            stroke="#64748b" 
            label={{ value: 'Voltage (V)', position: 'bottom', offset: 0 }}
          />
          <YAxis 
            stroke="#64748b" 
            domain={[-2, 10]}
            label={{ value: 'Current (mA)', angle: -90, position: 'left' }}
          />
          <Tooltip 
            formatter={(value: number) => [value.toFixed(4) + " mA", "Current"]}
            labelFormatter={(label) => label + " V"}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <ReferenceLine y={0} stroke="#94a3b8" />
          <ReferenceLine x={0} stroke="#94a3b8" />
          
          {/* Working Point Indicator */}
          <ReferenceLine x={currentVoltage} stroke="#ef4444" strokeDasharray="3 3" />
          <ReferenceLine y={currentI} stroke="#ef4444" strokeDasharray="3 3" />

          <Line 
            type="monotone" 
            dataKey="current" 
            stroke={config.color} 
            strokeWidth={3} 
            dot={false}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
