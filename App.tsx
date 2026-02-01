
import React, { useState } from 'react';
import { 
  Zap, 
  Settings, 
  BarChart3, 
  BookOpen, 
  MessageSquare,
  Thermometer,
  Info,
  ChevronRight,
  RefreshCw,
  Video
} from 'lucide-react';
import { DiodeVisualizer } from './components/DiodeVisualizer';
import { GraphView } from './components/GraphView';
import { ChatTutor } from './components/ChatTutor';
import { VideoGenerator } from './components/VideoGenerator';
import { DIODE_PARAMS } from './constants';
import { SemiconductorMaterial } from './types';

const App: React.FC = () => {
  const [voltage, setVoltage] = useState(0);
  const [material, setMaterial] = useState<SemiconductorMaterial>('Silicon');
  const [activeTab, setActiveTab] = useState<'theory' | 'simulation' | 'qa' | 'video'>('simulation');

  const handleReset = () => {
    setVoltage(0);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Zap size={20} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">PN-Lab <span className="text-blue-600">v1.0</span></h1>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            <TabButton active={activeTab === 'theory'} onClick={() => setActiveTab('theory')} icon={<BookOpen size={18}/>} label="Theory" />
            <TabButton active={activeTab === 'simulation'} onClick={() => setActiveTab('simulation')} icon={<BarChart3 size={18}/>} label="Simulator" />
            <TabButton active={activeTab === 'qa'} onClick={() => setActiveTab('qa')} icon={<MessageSquare size={18}/>} label="AI Tutor" />
            <TabButton active={activeTab === 'video'} onClick={() => setActiveTab('video')} icon={<Video size={18}/>} label="Video Gen" />
          </nav>
          <div className="flex items-center gap-4">
             <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full hidden sm:block">
              Phys-Lab Interactive
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - Controls & Settings */}
        <aside className="lg:col-span-3 space-y-6">
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <Settings size={18} className="text-blue-600" /> Control Panel
              </h2>
              <button onClick={handleReset} className="text-slate-400 hover:text-blue-600 transition-colors">
                <RefreshCw size={16} />
              </button>
            </div>

            {/* Voltage Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Applied Voltage (V)</label>
                <span className={`text-2xl font-mono font-bold ${voltage > 0 ? 'text-blue-600' : voltage < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                  {voltage.toFixed(2)}V
                </span>
              </div>
              <input 
                type="range" 
                min="-5" 
                max="1" 
                step="0.01" 
                value={voltage}
                onChange={(e) => setVoltage(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                <span>-5V (Reverse)</span>
                <span>0V</span>
                <span>1V (Forward)</span>
              </div>
            </div>

            {/* Material Selector */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Material</label>
              <div className="grid grid-cols-1 gap-2">
                {Object.keys(DIODE_PARAMS).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMaterial(m as SemiconductorMaterial)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      material === m 
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm' 
                        : 'border-slate-100 hover:border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="font-medium">{m}</span>
                    <span className="text-[10px] font-mono opacity-60">
                      V<sub>c</sub> ≈ {DIODE_PARAMS[m as SemiconductorMaterial].cutIn}V
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Physical Status */}
            <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-100">
               <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 flex items-center gap-1"><Thermometer size={14}/> Temperature</span>
                  <span className="font-medium text-slate-700">300 K</span>
               </div>
               <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 flex items-center gap-1"><Info size={14}/> Effective Barrier</span>
                  <span className="font-medium text-slate-700">
                    {Math.max(0, DIODE_PARAMS[material].Vb - voltage).toFixed(2)} V
                  </span>
               </div>
            </div>
          </section>

          {/* Quick Facts */}
          <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-200">
            <h3 className="font-bold mb-2 flex items-center gap-2">Did you know?</h3>
            <p className="text-sm text-blue-100 leading-relaxed">
              In forward bias, the barrier potential is reduced by the applied voltage, allowing majority charge carriers to cross the junction easily.
            </p>
          </div>
        </aside>

        {/* Center/Right Column - Active View */}
        <div className="lg:col-span-9 space-y-8">
          {activeTab === 'simulation' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <DiodeVisualizer voltage={voltage} material={material} />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <GraphView material={material} currentVoltage={voltage} />
                <TheoryQuickOverview voltage={voltage} material={material} />
              </div>
            </div>
          )}

          {activeTab === 'theory' && <TheoryContent />}
          
          {activeTab === 'qa' && <ChatTutor />}

          {activeTab === 'video' && <VideoGenerator />}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; 2024 Phys-Lab Interactive. Designed for Semiconductor Seminar.
        </div>
      </footer>
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ 
  active, onClick, icon, label 
}) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
      active 
        ? 'bg-blue-50 text-blue-600' 
        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
    }`}
  >
    {icon}
    {label}
  </button>
);

const TheoryQuickOverview: React.FC<{ voltage: number; material: SemiconductorMaterial }> = ({ voltage, material }) => {
  const isForward = voltage > 0;
  const isReverse = voltage < 0;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <h3 className="font-bold text-slate-800 mb-4">Physics Analysis</h3>
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Effective Barrier Potential</h4>
          <p className="equation-font text-lg text-slate-700">
            V<sub>effective</sub> = V<sub>b</sub> {voltage >= 0 ? '-' : '+'} |V|
          </p>
          <p className="text-sm text-slate-500 mt-2">
            {isForward 
              ? "Applied field opposes internal field, reducing barrier height." 
              : isReverse 
                ? "Applied field supports internal field, increasing barrier height." 
                : "System is in thermal equilibrium."
            }
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Current Status</h4>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full animate-pulse ${isForward && voltage > DIODE_PARAMS[material].cutIn ? 'bg-green-500' : 'bg-slate-300'}`} />
            <span className="font-medium text-slate-700">
              {isForward 
                ? (voltage > DIODE_PARAMS[material].cutIn ? "Strong Conduction" : "Below Cut-in Threshold") 
                : isReverse 
                  ? "Saturation Leakage" 
                  : "Zero Net Current"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const TheoryContent: React.FC = () => (
  <div className="bg-white p-8 md:p-12 rounded-2xl border border-slate-200 shadow-sm max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
    <div className="prose prose-slate max-w-none">
      <h1 className="text-3xl font-extrabold text-slate-900 border-b pb-4 mb-8">Physics of p-n Junctions</h1>
      
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-blue-600 flex items-center gap-2"><ChevronRight size={20}/> Introduction</h2>
        <p className="text-slate-600 leading-relaxed">
          A p–n junction diode is formed when a p-type semiconductor (rich in holes) is joined with an n-type semiconductor (rich in electrons). Due to the diffusion of majority charge carriers across the junction, a <strong>depletion region</strong> is formed, which is devoid of free charge carriers.
        </p>
        <div className="bg-slate-50 p-4 rounded-lg italic text-slate-500 border-l-4 border-blue-500">
          "The depletion region develops an internal electric field and a built-in potential barrier (V<sub>b</sub>) that opposes further diffusion."
        </div>
      </section>

      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-bold text-blue-600 flex items-center gap-2"><ChevronRight size={20}/> Forward Biasing</h2>
        <p className="text-slate-600 leading-relaxed">
          Connected when: <strong>P-side to Positive</strong> and <strong>N-side to Negative</strong>.
        </p>
        <ul className="list-disc list-inside text-slate-600 space-y-2">
          <li>External field opposes the internal field.</li>
          <li>Width of depletion region <strong>decreases</strong>.</li>
          <li>Barrier potential is reduced: <span className="equation-font">V<sub>eff</sub> = V<sub>b</sub> - V</span></li>
          <li>Allows majority carriers to cross, resulting in large <strong>forward current</strong>.</li>
        </ul>
      </section>

      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-bold text-blue-600 flex items-center gap-2"><ChevronRight size={20}/> Reverse Biasing</h2>
        <p className="text-slate-600 leading-relaxed">
          Connected when: <strong>P-side to Negative</strong> and <strong>N-side to Positive</strong>.
        </p>
        <ul className="list-disc list-inside text-slate-600 space-y-2">
          <li>External field supports the internal field.</li>
          <li>Width of depletion region <strong>increases</strong>.</li>
          <li>Offers very high resistance.</li>
          <li>Current is limited to tiny <strong>reverse saturation current (I<sub>0</sub>)</strong> due to minority carriers.</li>
        </ul>
      </section>

      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-bold text-blue-600 flex items-center gap-2"><ChevronRight size={20}/> The Diode Equation</h2>
        <div className="bg-slate-900 text-white p-6 rounded-xl text-center shadow-xl">
          <p className="text-2xl equation-font mb-2">I = I<sub>0</sub> ( e<sup>qV / kT</sup> - 1 )</p>
          <p className="text-xs text-slate-400">Fundamental Shockley Diode Equation</p>
        </div>
      </section>
    </div>
  </div>
);

export default App;
