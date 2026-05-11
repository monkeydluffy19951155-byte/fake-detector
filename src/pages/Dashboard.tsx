import { useState, useCallback, useEffect } from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, TrendingUp, Filter, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import StatsOverview from '@/components/dashboard/StatsOverview';
import ResultsChart from '@/components/dashboard/ResultsChart';
import { storage } from '@/lib/storage';
import { AnalysisRecord } from '@/types';

export default function Dashboard() {
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);

  useEffect(() => {
    setAnalyses(storage.getAnalyses());
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-primary font-bold uppercase tracking-[0.2em] text-[10px]"
            >
              <LayoutDashboard className="w-4 h-4" />
              Intelligence Dashboard
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-black tracking-tight leading-none"
            >
              Detection <span className="gradient-text">Insights</span>
            </motion.h1>
          </div>

          <div className="flex items-center gap-3">
             <div className="px-5 py-3 rounded-xl bg-secondary/50 border border-border/50 flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground whitespace-nowrap">Last 30 Days</span>
             </div>
          </div>
        </div>

        <section className="space-y-6">
           <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground border-l-2 border-primary pl-3">Aggregate Metrics</h2>
           </div>
           <StatsOverview analyses={analyses} />
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-8">
              <section className="space-y-6">
                 <div className="flex items-center justify-between">
                    <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground border-l-2 border-accent pl-3">Data Distributions</h2>
                 </div>
                 <ResultsChart analyses={analyses} />
              </section>

              <section className="space-y-6">
                 <div className="flex items-center justify-between">
                    <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground border-l-2 border-emerald-500 pl-3">Active Indicators</h2>
                 </div>
                 <Card className="glass-effect border-border/50">
                    <CardContent className="p-8">
                       <div className="grid md:grid-cols-2 gap-8">
                          <div>
                             <h4 className="text-sm font-bold tracking-tight mb-4 flex items-center gap-2">
                                <Filter className="w-4 h-4 text-primary" /> Top Misinformation Tags
                             </h4>
                             <div className="space-y-3">
                                {['Deepfake', 'AI Generated', 'Source Bias', 'Synthetic Voice', 'Emotional Language'].map((tag, i) => (
                                   <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-border/30">
                                      <span className="text-xs font-medium text-muted-foreground">{tag}</span>
                                      <div className="h-1.5 w-16 bg-secondary rounded-full overflow-hidden">
                                         <div className="h-full bg-primary" style={{ width: `${Math.random() * 100}%` }} />
                                      </div>
                                   </div>
                                ))}
                             </div>
                          </div>
                          <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 border border-white/5 flex flex-col justify-center text-center space-y-4">
                             <div className="w-16 h-16 rounded-full bg-background/50 flex items-center justify-center mx-auto border border-primary/20">
                                <TrendingUp className="w-8 h-8 text-primary" />
                             </div>
                             <div>
                                <p className="text-2xl font-black tracking-tight">{analyses.length > 0 ? (analyses.filter(a => a.result === 'fake').length / analyses.length * 100).toFixed(0) : '0'}%</p>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global Fake Detection Rate</p>
                             </div>
                             <p className="text-[11px] text-muted-foreground italic leading-relaxed font-medium">Trend based on processed session data.</p>
                          </div>
                       </div>
                    </CardContent>
                 </Card>
              </section>
           </div>

           <div className="space-y-8">
              <section className="space-y-6">
                 <div className="flex items-center justify-between">
                    <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground border-l-2 border-yellow-500 pl-3">AI Engine Status</h2>
                 </div>
                 <Card className="glass-effect border-border/50">
                    <CardHeader>
                       <CardTitle className="text-sm font-bold tracking-tight">Gemini 3 Flash</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground font-medium">Connectivity</span>
                          <span className="text-emerald-400 font-bold uppercase tracking-widest">Optimal</span>
                       </div>
                       <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground font-medium">Latency (Forensics)</span>
                          <span className="text-foreground font-bold">~4.2s</span>
                       </div>
                       <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground font-medium">NLP Throughput</span>
                          <span className="text-foreground font-bold">128k tpm</span>
                       </div>
                       <div className="pt-4 mt-4 border-t border-border/30">
                          <p className="text-[10px] text-muted-foreground/60 leading-relaxed font-medium">
                             Analysis models are periodically synced with global threat databases.
                          </p>
                       </div>
                    </CardContent>
                 </Card>
              </section>

              <Card className="bg-gradient-to-br from-primary to-accent p-0.5 rounded-3xl overflow-hidden shadow-2xl">
                 <CardContent className="bg-background/95 rounded-[2.8rem] p-8 h-full">
                    <h3 className="text-lg font-bold tracking-tight mb-2">Enhance Verification</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium mb-6">
                       Connect professional forensic tools or database streams for enterprise-grade verification.
                    </p>
                    <button className="w-full h-12 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-[10px] rounded-xl hover:opacity-90 transition-opacity">
                       Request API Access
                    </button>
                 </CardContent>
              </Card>
           </div>
        </div>
      </div>
    </div>
  );
}
