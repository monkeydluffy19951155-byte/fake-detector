import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Type, Image as ImageIcon, Video, FileText, Sparkles, AlertCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ImageDetector from '@/components/detection/ImageDetector';
import VideoDetector from '@/components/detection/VideoDetector';
import TextDetector from '@/components/detection/TextDetector';
import RecentAnalyses from '@/components/dashboard/RecentAnalyses';
import { storage } from '@/lib/storage';
import { AnalysisRecord } from '@/types';

export default function Home() {
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);

  const loadData = useCallback(() => {
    setAnalyses(storage.getAnalyses());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="container mx-auto px-4 py-12 scroll-smooth">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-6 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
          >
            <Sparkles className="w-3 h-3" />
            Precision Content Verification
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black tracking-tight leading-[0.9]"
          >
            Fake <br />
            <span className="gradient-text">Detector.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground font-medium max-w-xl mx-auto"
          >
            Unmask Deepfakes, AI-generated fabrications, and misinformation using 
            Gemini's cutting-edge forensic analysis engine.
          </motion.p>
        </div>

        {/* Main Interface */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-accent/30 rounded-[2.5rem] blur-2xl opacity-10" />
          
          <Card className="glass-effect border-border/50 rounded-[2rem] overflow-hidden shadow-2xl relative z-10">
            <CardContent className="p-0">
              <Tabs defaultValue="image" className="w-full">
                <div className="border-b border-border/30 px-6 py-2 bg-secondary/20">
                  <TabsList className="bg-transparent h-16 w-full justify-start gap-4">
                    <TabsTrigger value="image" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/30 h-11 px-6 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all gap-2">
                       <ImageIcon className="w-4 h-4" /> Image
                    </TabsTrigger>
                    <TabsTrigger value="video" className="data-[state=active]:bg-accent/10 data-[state=active]:text-accent border border-transparent data-[state=active]:border-accent/30 h-11 px-6 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all gap-2">
                       <Video className="w-4 h-4" /> Video
                    </TabsTrigger>
                    <TabsTrigger value="text" className="data-[state=active]:bg-emerald-500/10 data-[state=active]:text-emerald-400 border border-transparent data-[state=active]:border-emerald-500/30 h-11 px-6 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all gap-2">
                       <FileText className="w-4 h-4" /> Text
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="p-8">
                   <TabsContent value="image" className="mt-0 focus-visible:outline-none">
                      <ImageDetector onAnalysisComplete={loadData} />
                   </TabsContent>
                   <TabsContent value="video" className="mt-0 focus-visible:outline-none">
                      <VideoDetector onAnalysisComplete={loadData} />
                   </TabsContent>
                   <TabsContent value="text" className="mt-0 focus-visible:outline-none">
                      <TextDetector onAnalysisComplete={loadData} />
                   </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>

        {/* Dashboard Preview */}
        <div className="grid md:grid-cols-2 gap-8 items-start">
           <motion.div
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.3 }}
           >
              <RecentAnalyses analyses={analyses} />
           </motion.div>

           <motion.div
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.4 }}
             className="space-y-6"
           >
              <Card className="glass-effect border-border/50">
                 <CardContent className="p-8">
                    <div className="flex items-center gap-4 mb-6">
                       <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                          <AlertCircle className="w-6 h-6 text-primary" />
                       </div>
                       <div>
                          <h3 className="text-lg font-bold tracking-tight">Detection Logic</h3>
                          <p className="text-xs text-muted-foreground font-medium">Multimodal Forensic Methods</p>
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div className="p-4 rounded-xl bg-secondary/30 border border-border/30 hover:bg-secondary/40 transition-colors">
                          <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-1">Visual Invariants</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">Scanning for facial asymmetries, spectral noise patterns, and lighting inconsistencies common in GAN outputs.</p>
                       </div>
                       <div className="p-4 rounded-xl bg-secondary/30 border border-border/30 hover:bg-secondary/40 transition-colors">
                          <p className="text-[10px] uppercase font-black text-accent tracking-widest mb-1">Semantic Coherence</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">Analyzing temporal stability in video frames and logical flow in text to detect synthetically generated content.</p>
                       </div>
                    </div>
                 </CardContent>
              </Card>
           </motion.div>
        </div>
      </div>
    </div>
  );
}
