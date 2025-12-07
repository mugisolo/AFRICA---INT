import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, Bitcoin, Building, Landmark, TrendingUp, Filter } from 'lucide-react';
import NetworkGraph from './NetworkGraph';
import { FinancialNode, FinancialLink } from '../types';

const data = [
  { name: 'Jan', outflow: 4000, inflow: 2400 },
  { name: 'Feb', outflow: 3000, inflow: 1398 },
  { name: 'Mar', outflow: 2000, inflow: 9800 },
  { name: 'Apr', outflow: 2780, inflow: 3908 },
  { name: 'May', outflow: 1890, inflow: 4800 },
  { name: 'Jun', outflow: 2390, inflow: 3800 },
  { name: 'Jul', outflow: 3490, inflow: 4300 },
];

// Mock Data for Graph
const allGraphNodes: FinancialNode[] = [
    { id: '1', label: 'Minister X', group: 1, value: 50, type: 'Individual' },
    { id: '2', label: 'Shell Corp A (BVI)', group: 2, value: 30, type: 'Shell' },
    { id: '3', label: 'Shell Corp B (Dubai)', group: 2, value: 30, type: 'Shell' },
    { id: '4', label: 'Crypto Wallet 0x4f...', group: 2, value: 20, type: 'Crypto' },
    { id: '5', label: 'London Real Estate', group: 3, value: 40, type: 'Property' },
    { id: '6', label: 'Construction Inc (Local)', group: 1, value: 40, type: 'Company' },
    { id: '7', label: 'Swiss Bank Account', group: 3, value: 60, type: 'Bank' },
];

const allGraphLinks: FinancialLink[] = [
    { source: '6', target: '1', value: 10, type: 'Cash' },
    { source: '1', target: '2', value: 50, type: 'Wire' },
    { source: '2', target: '3', value: 40, type: 'Wire' },
    { source: '3', target: '5', value: 30, type: 'Asset Transfer' },
    { source: '1', target: '4', value: 20, type: 'Crypto' },
    { source: '4', target: '3', value: 15, type: 'Crypto' },
    { source: '2', target: '7', value: 25, type: 'Wire' },
];

const FinancialNexus: React.FC = () => {
  const [filterType, setFilterType] = useState<string>('All');

  const filteredData = useMemo(() => {
    if (filterType === 'All') return { nodes: allGraphNodes, links: allGraphLinks };

    const nodes = allGraphNodes.filter(n => n.type === filterType || n.group === 1); // Always keep source (group 1) for context
    const nodeIds = new Set(nodes.map(n => n.id));
    const links = allGraphLinks.filter(l => nodeIds.has(l.source) && nodeIds.has(l.target));

    return { nodes, links };
  }, [filterType]);

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-center text-slate-400 text-xs uppercase tracking-wider mb-2">
                <span>Illicit Outflows (Est.)</span>
                <TrendingUp size={14} className="text-red-500" />
            </div>
            <div className="text-2xl font-mono text-white">$42.8M</div>
            <div className="text-xs text-red-400 mt-1">+12% vs last month</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-center text-slate-400 text-xs uppercase tracking-wider mb-2">
                <span>Crypto Volume</span>
                <Bitcoin size={14} className="text-amber-500" />
            </div>
            <div className="text-2xl font-mono text-white">842 BTC</div>
            <div className="text-xs text-amber-400 mt-1">High Mixing Activity</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-center text-slate-400 text-xs uppercase tracking-wider mb-2">
                <span>Offshore Entities</span>
                <Landmark size={14} className="text-blue-500" />
            </div>
            <div className="text-2xl font-mono text-white">14</div>
            <div className="text-xs text-slate-400 mt-1">New detections in BVI</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-center text-slate-400 text-xs uppercase tracking-wider mb-2">
                <span>Property Alerts</span>
                <Building size={14} className="text-emerald-500" />
            </div>
            <div className="text-2xl font-mono text-white">3</div>
            <div className="text-xs text-emerald-400 mt-1">Dubai, Nairobi</div>
        </div>
      </div>

      {/* Main Analysis Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[400px]">
        {/* Network Graph */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 flex flex-col">
             <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Network Explosion</h3>
                    <span className="bg-red-500/10 text-red-400 px-2 py-1 rounded text-xs border border-red-500/20 flex items-center gap-1">
                        <AlertTriangle size={12} /> High Confidence
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-500" />
                    <select 
                        className="bg-slate-950 border border-slate-700 text-xs text-slate-300 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="All">All Entities</option>
                        <option value="Crypto">Crypto Only</option>
                        <option value="Shell">Shell Companies</option>
                        <option value="Property">Real Estate</option>
                    </select>
                </div>
             </div>
             <div className="flex-1 relative overflow-hidden rounded-lg bg-black/40">
                <NetworkGraph nodes={filteredData.nodes} links={filteredData.links} width={600} height={400} />
             </div>
        </div>

        {/* Transaction Volume */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 flex flex-col">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">Inflow vs Outflow Anomaly Detection</h3>
            <div className="flex-1 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Bar dataKey="outflow" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                        <Bar dataKey="inflow" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialNexus;