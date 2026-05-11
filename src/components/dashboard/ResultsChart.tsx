import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart as PieIcon, BarChart2 } from 'lucide-react';
import { AnalysisRecord } from '@/types';

const VERDICT_COLORS = { real: '#10b981', fake: '#ef4444', uncertain: '#f59e0b' };

interface ResultsChartProps {
  analyses: AnalysisRecord[];
}

export default function ResultsChart({ analyses }: ResultsChartProps) {
  const verdictData = ['real', 'fake', 'uncertain'].map(v => ({
    name: v.charAt(0).toUpperCase() + v.slice(1),
    value: analyses.filter(a => a.result === v).length,
    color: VERDICT_COLORS[v as keyof typeof VERDICT_COLORS],
  })).filter(d => d.value > 0);

  const typeData = ['image', 'video', 'text'].map(t => ({
    name: t.charAt(0).toUpperCase() + t.slice(1),
    Real: analyses.filter(a => a.type === t && a.result === 'real').length,
    Fake: analyses.filter(a => a.type === t && a.result === 'fake').length,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      return (
        <div className="bg-card border border-border/50 rounded-xl p-4 text-xs shadow-2xl backdrop-blur-xl">
          <p className="font-bold uppercase tracking-widest mb-2 border-b border-border/30 pb-2">{payload[0].name}</p>
          <div className="space-y-1">
             {payload.map((p: any, i: number) => (
                <div key={i} className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full" style={{ background: p.fill || p.payload?.color }} />
                   <p className="text-muted-foreground font-medium">{p.dataKey || 'Count'}: <span className="text-foreground font-bold">{p.value}</span></p>
                </div>
             ))}
          </div>
        </div>
      );
    }
    return null;
  };

  if (!analyses.length) {
    return (
      <Card className="glass-effect border-border/50">
        <CardContent className="py-24 text-center">
           <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest italic">Data Visualization Offline</p>
           <p className="text-[10px] text-muted-foreground/60 mt-1 uppercase tracking-widest font-bold">Populate dataset to visualize trends</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="glass-effect border-border/50 overflow-hidden">
        <CardHeader className="border-b border-border/30">
          <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-muted-foreground">
            <PieIcon className="w-4 h-4 text-primary" />
            Verdict Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie 
                data={verdictData} 
                cx="50%" cy="50%" 
                innerRadius={65} 
                outerRadius={95} 
                paddingAngle={6} 
                dataKey="value"
                animationBegin={0}
                animationDuration={1500}
              >
                {verdictData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="middle" 
                align="right" 
                layout="vertical"
                formatter={(v) => <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-2">{v}</span>} 
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="glass-effect border-border/50 overflow-hidden">
        <CardHeader className="border-b border-border/30">
          <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-muted-foreground">
            <BarChart2 className="w-4 h-4 text-accent" />
            Authenticity By Modality
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={typeData} barCategoryGap="25%">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} opacity={0.3} />
              <XAxis 
                dataKey="name" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 700 }} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                allowDecimals={false} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 700 }} 
                axisLine={false} 
                tickLine={false} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Real" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Fake" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
