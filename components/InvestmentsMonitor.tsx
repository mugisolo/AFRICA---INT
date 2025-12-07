import React, { useState } from 'react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  Briefcase, TrendingDown, AlertTriangle, Globe, MapPin, 
  Search, ShieldCheck, DollarSign, ArrowUpRight, BrainCircuit
} from 'lucide-react';
import { generateInvestmentAnalysis } from '../services/geminiService';

interface Project {
  id: string;
  name: string;
  sector: string;
  funder: string;
  funderType: 'China SOE' | 'Western Private' | 'DFI' | 'Local Govt';
  value: string;
  status: 'Planned' | 'Active' | 'Stalled' | 'Completed';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  debtRisk: number; // 0-100
  description: string;
}

const mockProjects: Project[] = [
  { 
    id: '1', name: 'Coastal Railway Expansion Ph 2', sector: 'Transport', 
    funder: 'China Exim Bank', funderType: 'China SOE', value: '$3.2B', 
    status: 'Active', riskLevel: 'Critical', debtRisk: 85,
    description: 'Sovereign guarantee backed by port revenues. Collateral opacity high.'
  },
  { 
    id: '2', name: 'Green Hydro Plant Delta', sector: 'Energy', 
    funder: 'Global Green Capital (UK)', funderType: 'Western Private', value: '$450M', 
    status: 'Planned', riskLevel: 'Medium', debtRisk: 40,
    description: 'Potential displacement of 12k pastoralists. Impact washing alert.'
  },
  { 
    id: '3', name: 'National Fiber Backbone', sector: 'Tech', 
    funder: 'Huawei Technologies', funderType: 'China SOE', value: '$120M', 
    status: 'Completed', riskLevel: 'High', debtRisk: 65,
    description: 'Concerns over data sovereignty and surveillance backdoor access.'
  },
  { 
    id: '4', name: 'Urban Housing Block C', sector: 'Real Estate', 
    funder: 'Local Ministry / Private JV', funderType: 'Local Govt', value: '$80M', 
    status: 'Stalled', riskLevel: 'High', debtRisk: 50,
    description: 'Funds misappropriated. Contractor linked to ruling party nephew.'
  },
];

const debtCompositionData = [
  { name: 'China (Bilateral)', value: 42, color: '#ef4444' },
  { name: 'Eurobonds (Private)', value: 30, color: '#3b82f6' },
  { name: 'Multilateral (IMF/WB)', value: 18, color: '#10b981' },
  { name: 'Domestic', value: 10, color: '#f59e0b' },
];

const capitalFlightData = [
  { dest: 'UAE (Dubai)', amount: 450, risk: 'High' },
  { dest: 'Mauritius', amount: 280, risk: 'Medium' },
  { dest: 'Switzerland', amount: 150, risk: 'Low' },
  { dest: 'BVI / Caymans', amount: 320, risk: 'Critical' },
  { dest: 'London (Property)', amount: 210, risk: 'Medium' },
];

