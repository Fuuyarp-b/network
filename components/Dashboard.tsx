import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { AlertTriangle, CheckCircle, Server, Activity, Anchor } from 'lucide-react';
import { LogAnalysisData } from '../types';

interface DashboardProps {
  data: LogAnalysisData;
}

const COLORS = ['#3b82f6', '#ef4444', '#eab308', '#10b981', '#8b5cf6'];

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
        <span className={color}>{icon}</span>
      </div>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Events" 
          value={data.summaryStats.totalEvents} 
          icon={<Activity size={24} />} 
          color="text-blue-500" 
        />
        <StatCard 
          title="Critical Errors" 
          value={data.summaryStats.errorCount} 
          icon={<AlertTriangle size={24} />} 
          color="text-red-500" 
        />
        <StatCard 
          title="Warnings" 
          value={data.summaryStats.warningCount} 
          icon={<Server size={24} />} 
          color="text-yellow-500" 
        />
        <StatCard 
          title="Unique Sources" 
          value={data.summaryStats.uniqueIPs} 
          icon={<Anchor size={24} />} 
          color="text-emerald-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Time Series Chart */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4">Event Timeline</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.timeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Bar dataKey="events" fill="#3b82f6" name="Log Count" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Event Distribution</h3>
          <div className="h-[300px] w-full flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.eventDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.eventDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                />
                <Legend layout="vertical" verticalAlign="bottom" align="center" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Port Status Table */}
      {data.portStatus.length > 0 && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-700">
            <h3 className="text-lg font-semibold text-white">Interface / Port Status</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-3">Interface</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700 text-sm">
                {data.portStatus.map((port, idx) => (
                  <tr key={idx} className="hover:bg-slate-750 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{port.interface}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${port.status === 'UP' ? 'bg-green-900 text-green-300' : 
                          port.status === 'DOWN' ? 'bg-red-900 text-red-300' : 
                          port.status === 'FLAPPING' ? 'bg-yellow-900 text-yellow-300' : 
                          'bg-slate-700 text-slate-300'}`}>
                        {port.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{port.lastChange}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;