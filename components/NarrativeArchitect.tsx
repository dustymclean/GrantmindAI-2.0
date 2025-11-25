import React, { useState, useEffect } from 'react';
import { GrantStrategy, GrantInputs, GrantNarrative } from '../types';
import { generateGrantNarrative, runRedTeamReview } from '../services/geminiService';
import { FileText, PenTool, AlertTriangle, Printer, RefreshCw, Brain, CheckCircle2 } from 'lucide-react';

interface NarrativeArchitectProps {
  strategy: GrantStrategy | null;
  inputs: GrantInputs;
  onNarrativeUpdate: (narrative: GrantNarrative) => void;
}

export const NarrativeArchitect: React.FC<NarrativeArchitectProps> = ({ strategy, inputs, onNarrativeUpdate }) => {
  const [narrative, setNarrative] = useState<GrantNarrative | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<keyof GrantNarrative>('executiveSummary');
  const [redTeamLoading, setRedTeamLoading] = useState(false);

  const sections: { id: keyof GrantNarrative; label: string }[] = [
    { id: 'executiveSummary', label: 'Executive Summary' },
    { id: 'statementOfNeed', label: 'Statement of Need' },
    { id: 'programDesign', label: 'Program Design' },
    { id: 'evaluationPlan', label: 'Evaluation Plan' },
  ];

  // Auto-generate on mount if strategy exists and no narrative yet
  useEffect(() => {
    if (strategy && !narrative && !loading) {
      const init = async () => {
        setLoading(true);
        try {
          const result = await generateGrantNarrative(strategy, inputs);
          setNarrative(result);
          onNarrativeUpdate(result);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      init();
    }
  }, [strategy, narrative, loading, inputs, onNarrativeUpdate]);

  const handleRedTeam = async () => {
    if (!narrative) return;
    setRedTeamLoading(true);
    try {
        const feedback = await runRedTeamReview(narrative);
        const updated = { ...narrative, redTeamFeedback: feedback };
        setNarrative(updated);
        onNarrativeUpdate(updated);
    } catch (e) {
        console.error(e);
    } finally {
        setRedTeamLoading(false);
    }
  };

  if (!strategy) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
        <Brain className="w-16 h-16 mb-4 opacity-20" />
        <h2 className="text-xl font-semibold text-white mb-2">No Strategy Selected</h2>
        <p>Please define a strategy in the Outliner engine first.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-zinc-950">
        {/* Sidebar Section Selector */}
        <div className="w-64 border-r border-zinc-800 p-6 flex flex-col gap-2 bg-zinc-900/30">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">Document Sections</h3>
            {sections.map(s => (
                <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-between ${
                        activeSection === s.id 
                        ? 'bg-purple-900/30 text-purple-300 border border-purple-800' 
                        : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                    }`}
                >
                    {s.label}
                    {narrative && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                </button>
            ))}

            <div className="mt-8 pt-8 border-t border-zinc-800">
                <button
                    onClick={handleRedTeam}
                    disabled={redTeamLoading || !narrative}
                    className="w-full px-4 py-3 bg-red-900/20 border border-red-900/50 text-red-400 hover:bg-red-900/40 rounded-lg flex items-center justify-center gap-2 transition-all text-sm font-bold"
                >
                    {redTeamLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <AlertTriangle className="w-4 h-4" />}
                    Run Red Team Review
                </button>
            </div>
        </div>

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-zinc-950/80 backdrop-blur-sm">
                    <div className="flex items-center gap-3 text-purple-400 mb-4">
                        <Brain className="w-8 h-8 animate-pulse" />
                        <span className="text-xl font-mono">Gemini Thinking...</span>
                    </div>
                    <p className="text-zinc-500 text-sm">Reasoning through proposal structure and compliance alignment.</p>
                </div>
            ) : null}

            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                <div>
                    <h2 className="text-lg font-bold text-white">{sections.find(s => s.id === activeSection)?.label}</h2>
                    <p className="text-xs text-zinc-500">Strategy: {strategy.title}</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => window.print()}
                        className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg"
                        title="Print to PDF"
                    >
                        <Printer className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                {narrative ? (
                     <div className="max-w-3xl mx-auto">
                        <div className="prose prose-invert prose-zinc max-w-none">
                             <div className="whitespace-pre-wrap font-serif text-zinc-300 leading-loose">
                                {narrative[activeSection] || "Section content empty."}
                             </div>
                        </div>

                        {narrative.redTeamFeedback && (
                            <div className="mt-12 p-6 bg-red-950/30 border border-red-900 rounded-xl">
                                <h3 className="text-red-400 font-bold flex items-center gap-2 mb-4">
                                    <AlertTriangle className="w-5 h-5" />
                                    Red Team Feedback
                                </h3>
                                <div className="prose prose-invert prose-sm prose-red">
                                    <div className="whitespace-pre-wrap">{narrative.redTeamFeedback}</div>
                                </div>
                            </div>
                        )}
                     </div>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <p className="text-zinc-600">Generating your proposal...</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};