import React, { useState, useEffect, useRef } from 'react';
import { 
  Globe, Map as MapIcon, ShieldAlert, BadgeDollarSign, Users, 
  BarChart3, Search, Menu, X, Terminal, BrainCircuit, Mic,
  ChevronRight, Lock, Activity, Save, RefreshCw, Trash2, AlertOctagon,
  Radio, TrendingUp, Gavel
} from 'lucide-react';
import { generateIntelAnalysis, generatePredictiveScenario } from './services/geminiService';
import { ViewMode, IntelModule, ChatMessage, CountryData, LiveFeedItem } from './types';
import FinancialNexus from './components/FinancialNexus';
import ParliamentMonitor from './components/ParliamentMonitor';
import InvestmentsMonitor from './components/InvestmentsMonitor';

const COUNTRIES_LIST = [
  { code: 'NG', name: 'Nigeria' }, { code: 'ZA', name: 'South Africa' }, { code: 'KE', name: 'Kenya' },
  { code: 'ET', name: 'Ethiopia' }, { code: 'GH', name: 'Ghana' }, { code: 'TZ', name: 'Tanzania' },
  { code: 'UG', name: 'Uganda' }, { code: 'SD', name: 'Sudan' }, { code: 'SS', name: 'South Sudan' },
  { code: 'RW', name: 'Rwanda' }, { code: 'BI', name: 'Burundi' }, { code: 'SO', name: 'Somalia' },
  { code: 'MZ', name: 'Mozambique' }, { code: 'CD', name: 'DR Congo' }, { code: 'AO', name: 'Angola' },
  { code: 'ZM', name: 'Zambia' }, { code: 'ZW', name: 'Zimbabwe' }, { code: 'BW', name: 'Botswana' },
  { code: 'NA', name: 'Namibia' }, { code: 'SN', name: 'Senegal' }, { code: 'ML', name: 'Mali' },
  { code: 'BF', name: 'Burkina Faso' }, { code: 'NE', name: 'Niger' }, { code: 'TD', name: 'Chad' },
  { code: 'BJ', name: 'Benin' }, { code: 'TG', name: 'Togo' }, { code: 'LR', name: 'Liberia' },
  { code: 'SL', name: 'Sierra Leone' }, { code: 'GN', name: 'Guinea' }, { code: 'CI', name: 'Ivory Coast' },
  { code: 'CM', name: 'Cameroon' }, { code: 'GA', name: 'Gabon' }
];

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CONTINENTAL);
  const [activeModule, setActiveModule] = useState<IntelModule>(IntelModule.FINANCE);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Chat / AI State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [systemError, setSystemError] = useState<string | null>(null);

  // Live Data Feed
  const [liveFeed, setLiveFeed] = useState<LiveFeedItem[]>([]);

  // --- PERSISTENCE ---
  useEffect(() => {
    try {
        const savedChat = localStorage.getItem('africaint_chat_history');
        if (savedChat) {
            const parsed = JSON.parse(savedChat);
            // Convert timestamps back to Date objects
            const hydrated = parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
            setChatMessages(hydrated);
        } else {
            resetChat();
        }
    } catch (e) {
        console.error("Failed to load chat history", e);
        setSystemError("Failed to restore previous session. Chat history cleared.");
        resetChat();
    }
  }, []);

  useEffect(() => {
    if (chatMessages.length > 0) {
        localStorage.setItem('africaint_chat_history', JSON.stringify(chatMessages));
    }
  }, [chatMessages]);

  const resetChat = () => {
      setChatMessages([{ role: 'model', text: 'AFRICA-INT AI Systems Online. Awaiting directive.', timestamp: new Date() }]);
  };

  const clearHistory = () => {
      localStorage.removeItem('africaint_chat_history');
      resetChat();
      setSystemError(null);
  };

  // --- REAL-TIME FEED SIMULATION ---
  useEffect(() => {
      const interval = setInterval(() => {
          const categories = Object.values(IntelModule);
          const severities: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];
          const randomCountry = COUNTRIES_LIST[Math.floor(Math.random() * COUNTRIES_LIST.length)];
          const category = categories[Math.floor(Math.random() * categories.length)];
          
          let text = "";
          switch(category) {
              case IntelModule.FINANCE:
                  text = `Large crypto movement detected (${(Math.random() * 500).toFixed(2)} BTC) linked to ${randomCountry.name} officials.`;
                  break;
              case IntelModule.CONFLICT:
                  text = `Troop mobilization reported near ${randomCountry.name} border sector ${Math.floor(Math.random() * 20)}.`;
                  break;
              case IntelModule.POLITICS:
                  text = `Cabinet reshuffle rumors in ${randomCountry.name} capital.`;
                  break;
              case IntelModule.PARLIAMENT:
                  text = `MP voting anomaly detected in ${randomCountry.name} Finance Bill.`;
                  break;
              case IntelModule.INVESTMENTS:
                  text = `New ${randomCountry.name} infrastructure deal signed with opaque shell company.`;
                  break;
              default:
                  text = `New intelligence signal detected in ${randomCountry.name}.`;
          }

          const newFeedItem: LiveFeedItem = {
              id: Math.random().toString(36).substr(2, 9),
              timestamp: new Date().toLocaleTimeString(),
              category: category,
              severity: severities[Math.floor(Math.random() * severities.length)],
              text: text,
              country: randomCountry.name
          };
          setLiveFeed(prev => [newFeedItem, ...prev].slice(0, 50));
      }, 3500); // Faster updates for "Live" feel

      return () => clearInterval(interval);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    setSystemError(null);
    const newMessage: ChatMessage = { role: 'user', text: userInput, timestamp: new Date() };
    setChatMessages(prev => [...prev, newMessage]);
    setUserInput('');
    setIsAnalyzing(true);

    const context = `Mode: ${viewMode}, Country: ${selectedCountry || 'All'}, Module: ${activeModule}`;
    
    try {
        // Simulate thinking delay for effect
        const responseText = await generateIntelAnalysis(newMessage.text, context);
        if (responseText.includes("CRITICAL ERROR")) {
            throw new Error("AI Service Unreachable");
        }
        
        const responseMessage: ChatMessage = { role: 'model', text: responseText, timestamp: new Date() };
        setChatMessages(prev => [...prev, responseMessage]);
    } catch (error) {
        setSystemError("AI Analysis Failed: Connectivity interruption with Neural Core.");
        setChatMessages(prev => [...prev, { 
            role: 'model', 
            text: "SYSTEM ALERT: Unable to process query due to network instability. Please retry.", 
            timestamp: new Date() 
        }]);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const menuItems = [
    { id: IntelModule.POLITICS, icon: Users, label: 'Political Dynamics' },
    { id: IntelModule.CONFLICT, icon: ShieldAlert, label: 'Conflict Monitor' },
    { id: IntelModule.FINANCE, icon: BadgeDollarSign, label: 'Financial Intel' },
    { id: IntelModule.CIVIL_SOCIETY, icon: Mic, label: 'Civil Society' },
    { id: IntelModule.INVESTMENTS, icon: BarChart3, label: 'Investments' },
    { id: IntelModule.PARLIAMENT, icon: Gavel, label: 'Parliament Monitor' },
  ];

  // Mock Country Data Generator
  const getCountryProfile = (name: string): CountryData => {
      const isCritical = ['DR Congo', 'Sudan', 'Somalia', 'Mali'].includes(name);
      return {
          id: '1',
          name: name,
          code: name.slice(0, 2).toUpperCase(),
          riskScore: isCritical ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 40) + 30,
          gdpGrowth: isCritical ? -2.4 : 3.2,
          population: '45.7M',
          capital: 'Capital City',
          conflictStatus: isCritical ? 'Critical' : 'Fragile',
          politicalStability: isCritical ? 'Collapsing' : 'Moderate',
          topExports: ['Gold', 'Oil', 'Rare Earths']
      };
  };

  const currentCountryData = selectedCountry ? getCountryProfile(selectedCountry) : null;
  
  // Filter feed for country view
  const countryFeed = liveFeed.filter(item => 
      !selectedCountry || item.country === selectedCountry || item.text.includes(selectedCountry)
  );
  
  // If in country view and active module is set, prioritize that module in feed
  const displayFeed = selectedCountry 
    ? countryFeed.sort((a, b) => (a.category === activeModule ? -1 : 1)) 
    : liveFeed;

  const handleRunPrediction = async () => {
    if (!selectedCountry || !currentCountryData) return;
    
    // Open chat sidebar to show results
    setChatOpen(true);
    
    const statusSummary = `Conflict: ${currentCountryData.conflictStatus}, Stability: ${currentCountryData.politicalStability}, Risk Score: ${currentCountryData.riskScore}`;

    // Add pseudo-user message
    setChatMessages(prev => [...prev, {
        role: 'user',
        text: `COMMAND: Run predictive stability scenario for ${selectedCountry}. Current Status: ${statusSummary}`,
        timestamp: new Date()
    }]);

    setIsAnalyzing(true);

    try {
        const scenario = await generatePredictiveScenario(selectedCountry, statusSummary);
        
        setChatMessages(prev => [...prev, {
            role: 'model',
            text: scenario,
            timestamp: new Date()
        }]);
    } catch (error) {
        setSystemError("Predictive Model Execution Failed.");
        setChatMessages(prev => [...prev, {
            role: 'model',
            text: "SYSTEM ERROR: Predictive engine unresponsive. Check connection to neural core.",
            timestamp: new Date()
        }]);
    } finally {
        setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex h-screen bg-osint-dark text-slate-200 font-sans overflow-hidden grid-bg">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 bg-osint-panel border-r border-slate-800 flex flex-col z-20`}>
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            {sidebarOpen ? (
                <div className="flex items-center gap-2">
                    <Globe className="text-osint-accent animate-pulse" size={20} />
                    <span className="font-bold tracking-wider text-white">AFRICA-INT</span>
                </div>
            ) : (
                <Globe className="text-osint-accent mx-auto" size={24} />
            )}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-500 hover:text-white">
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
        </div>

        <div className="flex-1 py-4 space-y-2">
            <div className="px-4 mb-2 text-xs font-mono text-slate-500 uppercase">{sidebarOpen && 'Modules'}</div>
            {menuItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => setActiveModule(item.id)}
                    className={`w-full flex items-center px-4 py-3 gap-3 transition-colors ${activeModule === item.id ? 'bg-slate-800 text-osint-accent border-r-2 border-osint-accent' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}
                >
                    <item.icon size={20} />
                    {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                </button>
            ))}
        </div>

        <div className="p-4 border-t border-slate-800">
            {sidebarOpen && (
                <div className="bg-slate-900/50 p-3 rounded border border-slate-700 mb-2">
                    <div className="text-xs text-slate-400 mb-1">Security Clearance</div>
                    <div className="flex items-center gap-2 text-emerald-500 text-xs font-mono">
                        <Lock size={12} /> ENCRYPTED
                    </div>
                </div>
            )}
            <button 
                onClick={() => setChatOpen(!chatOpen)}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded flex items-center justify-center gap-2 transition-colors"
            >
                <BrainCircuit size={18} />
                {sidebarOpen && <span className="text-sm font-bold">Deep Dive Analyst</span>}
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-osint-panel/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-6 z-10">
            <div className="flex items-center gap-4">
                 <button 
                    className={`px-3 py-1 text-xs font-mono rounded border ${viewMode === ViewMode.CONTINENTAL ? 'bg-slate-700 text-white border-slate-600' : 'text-slate-500 border-transparent hover:border-slate-700'}`}
                    onClick={() => {
                        setViewMode(ViewMode.CONTINENTAL);
                        setSelectedCountry(null);
                    }}
                 >
                    CONTINENTAL
                 </button>
                 <ChevronRight size={14} className="text-slate-600" />
                 {selectedCountry ? (
                     <div className="px-3 py-1 text-xs font-mono rounded bg-slate-800 text-osint-accent border border-slate-700">
                         {selectedCountry}
                     </div>
                 ) : (
                     <span className="text-xs text-slate-500">SELECT REGION</span>
                 )}
            </div>

            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input 
                        type="text" 
                        placeholder="Search Entity / Wallet / PEP..." 
                        className="bg-slate-950 border border-slate-700 rounded-full pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-osint-accent w-64"
                    />
                </div>
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-full px-3 py-1">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-xs font-mono text-emerald-500">LIVE</span>
                </div>
            </div>
        </header>

        {/* Error Banner */}
        {systemError && (
            <div className="bg-red-900/80 text-white px-4 py-2 text-xs flex items-center justify-between backdrop-blur">
                <div className="flex items-center gap-2">
                    <AlertOctagon size={14} />
                    <span className="font-mono">{systemError}</span>
                </div>
                <button onClick={() => setSystemError(null)}><X size={14} /></button>
            </div>
        )}

        {/* Dynamic Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
            {viewMode === ViewMode.CONTINENTAL && !selectedCountry ? (
                <div className="h-full flex flex-col items-center justify-center">
                    {/* Simplified Interactive Grid/Map Simulation */}
                    <div className="w-full max-w-6xl aspect-video bg-slate-900/30 rounded-xl border border-slate-800 relative p-8 group flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h1 className="text-2xl font-light text-white mb-1">Sub-Saharan Operations</h1>
                                <p className="text-slate-400 text-sm">48 Nations Monitored | 12 Active Conflicts</p>
                            </div>
                            <div className="bg-black/50 p-2 rounded border border-white/10 w-[500px]">
                                <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                                    <Radio size={12} className="text-red-500 animate-pulse" />
                                    Signals Intercept (All Sectors)
                                </h4>
                                <div className="space-y-1 max-h-32 overflow-hidden relative">
                                    {liveFeed.slice(0, 5).map(item => (
                                        <div key={item.id} className="flex gap-2 text-[10px] border-l-2 border-slate-700 pl-2 py-0.5 animate-in fade-in slide-in-from-right-2 duration-500">
                                            <span className="text-slate-500 font-mono whitespace-nowrap">{item.timestamp}</span>
                                            <span className={`${item.severity === 'high' ? 'text-red-400' : 'text-slate-300'} truncate`}>
                                                {item.country && <span className="font-bold text-slate-500 mr-1">[{item.country}]</span>}
                                                {item.text}
                                            </span>
                                        </div>
                                    ))}
                                    <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Country Grid */}
                        <div className="flex-1 grid grid-cols-8 grid-rows-4 gap-2">
                             {COUNTRIES_LIST.map((country, i) => (
                                 <div 
                                    key={country.code} 
                                    onClick={() => {
                                        setSelectedCountry(country.name);
                                        setViewMode(ViewMode.COUNTRY);
                                    }}
                                    className={`
                                        rounded border border-slate-800/50 hover:border-osint-accent/50 hover:bg-slate-800/50 cursor-pointer transition-all flex items-center justify-center relative overflow-hidden group/cell
                                        ${['CD', 'SD', 'SO'].includes(country.code) ? 'bg-red-900/10 border-red-900/30' : ''} 
                                    `}
                                 >
                                     <span className="text-[10px] text-slate-600 group-hover/cell:text-white font-mono absolute top-1 left-2">
                                         {country.code}
                                     </span>
                                     <span className="text-xs font-medium text-slate-400 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                                         {country.name}
                                     </span>
                                     {['CD', 'SD', 'SO'].includes(country.code) && <ShieldAlert size={16} className="text-red-500 opacity-50 absolute bottom-1 right-2" />}
                                 </div>
                             ))}
                        </div>
                    </div>
                </div>
            ) : (
                // Detailed Module View
                <div className="h-full flex flex-col gap-6">
                     {/* Country Risk Profile Header */}
                     {currentCountryData && (
                         <div className="grid grid-cols-1 md:grid-cols-5 gap-4 bg-slate-900/60 p-4 rounded-lg border border-slate-800">
                             <div className="flex flex-col gap-1 border-r border-slate-800 pr-4">
                                 <span className="text-xs text-slate-500 uppercase tracking-wider">Risk Score</span>
                                 <div className="flex items-end gap-2">
                                     <span className={`text-2xl font-bold ${currentCountryData.riskScore > 75 ? 'text-red-500' : 'text-amber-500'}`}>
                                         {currentCountryData.riskScore}/100
                                     </span>
                                     <span className="text-xs text-slate-400 mb-1">AI Evaluated</span>
                                 </div>
                             </div>
                             <div className="flex flex-col gap-1 border-r border-slate-800 pr-4">
                                 <span className="text-xs text-slate-500 uppercase tracking-wider">Conflict Status</span>
                                 <div className="flex items-center gap-2 mt-1">
                                     <ShieldAlert size={16} className={currentCountryData.conflictStatus === 'Critical' ? 'text-red-500' : 'text-amber-500'} />
                                     <span className="text-lg font-medium text-white">{currentCountryData.conflictStatus}</span>
                                 </div>
                             </div>
                             <div className="flex flex-col gap-1 border-r border-slate-800 pr-4">
                                 <span className="text-xs text-slate-500 uppercase tracking-wider">Political Stability</span>
                                 <div className="flex items-center gap-2 mt-1">
                                     <TrendingUp size={16} className={['Collapsing', 'Unstable'].includes(currentCountryData.politicalStability) ? 'text-red-500' : 'text-emerald-500'} />
                                     <span className="text-lg font-medium text-white">{currentCountryData.politicalStability}</span>
                                 </div>
                             </div>
                             <div className="flex flex-col gap-1 border-r border-slate-800 pr-4">
                                 <span className="text-xs text-slate-500 uppercase tracking-wider">GDP Growth</span>
                                 <div className="flex items-center gap-2 mt-1">
                                     <Activity size={16} className="text-emerald-500" />
                                     <span className="text-lg font-medium text-white">{currentCountryData.gdpGrowth}%</span>
                                 </div>
                             </div>
                             <div className="flex flex-col gap-1">
                                 <span className="text-xs text-slate-500 uppercase tracking-wider">Key Exports</span>
                                 <div className="flex flex-wrap gap-1 mt-1">
                                     {currentCountryData.topExports.map(ex => (
                                         <span key={ex} className="text-[10px] px-2 py-0.5 bg-slate-800 rounded text-slate-300">{ex}</span>
                                     ))}
                                 </div>
                             </div>
                         </div>
                     )}

                     <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl text-white font-light flex items-center gap-2">
                                {selectedCountry} <span className="text-slate-500">/</span> {activeModule.replace('_', ' ')}
                            </h2>
                        </div>
                        <div className="flex gap-2">
                             <button 
                                onClick={handleRunPrediction}
                                className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs px-3 py-2 rounded text-white flex items-center gap-2"
                             >
                                 <BrainCircuit size={14} /> Run Prediction
                             </button>
                        </div>
                     </div>

                     <div className="flex-1 flex gap-6 min-h-[500px]">
                        <div className="flex-1 bg-slate-900/20 border border-slate-800/50 rounded-lg p-1 overflow-hidden">
                            {activeModule === IntelModule.FINANCE && <FinancialNexus />}
                            {activeModule === IntelModule.PARLIAMENT && <ParliamentMonitor />}
                            {activeModule === IntelModule.INVESTMENTS && <InvestmentsMonitor />}
                            {activeModule !== IntelModule.FINANCE && activeModule !== IntelModule.PARLIAMENT && activeModule !== IntelModule.INVESTMENTS && (
                                <div className="h-full flex items-center justify-center text-slate-500 flex-col gap-4">
                                    <Terminal size={48} className="opacity-20" />
                                    <p className="font-mono text-sm">Accessing Secured Data Vault...</p>
                                    <p className="text-xs max-w-md text-center">Module {activeModule} is active. This visualization is a placeholder for the full forensic suite available in the Financial Intelligence Nexus.</p>
                                </div>
                            )}
                        </div>
                        
                        {/* Right Panel: Live Feed for Module */}
                        <div className="w-72 bg-slate-900/30 border border-slate-800 rounded-lg flex flex-col">
                            <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                                    <Radio size={12} className="text-osint-accent" /> Live Intelligence
                                </span>
                                <span className="text-[10px] text-slate-600 font-mono">ENCRYPTED STREAM</span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                {displayFeed.length === 0 ? (
                                    <div className="text-xs text-slate-600 text-center mt-10">No recent signals for this sector</div>
                                ) : (
                                    displayFeed.map(item => (
                                        <div key={item.id} className="bg-slate-800/50 p-2 rounded border border-slate-700/50 hover:border-slate-600 transition-colors">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className={`text-[10px] font-bold uppercase ${
                                                    item.severity === 'high' ? 'text-red-400' : 
                                                    item.severity === 'medium' ? 'text-amber-400' : 'text-emerald-400'
                                                }`}>
                                                    {item.severity} PRIORITY
                                                </span>
                                                <span className="text-[9px] text-slate-500 font-mono">{item.timestamp}</span>
                                            </div>
                                            <p className="text-[11px] text-slate-300 leading-tight">
                                                {item.text}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                     </div>
                </div>
            )}
        </div>
      </main>

      {/* AI Side Panel */}
      <div className={`fixed right-0 top-16 bottom-0 w-96 bg-osint-panel/95 backdrop-blur-xl border-l border-slate-700 transform transition-transform duration-300 z-30 flex flex-col ${chatOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-indigo-900/20">
            <h3 className="font-bold text-indigo-400 flex items-center gap-2">
                <BrainCircuit size={18} /> Deep Dive Analyst
            </h3>
            <div className="flex items-center gap-2">
                <button onClick={clearHistory} className="text-slate-400 hover:text-red-400" title="Clear History">
                    <Trash2 size={16} />
                </button>
                <button onClick={() => setChatOpen(false)} className="text-slate-400 hover:text-white">
                    <X size={16} />
                </button>
            </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[85%] rounded-lg p-3 text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                        {msg.role === 'model' ? (
                            <div className="markdown prose prose-invert prose-sm">
                                {/* Simple formatting for demo */}
                                {msg.text.split('\n').map((line, i) => <p key={i} className="mb-1">{line}</p>)}
                            </div>
                        ) : (
                            msg.text
                        )}
                    </div>
                    <span className="text-[10px] text-slate-600 mt-1 font-mono">
                        {typeof msg.timestamp === 'string' ? new Date(msg.timestamp).toLocaleTimeString() : msg.timestamp.toLocaleTimeString()}
                    </span>
                </div>
            ))}
            {isAnalyzing && (
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono animate-pulse">
                    <BrainCircuit size={12} /> PROCESSING INTELLIGENCE VECTOR...
                </div>
            )}
            <div ref={chatEndRef} />
        </div>

        <div className="p-4 border-t border-slate-700 bg-slate-900">
            <div className="relative">
                <input 
                    type="text" 
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask about financing, rebel movements..."
                    className="w-full bg-slate-800 border border-slate-600 rounded p-2 pr-10 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <button 
                    onClick={handleSendMessage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-white"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
            <div className="mt-2 flex justify-between items-center text-[10px] text-slate-500">
                <span className="flex items-center gap-1"><Save size={10} /> Auto-saving history</span>
                <span>v2.4.1 (Stable)</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;