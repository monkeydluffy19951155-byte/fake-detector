import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, Search, Filter, Trash2, ChevronDown, ChevronUp, Image as ImageIcon, Video, FileText, BadgeInfo, CheckCircle, XCircle, AlertTriangle, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { storage } from '@/lib/storage';
import { AnalysisRecord, ContentType, DetectionResult } from '@/types';
import ConfidenceMeter from '@/components/ui/ConfidenceMeter';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<ContentType | 'all'>('all');
  const [filterResult, setFilterResult] = useState<DetectionResult | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setAnalyses(storage.getAnalyses());
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = storage.deleteAnalysis(id);
    setAnalyses(updated);
  };

  const handleDownloadPDF = (e: React.MouseEvent, analysis: AnalysisRecord) => {
    e.stopPropagation();
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Forensic Analysis Report', 14, 22);
    
    // Metadata
    doc.setFontSize(10);
    doc.text(`Session ID: ${analysis.id}`, 14, 32);
    doc.text(`Date: ${new Date(analysis.created_at).toLocaleString()}`, 14, 38);
    doc.text(`Content Type: ${analysis.type.toUpperCase()}`, 14, 44);
    doc.text(`Verdict: ${analysis.result.toUpperCase()}`, 14, 50);
    doc.text(`Confidence: ${analysis.confidence.toFixed(1)}%`, 14, 56);

    // Summary
    doc.setFontSize(14);
    doc.text('AI Summary', 14, 66);
    doc.setFontSize(10);
    const splitSummary = doc.splitTextToSize(analysis.summary || 'N/A', 180);
    doc.text(splitSummary, 14, 72);

    let yPos = 72 + (splitSummary.length * 5) + 10;

    // Detailed Analysis
    doc.setFontSize(14);
    doc.text('Detailed Analysis', 14, yPos);
    doc.setFontSize(10);
    const splitDetails = doc.splitTextToSize(analysis.analysis_details || 'N/A', 180);
    doc.text(splitDetails, 14, yPos + 6);
    yPos = yPos + 6 + (splitDetails.length * 5) + 10;

    // Indicators Table
    if (analysis.indicators && analysis.indicators.length > 0) {
      const tableData = analysis.indicators.map(ind => [
        ind.name,
        ind.status.toUpperCase()
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Indicator', 'Status']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] }
      });
    }

    doc.save(`Analysis_Report_${analysis.id.substring(0,8)}.pdf`);
  };

  const filteredAnalyses = analyses.filter(a => {
    const matchesSearch = 
      (a.summary?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (a.content_text?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (a.id.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'all' || a.type === filterType;
    const matchesResult = filterResult === 'all' || a.result === filterResult;
    return matchesSearch && matchesType && matchesResult;
  });

  const getTypeIcon = (type: string) => {
    if (type === 'image') return <ImageIcon className="w-5 h-5" />;
    if (type === 'video') return <Video className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const getResultBadge = (result: string) => {
    if (result === 'real') return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 uppercase text-[10px] font-black">Authentic</Badge>;
    if (result === 'fake') return <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30 uppercase text-[10px] font-black">Manipulated</Badge>;
    return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/30 uppercase text-[10px] font-black">Uncertain</Badge>;
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-2">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-primary font-bold uppercase tracking-[0.2em] text-[10px]"
            >
              <History className="w-4 h-4" />
              Forensic Log
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-black tracking-tight leading-none"
            >
              Session <span className="gradient-text">Archive</span>
            </motion.h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-secondary/20 p-2 rounded-2xl border border-border/30 backdrop-blur-md">
             <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Filter records..." 
                  className="pl-11 pr-4 bg-background/50 border-border/30 h-10 w-[240px] rounded-xl text-sm focus:ring-primary/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             
             <div className="h-6 w-px bg-border/50 hidden sm:block" />

             <div className="flex items-center gap-1">
                {['all', 'image', 'video', 'text'].map((t) => (
                   <button
                     key={t}
                     onClick={() => setFilterType(t as any)}
                     className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                       filterType === t ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:bg-secondary/40'
                     }`}
                   >
                      {t}
                   </button>
                ))}
             </div>
          </div>
        </div>

        <div className="space-y-4">
           {filteredAnalyses.length > 0 ? (
              filteredAnalyses.map((analysis, index) => (
                <motion.div
                  key={analysis.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group"
                >
                  <Card className={`glass-effect border-border/50 transition-all duration-500 overflow-hidden ${expandedId === analysis.id ? 'ring-2 ring-primary/30 shadow-2xl' : 'hover:bg-secondary/30'}`}>
                    <div 
                      className="p-6 cursor-pointer"
                      onClick={() => setExpandedId(expandedId === analysis.id ? null : analysis.id)}
                    >
                      <div className="flex items-center gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-border/50 transition-all ${
                          analysis.result === 'real' ? 'bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20' : 
                          analysis.result === 'fake' ? 'bg-red-500/10 text-red-400 group-hover:bg-red-500/20' : 
                          'bg-yellow-500/10 text-yellow-400 group-hover:bg-yellow-500/20'
                        }`}>
                          {getTypeIcon(analysis.type)}
                        </div>

                        <div className="flex-1 min-w-0">
                           <div className="flex items-center gap-3 mb-1">
                              <span className="text-xs font-black uppercase tracking-widest">Session ID: {analysis.id.substring(0, 8)}</span>
                              <div className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{new Date(analysis.created_at).toLocaleString()}</span>
                           </div>
                           <h3 className="font-bold tracking-tight text-lg mb-1 truncate">
                              {analysis.content_text ? analysis.content_text.substring(0, 100) : `${analysis.type.charAt(0).toUpperCase() + analysis.type.slice(1)} Forensics Data`}
                           </h3>
                           <div className="flex items-center gap-4">
                              {getResultBadge(analysis.result)}
                              <div className="flex items-center gap-1.5">
                                 <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                 <span className="text-[10px] font-black tracking-tight">{analysis.confidence.toFixed(1)}% Confidence</span>
                              </div>
                           </div>
                        </div>

                        <div className="flex items-center gap-2">
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             className="text-muted-foreground hover:text-blue-500 hover:bg-blue-500/10 rounded-full h-10 w-10"
                             onClick={(e) => handleDownloadPDF(e, analysis)}
                             title="Download PDF Report"
                           >
                              <Download className="w-4 h-4" />
                           </Button>
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full h-10 w-10"
                             onClick={(e) => handleDelete(e, analysis.id)}
                           >
                              <Trash2 className="w-4 h-4" />
                           </Button>
                           <div className={`p-1 rounded-full transition-all ${expandedId === analysis.id ? 'rotate-180 bg-primary/10 text-primary' : 'text-muted-foreground'}`}>
                              <ChevronDown className="w-5 h-5" />
                           </div>
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                       {expandedId === analysis.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-secondary/20 border-t border-border/30 overflow-hidden"
                          >
                             <div className="p-8 grid md:grid-cols-2 gap-12">
                                <div className="space-y-6">
                                   <div className="space-y-4">
                                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                         <BadgeInfo className="w-4 h-4" /> AI Summary
                                      </h4>
                                      <p className="text-sm font-medium italic leading-relaxed text-foreground/80 bg-background/40 p-5 rounded-2xl border border-border/30">
                                         {analysis.summary}
                                      </p>
                                   </div>
                                   
                                   <div className="space-y-4 pt-4 border-t border-border/30">
                                      <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Confidence Metric</h4>
                                      <ConfidenceMeter confidence={analysis.confidence} result={analysis.result} />
                                   </div>
                                </div>

                                <div className="space-y-6">
                                   <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Detailed Forensic Breakdown</h4>
                                   <ScrollArea className="h-[240px] rounded-xl border border-border/30 bg-background/40 p-6">
                                      <div className="space-y-6">
                                         <div className="space-y-2">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Analysis</p>
                                            <p className="text-xs leading-relaxed text-muted-foreground font-medium">{analysis.analysis_details}</p>
                                         </div>

                                         {analysis.indicators.length > 0 && (
                                            <div className="space-y-3 pt-4 border-t border-border/30">
                                               <p className="text-[10px] font-black uppercase tracking-widest text-primary">Key Indicators</p>
                                               <div className="grid gap-2">
                                                  {analysis.indicators.map((ind, i) => (
                                                     <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
                                                        <span className="text-[11px] font-bold">{ind.name}</span>
                                                        <Badge variant="outline" className={`text-[9px] uppercase font-bold tracking-tighter ${
                                                           ind.status === 'suspicious' ? 'text-red-400 border-red-400/30' : 
                                                           ind.status === 'warning' ? 'text-yellow-400 border-yellow-400/30' : 
                                                           'text-emerald-400 border-emerald-400/30'
                                                        }`}>
                                                           {ind.status}
                                                        </Badge>
                                                     </div>
                                                  ))}
                                               </div>
                                            </div>
                                         )}
                                      </div>
                                   </ScrollArea>

                                   {analysis.fact_check_suggestions && analysis.fact_check_suggestions.length > 0 && (
                                      <div className="flex flex-wrap gap-2">
                                         {analysis.fact_check_suggestions.map((s, i) => (
                                            <Badge key={i} variant="secondary" className="text-[9px] uppercase font-black tracking-widest bg-primary/5 text-primary border-primary/20">
                                               {s}
                                            </Badge>
                                         ))}
                                      </div>
                                   )}
                                </div>
                             </div>
                          </motion.div>
                       )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              ))
           ) : (
              <div className="text-center py-24 bg-secondary/20 rounded-3xl border-2 border-dashed border-border/50">
                 <History className="w-16 h-16 text-muted-foreground/30 mx-auto mb-6" />
                 <h2 className="text-xl font-bold tracking-tight mb-2">No Records in Current View</h2>
                 <p className="text-sm text-muted-foreground font-medium">Try adjusting your search or filters to locate sessions.</p>
                 <Button 
                   variant="outline" 
                   className="mt-6 font-bold uppercase tracking-widest text-[10px] rounded-xl"
                   onClick={() => { setSearchTerm(''); setFilterType('all'); setFilterResult('all'); }}
                 >
                    Clear All Filters
                 </Button>
              </div>
           )}
        </div>
      </div>
    </div>
  );
}
