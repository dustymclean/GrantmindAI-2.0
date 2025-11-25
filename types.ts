export type ViewState = 'OUTLINER' | 'WRITER' | 'COMPLIANCE' | 'DASHBOARD';
export type AgencyType = 'GENERAL' | 'DOD' | 'NSF' | 'NIH';

export interface GrantInputs {
  orgMission: string;
  projectConcept: string;
  fundingGoal: string;
  targetRegion: string;
  nofoText: string;
}

export interface GrantStrategy {
  id: string;
  title: string;
  funderType: 'Federal' | 'State' | 'Foundation';
  winProbability: 'High' | 'Medium' | 'Low';
  strategicAngle: string;
  reasoning: string;
}

export interface GrantNarrative {
  executiveSummary: string;
  statementOfNeed: string;
  programDesign: string;
  evaluationPlan: string;
  redTeamFeedback?: string;
}

export interface BudgetLineItem {
  category: string;
  description: string;
  amount: number;
}

export interface BudgetData {
  personnel: BudgetLineItem[];
  directCosts: BudgetLineItem[];
  indirectRate: number;
  indirectTotal: number;
  totalBudget: number;
  adminRatio: number; // 0-100
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
