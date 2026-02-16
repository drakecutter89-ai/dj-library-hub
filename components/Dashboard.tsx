import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStore } from '../store';
import { Music, Zap, Disc, Activity, ListMusic } from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="bg-surface border border-border rounded-xl p-6 flex items-start justify-between hover:border-primary/50 transition-colors cursor-default">
    <div>
      <p className="text-textMuted text-sm font-medium mb-1">{label}</p>
      <h3 className="text-2xl font-bold text-white">{value}</h3>
    </div>
    <div className={`p-3 rounded-lg bg-opacity-10 ${color}`}>
      <Icon className={color.replace('bg-', 'text-')} size={24} />
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { tracks } = useStore();

  // Aggregate data for charts
  const genreData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    tracks.forEach(t => {
      counts[t.genre] = (counts[t.genre] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [tracks]);

  const bpmData = React.useMemo(() => {
     // Simplified bins
     const bins = ['<100', '100-115', '115-128', '128-140', '>140'];
     const data = [0,0,0,0,0];
     tracks.forEach(t => {
        if (t.bpm < 100) data[0]++;
        else if (t.bpm < 115) data[1]++;
        else if (t.bpm < 128) data[2]++;
        else if (t.bpm < 140) data[3]++;
        else data[4]++;
     });
     return bins.map((name, i) => ({ name, value: data[i] }));
  }, [tracks]);

  return (
    <div className="p-8 h-full overflow-y-auto custom-scrollbar">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Library Overview</h1>
        <p className="text-textMuted">Welcome back. Your collection is looking healthy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Total Tracks" value={tracks.length} icon={Music} color="bg-primary" />
        <StatCard label="Playlists" value="5" icon={ListMusic} color="bg-accent" />
        <StatCard label="Avg BPM" value={Math.round(tracks.reduce((a, b) => a + b.bpm, 0) / tracks.length)} icon={Activity} color="bg-green-500" />
        <StatCard label="Unanalyzed" value="0" icon={Zap} color="bg-yellow-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-80">
        <div className="bg-surface border border-border rounded-xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6">Top Genres</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreData} layout="vertical" margin={{ left: 40 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#a1a1aa', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }} 
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {genreData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8b5cf6' : '#7c3aed'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6">BPM Distribution</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bpmData}>
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip 
                   cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                   contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                />
                <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};