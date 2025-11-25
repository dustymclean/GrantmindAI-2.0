import React, { useState, useRef, useEffect } from 'react';
import { AgencyType, ChatMessage } from '../types';
import { GoogleGenAI } from "@google/genai";
import { getAgencyInstruction } from '../services/geminiService';
import { Send, Bot, User, Shield, ChevronDown } from 'lucide-react';

interface ComplianceOfficerProps {
  currentAgency: AgencyType;
  setAgency: (agency: AgencyType) => void;
}

export const ComplianceOfficer: React.FC<ComplianceOfficerProps> = ({ currentAgency, setAgency }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: `I am your Compliance Officer for ${currentAgency}. How can I assist with regulations today?`,
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const agencies: AgencyType[] = ['GENERAL', 'DOD', 'NSF', 'NIH'];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Reset chat when agency changes
  useEffect(() => {
    setMessages([{
        id: `welcome-${Date.now()}`,
        role: 'model',
        content: `Mode switched to ${currentAgency}. I am initialized with specific ${currentAgency} regulatory knowledge. How can I help?`,
        timestamp: Date.now()
    }]);
  }, [currentAgency]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
        // Direct API call for chat to maintain context within this component easily or use service
        // For simplicity/speed in this specific interactive component, recreating client here 
        // to handle streaming/history more locally if needed, but using standard generateContent for single turn 
        // or maintaining history array for chat.
        
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const systemInstruction = getAgencyInstruction(currentAgency);
        
        const chat = ai.chats.create({
            model: 'gemini-2.0-flash',
            config: { systemInstruction: systemInstruction },
            history: messages.map(m => ({ role: m.role, parts: [{ text: m.content }] }))
        });

        const result = await chat.sendMessage({ message: inputValue });
        
        const botMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: result.text || "I encountered an error processing that regulation.",
            timestamp: Date.now()
        };
        
        setMessages(prev => [...prev, botMsg]);
    } catch (e) {
        console.error(e);
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'model',
            content: "System Error: Unable to reach regulatory database (API Error).",
            timestamp: Date.now()
        }]);
    } finally {
        setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      {/* Header */}
      <div className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-900/50">
        <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-emerald-500" />
            <div>
                <h2 className="text-lg font-bold text-white">Compliance Officer</h2>
                <p className="text-xs text-emerald-500/80 font-mono">Active Protocol: {currentAgency}</p>
            </div>
        </div>
        
        <div className="relative group">
            <button className="flex items-center gap-2 bg-zinc-800 text-zinc-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors">
                {currentAgency} Mode
                <ChevronDown className="w-4 h-4" />
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-20">
                {agencies.map(agency => (
                    <button
                        key={agency}
                        onClick={() => setAgency(agency)}
                        className={`w-full text-left px-4 py-3 text-sm hover:bg-zinc-700 transition-colors ${currentAgency === agency ? 'text-emerald-400 bg-zinc-700/50' : 'text-zinc-300'}`}
                    >
                        {agency}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6">
        {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'model' && (
                    <div className="w-10 h-10 rounded-full bg-emerald-900/30 border border-emerald-800 flex items-center justify-center shrink-0">
                        <Bot className="w-5 h-5 text-emerald-400" />
                    </div>
                )}
                
                <div className={`max-w-2xl p-5 rounded-2xl ${
                    msg.role === 'user' 
                    ? 'bg-zinc-800 text-zinc-100 rounded-tr-none' 
                    : 'bg-emerald-950/20 border border-emerald-900/50 text-zinc-200 rounded-tl-none'
                }`}>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>

                {msg.role === 'user' && (
                    <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-zinc-400" />
                    </div>
                )}
            </div>
        ))}
        {isTyping && (
             <div className="flex gap-4 justify-start">
                <div className="w-10 h-10 rounded-full bg-emerald-900/30 border border-emerald-800 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="bg-emerald-950/20 border border-emerald-900/50 px-6 py-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-150"></span>
                </div>
            </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-zinc-800 bg-zinc-900/30">
        <div className="relative max-w-4xl mx-auto">
            <input 
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={`Ask about ${currentAgency} regulations, allowable costs, or formatting...`}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl pl-6 pr-14 py-4 text-zinc-200 focus:ring-2 focus:ring-emerald-500/50 outline-none shadow-lg shadow-black/50"
            />
            <button 
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
                className="absolute right-3 top-3 p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Send className="w-5 h-5" />
            </button>
        </div>
      </div>
    </div>
  );
};