const InvestmentsMonitor: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'Infrastructure' | 'CapitalFlight'>('Infrastructure');

  const handleScanProject = async (project: Project) => {
      setIsAnalyzing(true);
      setAnalysisResult(null);
      const result = await generateInvestmentAnalysis(
          `Project: ${project.name}, Funder: ${project.funder}, Value: ${project.value}, Description: ${project.description}`,
          "Active Investment Review"
      );
      setAnalysisResult(result);
      setIsAnalyzing(false);
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-2">
                <p className="text-slate-500 text-xs uppercase">Total FDI (YTD)</p>
                <ArrowUpRight className="text-emerald-500" size={16} />
            </div>
            <p className="text-2xl font-mono text-white">$4.2B</p>
            <p className="text-[10px] text-slate-400 mt-1">Down 12% YoY</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-2">
                <p className="text-slate-500 text-xs uppercase">Est. Capital Flight</p>
                <TrendingDown className="text-red-500" size={16} />
            </div>
            <p className="text-2xl font-mono text-white">$1.8B</p>
            <p className="text-[10px] text-red-400 mt-1">High outflow to UAE</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-2">
                <p className="text-slate-500 text-xs uppercase">BRI Debt Exposure</p>
                <Globe className="text-amber-500" size={16} />
            </div>
            <p className="text-2xl font-mono text-amber-500">28.4%</p>
            <p className="text-[10px] text-slate-400 mt-1">Of External Debt</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-2">
                <p className="text-slate-500 text-xs uppercase">Fraud/Ponzi Risk</p>
                <AlertTriangle className="text-osint-danger" size={16} />
            </div>
            <p className="text-2xl font-mono text-osint-danger">High</p>
            <p className="text-[10px] text-slate-400 mt-1">3 Major Schemes Detected</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex border-b border-slate-800 bg-slate-900/30">
        <button 
            onClick={() => setActiveTab('Infrastructure')}
            className={`px-4 py-2 text-sm font-medium ${activeTab === 'Infrastructure' ? 'text-white border-b-2 border-osint-accent' : 'text-slate-500'}`}
        >
            Infrastructure & BRI Tracker
        </button>
        <button 
            onClick={() => setActiveTab('CapitalFlight')}
            className={`px-4 py-2 text-sm font-medium ${activeTab === 'CapitalFlight' ? 'text-white border-b-2 border-osint-accent' : 'text-slate-500'}`}
        >
            Capital Flight & Offshore
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        
        {/* Left Panel: Content dependent on tab */}
        <div className="lg:col-span-2 space-y-6 overflow-y-auto pr-2">
            
            {activeTab === 'Infrastructure' && (
                <>
                     {/* Projects List */}
                     <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                        <h3 className="text-sm font-bold text-slate-200 uppercase mb-4 flex items-center gap-2">
                            <Briefcase size={16} /> Major Projects Monitor
                        </h3>
                        <div className="space-y-2">
                            {mockProjects.map(proj => (
                                <div 
                                    key={proj.id} 
                                    onClick={() => setSelectedProject(proj)}
                                    className={`p-3 rounded border cursor-pointer transition-all flex items-center justify-between ${
                                        selectedProject?.id === proj.id 
                                        ? 'bg-slate-800 border-indigo-500' 
                                        : 'bg-slate-900/30 border-slate-800 hover:bg-slate-800/50'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-slate-200">{proj.name}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                                                proj.funderType === 'China SOE' ? 'border-red-500/50 text-red-400 bg-red-900/10' :
                                                proj.funderType === 'Western Private' ? 'border-blue-500/50 text-blue-400 bg-blue-900/10' :
                                                'border-slate-500 text-slate-400'
                                            }`}>
                                                {proj.funderType}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-500 mt-1 flex gap-3">
                                            <span>Val: {proj.value}</span>
                                            <span>Status: {proj.status}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] text-slate-500 uppercase">Debt Risk</div>
                                        <div className={`font-mono text-sm font-bold ${
                                            proj.debtRisk > 75 ? 'text-red-500' : 
                                            proj.debtRisk > 50 ? 'text-amber-500' : 'text-emerald-500'
                                        }`}>
                                            {proj.debtRisk}%
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>

                     {/* Debt Composition Chart */}
                     <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 h-64">
                         <h3 className="text-sm font-bold text-slate-200 uppercase mb-4">Sovereign Debt Composition</h3>
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={debtCompositionData} 
                                    innerRadius={60} 
                                    outerRadius={80} 
                                    paddingAngle={5} 
                                    dataKey="value"
                                >
                                    {debtCompositionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} 
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend verticalAlign="middle" align="right" layout="vertical" />
                            </PieChart>
                         </ResponsiveContainer>
                     </div>
                </>
            )}

            {activeTab === 'CapitalFlight' && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 h-96">
                    <h3 className="text-sm font-bold text-slate-200 uppercase mb-4 flex items-center gap-2">
                        <TrendingDown size={16} className="text-red-500" /> Illicit Outflow Destinations ($M)
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={capitalFlightData} layout="vertical" margin={{ left: 20 }}>
                            <XAxis type="number" stroke="#64748b" fontSize={10} tickFormatter={(val) => `$${val}M`} />
                            <YAxis dataKey="dest" type="category" stroke="#94a3b8" fontSize={11} width={100} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                                cursor={{ fill: '#1e293b', opacity: 0.5 }}
                            />
                            <Bar dataKey="amount" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 p-3 bg-red-900/10 border border-red-900/30 rounded text-xs text-red-300">
                        <AlertTriangle size={12} className="inline mr-2" />
                        <strong>Analyst Note:</strong> Surge in transfers to UAE detected following recent mining concession awards in Katanga region.
                    </div>
                </div>
            )}
        </div>

        {/* Right Panel: Inspector / AI */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 flex flex-col">
            {selectedProject ? (
                <>
                    <div className="mb-4 pb-4 border-b border-slate-800">
                        <h4 className="text-sm font-bold text-white mb-1">{selectedProject.name}</h4>
                        <div className="flex gap-2 mb-2">
                             <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">{selectedProject.sector}</span>
                             <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">{selectedProject.funder}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            {selectedProject.description}
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto mb-4">
                        {analysisResult ? (
                            <div className="bg-slate-950 rounded p-3 border border-indigo-500/30">
                                <h5 className="text-xs font-bold text-indigo-400 mb-2 uppercase flex items-center gap-2">
                                    <BrainCircuit size={12} /> Forensic Verdict
                                </h5>
                                <div className="text-xs text-slate-300 whitespace-pre-line markdown prose prose-invert">
                                    {analysisResult}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-slate-600 mt-10">
                                <Search size={32} className="mx-auto mb-2 opacity-20" />
                                <p className="text-xs">Initiate scan to analyze contract opacity, debt risks, and hidden clauses.</p>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => handleScanProject(selectedProject)}
                        disabled={isAnalyzing}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-2 rounded text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                        {isAnalyzing ? (
                            <><BrainCircuit size={14} className="animate-pulse" /> SCANNING CONTRACT...</>
                        ) : (
                            <><ShieldCheck size={14} /> RUN FORENSIC SCAN</>
                        )}
                    </button>
                </>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500">
                    <MapPin size={48} className="opacity-20 mb-4" />
                    <p className="text-sm text-center px-6">Select an infrastructure project or investment vehicle to inspect.</p>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default InvestmentsMonitor;