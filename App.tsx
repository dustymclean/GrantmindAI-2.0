import React, { useState } from 'react';
import { Navigation } from './components/Navigation';
import { GrantOutliner } from './components/GrantOutliner';
import { NarrativeArchitect } from './components/NarrativeArchitect';
import { ComplianceOfficer } from './components/ComplianceOfficer';
import { BudgetBuilder } from './components/BudgetBuilder';
import { ViewState, GrantInputs, GrantStrategy, GrantNarrative, AgencyType } from './types';

const App: React.FC = () => {
  // State
  const [currentView, setCurrentView] = useState<ViewState>('OUTLINER');
  const [agency, setAgency] = useState<AgencyType>('GENERAL');
  
  // Data Store
  const [inputs, setInputs] = useState<GrantInputs>({
    orgMission: '',
    projectConcept: '',
    fundingGoal: '',
    targetRegion: '',
    nofoText: ''
  });
  
  const [selectedStrategy, setSelectedStrategy] = useState<GrantStrategy | null>(null);
  const [generatedNarrative, setGeneratedNarrative] = useState<GrantNarrative | null>(null);

  // Handlers
  const handleStrategySelect = (strategy: GrantStrategy) => {
    setSelectedStrategy(strategy);
    setCurrentView('WRITER');
  };

  const handleNarrativeUpdate = (narrative: GrantNarrative) => {
    setGeneratedNarrative(narrative);
  };

  // Render Logic
  const renderContent = () => {
    switch (currentView) {
      case 'OUTLINER':
        return (
            <GrantOutliner 
                inputs={inputs} 
                setInputs={setInputs} 
                onStrategySelect={handleStrategySelect} 
            />
        );
      case 'WRITER':
        return (
            <NarrativeArchitect 
                strategy={selectedStrategy} 
                inputs={inputs}
                onNarrativeUpdate={handleNarrativeUpdate}
            />
        );
      case 'COMPLIANCE':
        return (
            <ComplianceOfficer 
                currentAgency={agency} 
                setAgency={setAgency} 
            />
        );
      case 'DASHBOARD':
        return (
            <BudgetBuilder 
                narrative={generatedNarrative} 
            />
        );
      default:
        return <div className="text-white p-10">View Not Found</div>;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-500/30">
      <Navigation currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 h-full overflow-hidden relative">
        {/* Top Bar Background Effect */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none" />
        
        {renderContent()}
      </main>
    </div>
  );
};

export default App;