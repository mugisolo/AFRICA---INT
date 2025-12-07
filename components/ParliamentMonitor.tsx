import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, Legend
} from 'recharts';
import { 
  Gavel, User, AlertCircle, CheckCircle, Clock, 
  TrendingUp, FileText, ExternalLink, Search, Filter,
  Share2, Shield, Activity, Bell, BrainCircuit
} from 'lucide-react';
import { generateLegislativeImpactAnalysis } from '../services/geminiService';
import NetworkGraph from './NetworkGraph';
import { FinancialNode, FinancialLink } from '../types';

interface MPProfile {
  id: string;
  name: string;
  party: string;
  constituency: string;
  attendance: number;
  billsProposed: number;
  votingAlignment: number;
  publicSentiment: number; // 0-100
  riskScore: number; // 0-100 (Corruption/Influence)
  topDonor: string;
  recentScandal: string | null;
  proposedBills: string[];
}

// Extended mock data
const mockMPs: MPProfile[] = [
  {
    id: '1', name: 'Hon. David K.', party: 'Ruling Coalition', constituency: 'Central District A',
    attendance: 92, billsProposed: 4, votingAlignment: 98, publicSentiment: 45, riskScore: 65,
    topDonor: 'Global Mining Corp', recentScandal: 'Unexplained property purchase in Dubai',
    proposedBills: ['Mining Sector Deregulation Act', 'National Security Surveillance Bill', 'Infrastructure Bond Amendment']
  },
  {
    id: '2', name: 'Hon. Sarah M.', party: 'Opposition Alliance', constituency: 'North West Region',
    attendance: 65, billsProposed: 12, votingAlignment: 85, publicSentiment: 78, riskScore: 25,
    topDonor: 'Civic Freedom Fund', recentScandal: null,
    proposedBills: ['Education Reform Bill', 'Clean Water Access Act']
  },
  {
    id: '3', name: 'Hon. Peter J.', party: 'Independent', constituency: 'Urban Metro South',
    attendance: 45, billsProposed: 1, votingAlignment: 50, publicSentiment: 30, riskScore: 88,
    topDonor: 'Unknown Shell Co (BVI)', recentScandal: 'Linked to procurement fraud case #442',
    proposedBills: ['Local Content Procurement Bill']
  },
  {
    id: '4', name: 'Hon. Grace L.', party: 'Ruling Coalition', constituency: 'Eastern Plains',
    attendance: 88, billsProposed: 7, votingAlignment: 95, publicSentiment: 60, riskScore: 40,
    topDonor: 'Agri-Business Ltd', recentScandal: null,
    proposedBills: ['Agricultural Subsidy Act', 'Export Control Bill']
  },
  {
    id: '5', name: 'Hon. Ahmed B.', party: 'Ruling Coalition', constituency: 'Coastal Port',
    attendance: 98, billsProposed: 2, votingAlignment: 100, publicSentiment: 40, riskScore: 75,
    topDonor: 'Logistics Union', recentScandal: 'Conflict of interest in Port expansion deal',
    proposedBills: ['Maritime Security Act']
  },
];

