import React, { useState } from 'react';
import { GrantInputs, GrantStrategy } from '../types';
import { generateGrantStrategies } from '../services/geminiService';
import { ArrowRight, Target, Trophy, Building2, Sparkles, AlertCircle } from 'lucide-react';

interface GrantOutlinerProps {
  inputs: GrantInputs;
  setInputs: React.Dispatch<React.SetStateAction<GrantInputs>>;
  onStrategySelect: (strategy: GrantStrategy) => void;
}

export const GrantOutliner: React.FC<GrantOutlinerProps> = ({ inputs, setInputs, onStrategySelect }) => {
  const [loading, setLoading] = useState(false);
  const [strategies, setStrategies] = useState<GrantStrategy[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!inputs.orgMission || !inputs.nofoText) {
        setError("Mission and NOFO Text are required.");
        return;
    }
    setLoading(true);
    setError(null);
    try {
      const results = await generateGrantStrategies(inputs);
      setStrategies(results);
    } catch (err) {
      setError("Failed to generate strategies. Please check your inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof GrantInputs, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="flex h-full">
      {/* Left: Inputs */}
      <div className="w-1/2 p-8 overflow-y-auto border-r border-zinc-800 custom-scrollbar">
        <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Strategy Engine</h2>
            <p className="text-zinc-400">Ingest raw ideas and NOFO text to find the "Win Theme".</p>
        </div>

        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Organization Mission</label>
                <input 
                    type="text"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-zinc-600"
                    placeholder="e.g. To provide STEM education to rural youth..."
                    value={inputs.orgMission}
                    onChange={(e) => handleChange('orgMission', e.target.value)}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-2">Project Concept</label>
                    <input 
                        type="text"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="e.g. Mobile Robotics Bus"
                        value={inputs.projectConcept}
                        onChange={(e) => handleChange('projectConcept', e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-2">Funding Goal</label>
                    <input 
                        type="text"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="e.g. $50,000"
                        value={inputs.fundingGoal}
                        onChange={(e) => handleChange('fundingGoal', e.target.value)}
                    />
                </div>
            </div>

             <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Target Region</label>
                <input 
                    type="text"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Mississippi Delta"
                    value={inputs.targetRegion}
                    onChange={(e) => handleChange('targetRegion', e.target.value)}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2 flex justify-between">
                    <span>NOFO / RFP Text</span>
                    <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">Paste Full Text</span>
                </label>
                <textarea 
                    className="w-full h-64 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-zinc-300 font-mono focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    placeholder="Paste the full Notice of Funding Opportunity text here..."
                    value={inputs.nofoText}
                    onChange={(e) => handleChange('nofoText', e.target.value)}
                />
            </div>

            {error && (
                <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            <button 
                onClick={handleGenerate}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 text-white font-bold py-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
            >
                {loading ? (
                    <>
                        <Sparkles className="w-5 h-5 animate-spin" />
                        Analyzing NOFO...
                    </>
                ) : (
                    <>
                        <Target className="w-5 h-5" />
                        Generate Strategies
                    </>
                )}
            </button>
        </div>
      </div>

      {/* Right: Results */}
      <div className="w-1/2 bg-zinc-950 p-8 overflow-y-auto">
        <h3 className="text-xl font-semibold text-white mb-6">Strategic Analysis Results</h3>
        
        {strategies.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-600">
                <Target className="w-16 h-16 mb-4 opacity-20" />
                <p>Waiting for input to identify Win Themes...</p>
            </div>
        ) : (
            <div className="space-y-6">
                {strategies.map((strategy) => (
                    <div key={strategy.id} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-blue-500/50 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    strategy.winProbability === 'High' ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-800' : 
                                    strategy.winProbability === 'Medium' ? 'bg-amber-900/50 text-amber-400 border border-amber-800' :
                                    'bg-red-900/50 text-red-400 border border-red-800'
                                }`}>
                                    {strategy.winProbability} Win Prob
                                </span>
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
                                    {strategy.funderType}
                                </span>
                            </div>
                            <Trophy className="w-5 h-5 text-zinc-700 group-hover:text-blue-500 transition-colors" />
                        </div>
                        
                        <h4 className="text-lg font-bold text-white mb-2">{strategy.title}</h4>
                        <div className="mb-4">
                             <p className="text-blue-400 text-sm font-medium mb-1">Strategic Angle:</p>
                             <p className="text-zinc-300 text-sm italic">"{strategy.strategicAngle}"</p>
                        </div>
                        <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                            {strategy.reasoning}
                        </p>

                        <button 
                            onClick={() => onStrategySelect(strategy)}
                            className="w-full py-2 bg-zinc-800 hover:bg-blue-600 text-zinc-300 hover:text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            Select & Proceed to Writer
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};