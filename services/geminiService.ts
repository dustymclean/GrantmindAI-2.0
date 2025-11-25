import { GoogleGenAI, Type } from "@google/genai";
import { GrantInputs, GrantStrategy, GrantNarrative, BudgetData, AgencyType } from "../types";

// Initialize the Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Pillar 1: Strategy Engine ---
export const generateGrantStrategies = async (inputs: GrantInputs): Promise<GrantStrategy[]> => {
  const prompt = `
    You are an elite Grant Strategist. Analyze the following project inputs against the provided NOFO (Notice of Funding Opportunity) text.
    
    Organization Mission: ${inputs.orgMission}
    Project Concept: ${inputs.projectConcept}
    Funding Goal: ${inputs.fundingGoal}
    Target Region: ${inputs.targetRegion}
    
    --- NOFO TEXT START ---
    ${inputs.nofoText.substring(0, 20000)} 
    --- NOFO TEXT END ---

    Identify 3 distinct funding strategies or "angles" that maximize alignment.
    Return valid JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            funderType: { type: Type.STRING, enum: ['Federal', 'State', 'Foundation'] },
            winProbability: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            strategicAngle: { type: Type.STRING },
            reasoning: { type: Type.STRING }
          },
          required: ['id', 'title', 'funderType', 'winProbability', 'strategicAngle', 'reasoning']
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text);
  }
  throw new Error("Failed to generate strategies");
};

// --- Pillar 2: Narrative Architect ---
export const generateGrantNarrative = async (
  strategy: GrantStrategy, 
  inputs: GrantInputs
): Promise<GrantNarrative> => {
  // Using the Thinking model for deep reasoning on narrative structure
  const modelName = 'gemini-2.0-flash-thinking-exp-01-21'; 
  
  const prompt = `
    Act as a professional Proposal Writer. Write the core "Federal Four" sections for a grant proposal based on this strategy:
    
    Strategy: ${strategy.strategicAngle}
    Mission: ${inputs.orgMission}
    Concept: ${inputs.projectConcept}
    
    Structure the response as a JSON object containing these exact keys:
    1. executiveSummary (The Hook)
    2. statementOfNeed (The Gap - include placeholders for data)
    3. programDesign (The Methodology - step by step)
    4. evaluationPlan (The Proof - SMART goals)
    
    Tone: Professional, Persuasive, Agency-Aligned.
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          executiveSummary: { type: Type.STRING },
          statementOfNeed: { type: Type.STRING },
          programDesign: { type: Type.STRING },
          evaluationPlan: { type: Type.STRING }
        },
        required: ['executiveSummary', 'statementOfNeed', 'programDesign', 'evaluationPlan']
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text);
  }
  throw new Error("Failed to generate narrative");
};

export const runRedTeamReview = async (narrative: GrantNarrative): Promise<string> => {
  const prompt = `
    Act as a skeptical, grumpy Federal Reviewer. Critique the following proposal sections.
    Be harsh. Find weak budget justifications, vague goals, or lack of sustainability.
    
    Summary: ${narrative.executiveSummary}
    Need: ${narrative.statementOfNeed}
    Design: ${narrative.programDesign}
    Evaluation: ${narrative.evaluationPlan}
    
    Provide a bulleted list of specific weaknesses and how to fix them.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  return response.text || "No feedback generated.";
};

// --- Pillar 3: Compliance Officer ---
export const getAgencyInstruction = (agency: AgencyType): string => {
  switch (agency) {
    case 'DOD':
      return "You are a DoD Compliance Officer. Speak in terms of 'Mission Readiness', 'Warfighter Utility', and DFARS compliance. Focus on TRLs (Technology Readiness Levels).";
    case 'NSF':
      return "You are an NSF Program Officer. Focus strictly on 'Intellectual Merit' and 'Broader Impacts'. Ensure scientific rigor.";
    case 'NIH':
      return "You are an NIH Officer. Focus on 'Significance', 'Investigator', 'Innovation', 'Approach', and 'Environment'.";
    case 'GENERAL':
    default:
      return "You are a Federal Grants Compliance Officer. Enforce 2 CFR 200 (Uniform Guidance). advise on allowable costs and standard federal forms (SF-424).";
  }
};

// --- Pillar 4: Budget Builder ---
export const generateBudgetFromNarrative = async (programDesign: string, indirectRate: number = 10): Promise<BudgetData> => {
  const prompt = `
    Based on the following Program Design, infer the necessary budget line items.
    Program Design: "${programDesign}"
    
    Assume a standard indirect cost rate of ${indirectRate}%.
    
    Return a JSON object with:
    - personnel (Array of objects: category, description, amount)
    - directCosts (Array of objects: category, description, amount e.g. Equipment, Travel, Supplies)
    - indirectRate (number)
    - indirectTotal (calculated number)
    - totalBudget (calculated number)
    - adminRatio (number 0-100 representing % of budget capable of being classified as admin/indirect vs program)
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          personnel: { 
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                amount: { type: Type.NUMBER }
              }
            }
          },
          directCosts: { 
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                amount: { type: Type.NUMBER }
              }
            }
          },
          indirectRate: { type: Type.NUMBER },
          indirectTotal: { type: Type.NUMBER },
          totalBudget: { type: Type.NUMBER },
          adminRatio: { type: Type.NUMBER }
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text);
  }
  throw new Error("Failed to build budget");
};
