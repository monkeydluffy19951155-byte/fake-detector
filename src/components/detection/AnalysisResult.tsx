import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle, XCircle, AlertTriangle, Shield,
  AlertOctagon, ChevronDown, ChevronUp, Info
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import ConfidenceMeter from '@/components/ui/ConfidenceMeter';
import { AnalysisRecord } from '@/types';

interface AnalysisResultProps {
  result: Partial<AnalysisRecord> & { type: string };
}

export default function AnalysisResult({ result }: AnalysisResultProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getVerdictConfig = () => {
    switch (result.result) {
      case 'real':
        return { 
          icon: CheckCircle, label: 'Likely Authentic', color: 'text-emerald-400',
          bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30',
          gradient: 'from-emerald-500/20 to-green-500/10' 
        };
      case 'fake':
        return { 
          icon: XCircle, label: 'Likely Fake / Manipulated', color: 'text-red-400',
          bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30',
          gradient: 'from-red-500/20 to-orange-500/10' 
        };
      default:
        return { 
          icon: AlertTriangle, label: 'Uncertain - Review Required', color: 'text-yellow-400',
          bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/30',
          gradient: 'from-yellow-500/20 to-amber-500/10' 
        };
    }
  };

  const verdict = getVerdictConfig();
  const VerdictIcon = verdict.icon;

  return (
    <Card className={`glass-effect border ${verdict.borderColor} overflow-hidden shadow-2xl`}>
      <div className={`h-1.5 bg-gradient-to-r ${verdict.gradient}`} />
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12, delay: 0.2 }}
              className={`p-3 rounded-2xl ${verdict.bgColor}`}
            >
              <VerdictIcon className={`w-8 h-8 ${verdict.color}`} />
            </motion.div>
            <div>
              <motion.h3
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className={`text-xl font-bold tracking-tight ${verdict.color}`}
              >
                {verdict.label}
              </motion.h3>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium uppercase tracking-wider">AI Forensic Analysis Complete</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs font-semibold px-3 py-1 bg-secondary/30">
            {result.type?.charAt(0).toUpperCase() + result.type?.slice(1)} Mode
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold tracking-tight uppercase">AI Confidence Metric</span>
          </div>
          <ConfidenceMeter confidence={result.confidence || 0} result={result.result as any} />
        </div>

        {result.summary && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-5 rounded-xl bg-secondary/40 border border-border/50 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-primary/30" />
            <p className="text-sm leading-relaxed text-foreground/90 font-medium italic">"{result.summary}"</p>
          </motion.div>
        )}

        {result.indicators && result.indicators.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold flex items-center gap-2 uppercase tracking-widest text-muted-foreground">
              <Info className="w-4 h-4 text-primary" />
              Technical Indicators
            </h4>
            <div className="grid gap-3">
              {result.indicators.map((indicator, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-secondary/30 border border-border/30 hover:border-border/60 transition-all group"
                >
                  <div className="mt-1">
                    {indicator.status === 'suspicious' && <AlertOctagon className="w-5 h-5 text-red-500" />}
                    {indicator.status === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-500" />}
                    {indicator.status === 'normal' && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-bold text-sm tracking-tight">{indicator.name}</span>
                      <Badge variant="outline" className={`text-[10px] uppercase font-bold py-0 h-4 ${
                        indicator.status === 'suspicious' ? 'border-red-500/30 text-red-400 bg-red-500/5' :
                        indicator.status === 'warning' ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5' :
                        'border-emerald-500/30 text-emerald-400 bg-emerald-500/5'
                      }`}>
                        {indicator.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-snug">{indicator.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {result.analysis_details && (
          <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border-t border-border/30 pt-6">
            <CollapsibleTrigger className="flex items-center justify-between w-full p-4 rounded-xl bg-secondary/20 hover:bg-secondary/40 transition-all border border-transparent hover:border-border/30 group">
              <span className="text-sm font-bold tracking-tight">Full Forensic Report</span>
              <div className="p-1 rounded-full group-hover:bg-primary/10 transition-colors">
                {isOpen ? <ChevronUp className="w-4 h-4 text-primary" /> : <ChevronDown className="w-4 h-4 text-primary" />}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-3 p-5 rounded-xl bg-secondary/10 text-sm leading-relaxed text-muted-foreground border border-border/20 font-medium">
                {result.analysis_details}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {result.fact_check_suggestions && result.fact_check_suggestions.length > 0 && (
          <div className="space-y-3 border-t border-border/30 pt-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Verification Recommendations</h4>
            <div className="flex flex-wrap gap-2">
              {result.fact_check_suggestions.map((suggestion, i) => (
                <div key={i} className="text-xs px-3 py-2 rounded-lg bg-primary/5 text-primary border border-primary/20 font-medium">
                  {suggestion}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
