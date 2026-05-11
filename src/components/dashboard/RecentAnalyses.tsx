import { motion } from 'motion/react';
import { Image, Video, FileText, CheckCircle, XCircle, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AnalysisRecord } from '@/types';
import { Link } from 'react-router-dom';

interface RecentAnalysesProps {
  analyses: AnalysisRecord[];
}

export default function RecentAnalyses({ analyses }: RecentAnalysesProps) {
  const getTypeIcon = (type: string) => {
    if (type === 'image') return <Image className="w-4 h-4" />;
    if (type === 'video') return <Video className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const getResultConfig = (result: string) => {
    if (result === 'real') return { icon: <CheckCircle className="w-4 h-4 text-emerald-400" />, badge: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' };
    if (result === 'fake') return { icon: <XCircle className="w-4 h-4 text-red-400" />, badge: 'border-red-500/30 text-red-400 bg-red-500/5' };
    return { icon: <AlertTriangle className="w-4 h-4 text-yellow-400" />, badge: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5' };
  };

  if (!analyses?.length) {
    return (
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Analysis Stream
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground bg-secondary/20 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-bold">No Records Found</p>
            <p className="text-[10px] mt-1 font-medium italic opacity-60">Supply content for analysis to populate data.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-effect border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          Recent Ingestions
        </CardTitle>
        <Link to="/history">
           <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-widest cursor-pointer hover:bg-primary/10 transition-colors">
              Full Log <ArrowRight className="w-3 h-3 ml-1" />
           </Badge>
        </Link>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[360px] pr-4">
          <div className="space-y-3">
            {analyses.slice(0, 10).map((analysis, index) => {
              const rc = getResultConfig(analysis.result);
              return (
                <motion.div
                  key={analysis.id}
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 border border-transparent hover:border-border/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-background/50 flex items-center justify-center shrink-0 border border-border/30 group-hover:scale-105 transition-transform">{getTypeIcon(analysis.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm tracking-tight capitalize">{analysis.type} Session</span>
                      {rc.icon}
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate uppercase tracking-widest font-bold opacity-60">
                      {analysis.content_text ? analysis.content_text.substring(0, 50) + '...' : `Ingested ${analysis.type} file`}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-widest py-0 h-5 px-3 border-border/30 ${rc.badge}`}>{analysis.result}</Badge>
                    <div className="flex items-center gap-1.5">
                       <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                       <span className="text-[10px] font-black tracking-tight">{analysis.confidence?.toFixed(0)}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
