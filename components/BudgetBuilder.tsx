import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { GrantNarrative, BudgetData } from '../types';
import { generateBudgetFromNarrative } from '../services/geminiService';
import { DollarSign, PieChart, ArrowUpRight, Calculator } from 'lucide-react';

interface BudgetBuilderProps {
  narrative: GrantNarrative | null;
}

export const BudgetBuilder: React.FC<BudgetBuilderProps> = ({ narrative }) => {
  const [budget, setBudget] = useState<BudgetData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (narrative && !budget && !loading) {
      const init = async () => {
        setLoading(true);
        try {
          const data = await generateBudgetFromNarrative(narrative.programDesign);
          setBudget(data);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      init();
    }
  }, [narrative, budget, loading]);

  if (!narrative) {
    return (
        <div className="h-full flex flex-col items-center justify-center text-zinc-500">
            <Calculator className="w-16 h-16 mb-4 opacity-20" />
            <p>Complete the Narrative phase to generate a budget.</p>
        </div>
    );
  }

  if (loading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-amber-400">
              <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mb-4"></div>
              <p className="text-zinc-400">Inferring costs from Program Design...</p>
          </div>
      );
  }

  // Prepare Chart Data
  const chartData = budget ? [
    {
        name: 'Cost Breakdown',
        Personnel: budget.personnel.reduce((acc, item) => acc + item.amount, 0),
        Direct: budget.directCosts.reduce((acc, item) => acc + item.amount, 0),
        Indirect: budget.indirectTotal
    }
  ] : [];

  return (
    <div className="h-full flex flex-col bg-zinc-950 p-8 overflow-y-auto">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
        <DollarSign className="w-8 h-8 text-amber-500" />
        Budget Architect
      </h2>

      {budget && (
          <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                  <p className="text-sm text-zinc-400 mb-1">Total Project Cost</p>
                  <p className="text-3xl font-bold text-white">${budget.totalBudget.toLocaleString()}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                  <p className="text-sm text-zinc-400 mb-1">Admin Ratio</p>
                  <p className={`text-3xl font-bold ${budget.adminRatio > 20 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {budget.adminRatio}%
                  </p>
                  <p className="text-xs text-zinc-500 mt-2">Ideally under 10-15%</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                  <p className="text-sm text-zinc-400 mb-1">Indirect Rate</p>
                  <p className="text-3xl font-bold text-amber-400">{budget.indirectRate}%</p>
              </div>
          </div>
      )}

      <div className="flex gap-8 h-[500px]">
          {/* Left: Line Items */}
          <div className="w-1/2 space-y-6 overflow-y-auto custom-scrollbar pr-4">
            {budget && (
                <>
                    <div>
                        <h3 className="text-lg font-semibold text-blue-400 mb-3 border-b border-zinc-800 pb-2">Personnel</h3>
                        <ul className="space-y-3">
                            {budget.personnel.map((item, idx) => (
                                <li key={idx} className="flex justify-between text-sm">
                                    <span className="text-zinc-300">{item.description} <span className="text-zinc-500">({item.category})</span></span>
                                    <span className="font-mono text-white">${item.amount.toLocaleString()}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-purple-400 mb-3 border-b border-zinc-800 pb-2">Direct Costs</h3>
                        <ul className="space-y-3">
                            {budget.directCosts.map((item, idx) => (
                                <li key={idx} className="flex justify-between text-sm">
                                    <span className="text-zinc-300">{item.description} <span className="text-zinc-500">({item.category})</span></span>
                                    <span className="font-mono text-white">${item.amount.toLocaleString()}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                     <div>
                        <h3 className="text-lg font-semibold text-amber-400 mb-3 border-b border-zinc-800 pb-2">Indirect Costs</h3>
                         <div className="flex justify-between text-sm">
                            <span className="text-zinc-300">Facilities & Admin (F&A)</span>
                            <span className="font-mono text-white">${budget.indirectTotal.toLocaleString()}</span>
                        </div>
                    </div>
                </>
            )}
          </div>

          {/* Right: Visualization */}
          <div className="w-1/2 bg-zinc-900/50 rounded-xl p-6 border border-zinc-800">
            <h3 className="text-sm font-bold text-zinc-400 mb-6 uppercase tracking-wider flex items-center gap-2">
                <PieChart className="w-4 h-4" />
                Allocation Visualization
            </h3>
            <ResponsiveContainer width="100%" height="80%">
                <BarChart data={chartData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" hide />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                        cursor={{fill: 'transparent'}}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                    <Bar dataKey="Personnel" stackId="a" fill="#60a5fa" barSize={60} radius={[4, 0, 0, 4]} />
                    <Bar dataKey="Direct" stackId="a" fill="#c084fc" barSize={60} />
                    <Bar dataKey="Indirect" stackId="a" fill="#fbbf24" barSize={60} radius={[0, 4, 4, 0]} />
                </BarChart>
            </ResponsiveContainer>
            <div className="text-center text-xs text-zinc-500 mt-4">
                Visual representation of budget distribution for funder review.
            </div>
          </div>
      </div>
    </div>
  );
};