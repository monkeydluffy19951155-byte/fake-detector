import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, X, Play, Pause, Upload, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { geminiService } from '@/lib/gemini';
import { storage } from '@/lib/storage';
import LoadingScanner from '@/components/ui/LoadingScanner';
import AnalysisResult from './AnalysisResult';
import { AnalysisRecord } from '@/types';
import { toast } from 'sonner';

interface VideoDetectorProps {
  onAnalysisComplete?: () => void;
}

export default function VideoDetector({ onAnalysisComplete }: VideoDetectorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Partial<AnalysisRecord> | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleFile = (selectedFile: File) => {
    if (!selectedFile.type.startsWith('video/')) {
       toast.error("Please upload a valid video file.");
       return;
    }
    if (selectedFile.size > 50 * 1024 * 1024) {
      toast.error("Video too large (max 50MB).");
      return;
    }
    setFile(selectedFile); 
    setPreview(URL.createObjectURL(selectedFile)); 
    setResult(null); 
    setIsPlaying(false);
  };

  const clearFile = () => { 
    setFile(null); 
    setPreview(null); 
    setResult(null); 
    setIsPlaying(false); 
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const analyzeVideo = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setResult(null);
    try {
      const analysis = await geminiService.analyzeContent('video', { file });
      const record: AnalysisRecord = {
        id: crypto.randomUUID(),
        type: 'video',
        created_at: new Date().toISOString(),
        result: analysis.result as any,
        confidence: analysis.confidence || 0,
        summary: analysis.summary || '',
        analysis_details: analysis.analysis_details || '',
        indicators: analysis.indicators || [],
        fact_check_suggestions: analysis.fact_check_suggestions || [],
      };
      
      storage.addAnalysis(record);
      setResult(record);
      onAnalysisComplete?.();
      toast.success("Video forensic analysis complete.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to analyze video.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div 
            key="upload" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div
              className={`relative border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-500 overflow-hidden group ${
                dragActive ? 'border-accent bg-accent/5 scale-[1.01]' : 'border-border/50 hover:border-accent/30 hover:bg-secondary/30'
              }`}
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                 <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-accent)_0%,_transparent_70%)] opacity-[0.03]" />
              </div>

              <input 
                type="file" 
                accept="video/*" 
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" 
              />
              
              <div className="relative z-10 space-y-6 py-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-xl border border-white/5">
                  <Upload className="w-8 h-8 text-accent" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-bold tracking-tight">Supply Video for Forensic Scanning</p>
                  <p className="text-sm text-muted-foreground font-medium">Drag & drop or Click anywhere in this box to upload</p>
                </div>

                <div className="flex flex-wrap justify-center gap-4 pt-2">
                  <div className="px-3 py-1 rounded-full bg-secondary/50 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border border-border/50">MP4 / WEBM / MOV</div>
                  <div className="px-3 py-1 rounded-full bg-secondary/50 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border border-border/50">MAX 50MB</div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="preview" 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0, scale: 0.95 }} 
            className="space-y-6"
          >
            <Card className="glass-effect overflow-hidden border-border/50 shadow-2xl group">
              <CardContent className="p-0 relative h-[400px]">
                <video 
                  ref={videoRef} 
                  src={preview} 
                  className="w-full h-full object-contain bg-black/40" 
                  onEnded={() => setIsPlaying(false)} 
                />
                
                {isAnalyzing && (
                  <motion.div 
                    className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-30"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                  >
                    <LoadingScanner />
                  </motion.div>
                )}

                <div className="absolute bottom-4 left-4 z-40 flex items-center gap-2">
                   {!isAnalyzing && (
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      className="bg-background/80 backdrop-blur-md border border-border/50 transition-all rounded-full w-12 h-12" 
                      onClick={togglePlay}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                    </Button>
                  )}
                </div>
                
                {!isAnalyzing && (
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="absolute top-4 right-4 bg-background/80 hover:bg-destructive hover:text-white backdrop-blur-md border border-border/50 z-20 transition-all rounded-full" 
                    onClick={clearFile}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}

                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,_rgba(var(--primary),0.05),transparent_70%)] pointer-events-none" />
              </CardContent>
            </Card>

            <div className="flex items-center justify-between gap-4 bg-secondary/20 p-4 rounded-2xl border border-border/50">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center shrink-0 border border-border/50">
                  <Video className="w-6 h-6 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate max-w-[200px] tracking-tight">{file?.name}</p>
                  <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">{((file?.size || 0) / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
              <Button 
                onClick={analyzeVideo} 
                disabled={isAnalyzing} 
                className="bg-blue-600 text-white hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-blue-500/40 px-10 py-7 rounded-2xl font-black uppercase tracking-[0.2em] text-sm h-auto border-4 border-white/20"
              >
                {isAnalyzing ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing Video...
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 fill-current text-yellow-300 drop-shadow-[0_0_10px_rgba(253,224,71,0.8)]" />
                    Start Video Analysis
                  </div>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {result && !isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }} 
            className="pt-4"
          >
            <AnalysisResult result={{ ...result, type: 'video' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
