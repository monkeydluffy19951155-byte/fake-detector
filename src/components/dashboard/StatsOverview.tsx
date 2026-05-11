import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Image, Video, FileText, Shield, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { AnalysisRecord } from '@/types';

interface StatsOverviewProps {
  analyses: AnalysisRecord[];
}

export default function StatsOverview({ analyses }: StatsOverviewProps) {
  const stats = useMemo(() => {
    const total = analyses.length;
    const avgConfidence = total > 0
      ? analyses.reduce((sum, a) => sum + (a.confidence || 0), 0) / total : 0;
    
    return [
      { label: 'Analyses', value: total, icon: Shield, color: 'text-primary', bgColor: 'bg-primary/10' },
      { label: 'Images', value: analyses.filter(a => a.type === 'image').length, icon: Image, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10' },
      { label: 'Videos', value: analyses.filter(a => a.type === 'video').length, icon: Video, color: 'text-purple-400', bgColor: 'bg-purple-500/10' },
      { label: 'Texts', value: analyses.filter(a => a.type === 'text').length, icon: FileText, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10' },
      { label: 'Fake Flagged', value: analyses.filter(a => a.result === 'fake').length, icon: AlertTriangle, color: 'text-red-400', bgColor: 'bg-red-500/10' },
      { label: 'Avg. Confidence', value: `${avgConfidence.toFixed(1)}%`, icon: TrendingUp, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10' },
    ];
  }, [analyses]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat, index) => (
        <motion.div 
          key={stat.label} 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: index * 0.05 }}
        >
          <Card className="glass-effect hover:bg-secondary/30 transition-all border-border/50 group">
            <CardContent className="p-5">
              <div className="space-y-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-black tracking-tighter">{stat.value}</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