const ParliamentMonitor: React.FC = () => {
  const [selectedMP, setSelectedMP] = useState<MPProfile | null>(null);
  const [filter, setFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'Scorecard' | 'Network' | 'Legislation' | 'Intel'>('Scorecard');
  const [impactAnalysis, setImpactAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Voting Alignment Mock Data (Time Series)
  const votingHistoryData = [
      { month: 'Jan', mp: 90, party: 92 },
      { month: 'Feb', mp: 88, party: 91 },
      { month: 'Mar', mp: 85, party: 93 },
      { month: 'Apr', mp: 60, party: 90 }, // Deviation
      { month: 'May', mp: 92, party: 92 },
      { month: 'Jun', mp: 95, party: 94 },
  ];

  const filteredMPs = mockMPs.filter(mp => 
    mp.name.toLowerCase().includes(filter.toLowerCase()) || 
    mp.party.toLowerCase().includes(filter.toLowerCase())
  );

  const handleRunImpactAnalysis = async (bill: string) => {
      setIsAnalyzing(true);
      setImpactAnalysis(null);
      const result = await generateLegislativeImpactAnalysis(bill, "Region Context");
      setImpactAnalysis(result);
      setIsAnalyzing(false);
  };

  const getMpNetworkData = (mp: MPProfile) => {
    // Generate graph nodes based on MP data
    const nodes: FinancialNode[] = [
        { id: 'mp', label: mp.name, group: 1, value: 50, type: 'Individual' },
        { id: 'donor', label: mp.topDonor, group: 2, value: 40, type: 'Company' },
        { id: 'shell1', label: 'Offshore Holdings Ltd', group: 3, value: 20, type: 'Shell' },
        { id: 'shell2', label: 'Invest Group BVI', group: 3, value: 15, type: 'Shell' },
        { id: 'fam', label: 'Family Associate', group: 1, value: 15, type: 'Individual' }
    ];

    const links: FinancialLink[] = [
        { source: 'donor', target: 'mp', value: 30, type: 'Wire' },
        { source: 'mp', target: 'shell1', value: 20, type: 'Asset Transfer' },
        { source: 'shell1', target: 'fam', value: 10, type: 'Cash' },
        { source: 'donor', target: 'shell2', value: 25, type: 'Wire' },
        { source: 'shell2', target: 'mp', value: 15, type: 'Crypto' }
    ];

    return { nodes, links };
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Top Stats - Parliament Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-xs uppercase">Avg. Attendance</p>
                <p className="text-2xl font-mono text-white">76.4%</p>
            </div>
            <Clock className="text-blue-500" size={20} />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-xs uppercase">Bills Passed YTD</p>
                <p className="text-2xl font-mono text-white">14</p>
            </div>
            <Gavel className="text-emerald-500" size={20} />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-xs uppercase">Corruption Flags</p>
                <p className="text-2xl font-mono text-red-500">8</p>
            </div>
            <AlertCircle className="text-red-500" size={20} />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-xs uppercase">Public Trust Index</p>
                <p className="text-2xl font-mono text-amber-500">42/100</p>
            </div>
            <TrendingUp className="text-amber-500" size={20} />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        {/* Left: List of MPs */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg flex flex-col lg:col-span-1">
            <div className="p-4 border-b border-slate-800 flex flex-col gap-2 bg-slate-900/80">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <User size={16} /> Parliamentarian Roster
                </h3>
                <div className="relative w-full">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" size={12} />
                    <input 
                        type="text" 
                        placeholder="Filter by Name/Party..." 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="bg-slate-950 border border-slate-700 text-xs text-slate-300 rounded pl-7 pr-2 py-1 w-full focus:outline-none focus:border-indigo-500"
                    />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
                <div className="space-y-1">
                    {filteredMPs.map(mp => (
                        <div 
                            key={mp.id} 
                            onClick={() => setSelectedMP(mp)}
                            className={`p-3 rounded cursor-pointer border transition-all ${
                                selectedMP?.id === mp.id 
                                ? 'bg-slate-800 border-indigo-500/50' 
                                : 'bg-slate-900/30 border-transparent hover:bg-slate-800/50 hover:border-slate-700'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-sm text-slate-200">{mp.name}</span>
                                <span className={`text-xs font-mono font-bold ${
                                    mp.riskScore > 75 ? 'text-red-500' : mp.riskScore > 40 ? 'text-amber-500' : 'text-emerald-500'
                                }`}>
                                    {mp.riskScore}
                                </span>
                            </div>
                            <div className="text-[10px] text-slate-500 mb-2">{mp.party}</div>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-600" style={{ width: `${mp.attendance}%` }}></div>
                                </div>
                                <span className="text-[10px] text-slate-400">{mp.attendance}% Att.</span>
                            </div>
                            {mp.recentScandal && (
                                <div className="mt-2 text-[10px] text-red-400 flex items-center gap-1">
                                    <AlertCircle size={10} /> Scandal Alert
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Right: Detailed Analysis Tabs */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg flex flex-col lg:col-span-2 overflow-hidden">
            {selectedMP ? (
                <>
                    {/* Header */}
                    <div className="bg-slate-900 p-4 border-b border-slate-800 flex justify-between items-start">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                {selectedMP.name}
                                {selectedMP.recentScandal && <span className="animate-pulse w-2 h-2 rounded-full bg-red-500"></span>}
                            </h2>
                            <p className="text-sm text-slate-400">{selectedMP.constituency} | {selectedMP.party}</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <div className="text-xs text-slate-500 uppercase">Risk Level</div>
                                <div className={`text-lg font-bold ${selectedMP.riskScore > 60 ? 'text-red-500' : 'text-emerald-500'}`}>
                                    {selectedMP.riskScore > 75 ? 'CRITICAL' : selectedMP.riskScore > 40 ? 'ELEVATED' : 'LOW'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex border-b border-slate-800 bg-slate-900/50">
                        {(['Scorecard', 'Network', 'Legislation', 'Intel'] as const).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                                    activeTab === tab 
                                    ? 'border-indigo-500 text-white bg-slate-800/50' 
                                    : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 overflow-y-auto p-6 bg-black/20">
                        {activeTab === 'Scorecard' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Performance Radar</h4>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                                                { subject: 'Attendance', A: selectedMP.attendance, fullMark: 100 },
                                                { subject: 'Voting', A: selectedMP.votingAlignment, fullMark: 100 },
                                                { subject: 'Influence Risk', A: selectedMP.riskScore, fullMark: 100 },
                                                { subject: 'Public Trust', A: selectedMP.publicSentiment, fullMark: 100 },
                                                { subject: 'Legislation', A: (selectedMP.billsProposed / 15) * 100, fullMark: 100 },
                                            ]}>
                                                <PolarGrid stroke="#334155" />
                                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                                <Radar name={selectedMP.name} dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
                                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} itemStyle={{ color: '#fff' }} />
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Top Financial Backer</h4>
                                        <div className="flex items-center justify-between">
                                            <span className="text-lg text-white font-mono">{selectedMP.topDonor}</span>
                                            <Share2 size={16} className="text-amber-500" />
                                        </div>
                                        <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-amber-500 w-3/4"></div>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mt-2">75% Corporate Interest Alignment</p>
                                    </div>

                                    {/* Alert Ticker */}
                                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-2">
                                            <Bell size={12} className={selectedMP.recentScandal ? 'text-red-500' : 'text-slate-500'} /> 
                                            Intelligence Alerts
                                        </h4>
                                        {selectedMP.recentScandal ? (
                                            <div className="p-2 bg-red-900/20 border-l-2 border-red-500 text-xs text-red-200">
                                                <span className="font-bold block mb-1">DEROGATORY INFO FOUND</span>
                                                {selectedMP.recentScandal}
                                            </div>
                                        ) : (
                                            <div className="p-2 bg-emerald-900/20 border-l-2 border-emerald-500 text-xs text-emerald-200">
                                                No recent adverse mentions in OSINT feeds.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Network' && (
                            <div className="h-full flex flex-col">
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase">Conflict of Interest Map</h4>
                                    <span className="text-[10px] text-slate-500">Visualization: D3 Force Directed Graph</span>
                                </div>
                                <div className="flex-1 bg-black/40 rounded-lg border border-slate-800 overflow-hidden relative">
                                    {/* Using a key to force re-render when MP changes */}
                                    <NetworkGraph 
                                        key={selectedMP.id} 
                                        {...getMpNetworkData(selectedMP)} 
                                        width={600} 
                                        height={400} 
                                    />
                                    <div className="absolute top-2 right-2 flex flex-col gap-1 pointer-events-none">
                                        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span><span className="text-[9px] text-slate-400">Individual</span></div>
                                        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span><span className="text-[9px] text-slate-400">Company</span></div>
                                        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span><span className="text-[9px] text-slate-400">Shell Co</span></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Legislation' && (
                            <div className="space-y-6">
                                {/* Voting Alignment Chart */}
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 h-64">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Voting Alignment vs Party Line</h4>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={votingHistoryData}>
                                            <XAxis dataKey="month" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} itemStyle={{ fontSize: '12px' }} />
                                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                                            <Line type="monotone" dataKey="mp" name={`${selectedMP.name} %`} stroke="#8b5cf6" strokeWidth={2} dot={{r: 4}} />
                                            <Line type="monotone" dataKey="party" name="Party Avg %" stroke="#475569" strokeDasharray="5 5" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* AI Legislative Impact Analysis */}
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Proposed Legislation Impact Assessment</h4>
                                    <div className="space-y-2">
                                        {selectedMP.proposedBills.map((bill, idx) => (
                                            <div key={idx} className="bg-slate-900/50 border border-slate-800 rounded p-3 hover:bg-slate-800/50 transition-colors">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-mono text-sm text-white">{bill}</span>
                                                    <button 
                                                        onClick={() => handleRunImpactAnalysis(bill)}
                                                        className="flex items-center gap-1 bg-indigo-900/30 text-indigo-400 border border-indigo-900/50 px-2 py-1 rounded text-[10px] hover:bg-indigo-900/50 transition-colors"
                                                    >
                                                        <BrainCircuit size={12} /> Run AI Impact Analysis
                                                    </button>
                                                </div>
                                                {isAnalyzing && !impactAnalysis && <div className="text-xs text-indigo-400 animate-pulse">Running simulation...</div>}
                                            </div>
                                        ))}
                                    </div>
                                    
                                    {impactAnalysis && (
                                        <div className="mt-4 bg-slate-950 p-4 rounded border border-indigo-500/30">
                                            <h5 className="text-xs font-bold text-indigo-400 mb-2 uppercase flex items-center gap-2">
                                                <Activity size={12} /> Simulation Result
                                            </h5>
                                            <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed markdown prose prose-invert">
                                                {impactAnalysis}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Intel' && (
                            <div className="space-y-4">
                                <div className="bg-red-900/10 border border-red-900/30 p-4 rounded-lg">
                                    <h4 className="text-sm font-bold text-red-400 mb-2 flex items-center gap-2">
                                        <Shield size={16} /> Restricted Access: Deep Dive Profile
                                    </h4>
                                    <p className="text-xs text-slate-400 mb-4">
                                        This section contains raw intelligence data including criminal background checks, unverified HUMINT reports, and deeper financial forensics. 
                                    </p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 bg-black/20 rounded border border-slate-800">
                                            <span className="text-[10px] text-slate-500 uppercase block mb-1">Criminal Record</span>
                                            <span className="text-sm text-emerald-400 flex items-center gap-1"><CheckCircle size={12} /> Clean</span>
                                        </div>
                                        <div className="p-3 bg-black/20 rounded border border-slate-800">
                                            <span className="text-[10px] text-slate-500 uppercase block mb-1">Lifestyle Risk</span>
                                            <span className="text-sm text-amber-500 flex items-center gap-1"><Activity size={12} /> Moderate</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 p-3 bg-slate-900 rounded text-xs font-mono text-slate-500">
                                        > Scanning judicial databases... Complete.<br/>
                                        > Checking INTERPOL Red Notices... Negative.<br/>
                                        > Analyzing localized social media sentiment... Negative Trend detected.
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                    <User size={48} className="opacity-20" />
                    <p className="text-sm">Select a Parliamentarian to view detailed OSINT dossier.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ParliamentMonitor;