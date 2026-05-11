import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, X, Upload, Zap, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { geminiService } from '@/lib/gemini';
import { storage } from '@/lib/storage';
import LoadingScanner from '@/components/ui/LoadingScanner';
import AnalysisResult from './AnalysisResult';
import { AnalysisRecord } from '@/types';
import { toast } from 'sonner';

interface ImageDetectorProps {
  onAnalysisComplete?: () => void;
}

export default function ImageDetector({ onAnalysisComplete }: ImageDetectorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Partial<AnalysisRecord> | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [url, setUrl] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);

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
    if (!selectedFile.type.startsWith('image/')) {
      toast.error("Please upload a valid image file.");
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("File sized too large (max 10MB).");
      return;
    }
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsFetchingUrl(true);
    try {
      const response = await fetch(`/api/fetch-content?url=${encodeURIComponent(url)}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }
      
      const contentType = response.headers.get('content-type');
      const isSocial = url.includes('instagram.com') || url.includes('facebook.com') || url.includes('tiktok.com');

      if (contentType && !contentType.startsWith('image/') && !isSocial) {
        toast.warning("This link doesn't seem to point to an image file directly. I'll try to extract the image anyway.");
      }
      
      const blob = await response.blob();
      if (blob.type.includes('html')) {
        throw new Error("Could not extract an image from this page. Try a direct image link (ending in .jpg, .png, etc.) or a supported public post.");
      }
      const filename = url.split('/').pop()?.split('?')[0] || 'remote-image.jpg';
      
      // Infer type if generic or missing
      let type = blob.type;
      if (type === 'application/octet-stream' || !type) {
        if (filename.toLowerCase().endsWith('.jpg') || filename.toLowerCase().endsWith('.jpeg')) type = 'image/jpeg';
        else if (filename.toLowerCase().endsWith('.png')) type = 'image/png';
        else if (filename.toLowerCase().endsWith('.webp')) type = 'image/webp';
        else if (filename.toLowerCase().endsWith('.gif')) type = 'image/gif';
        else type = 'image/jpeg'; // Default guess for image detector
      }
      
      const fetchedFile = new File([blob], filename, { type });
      
      handleFile(fetchedFile);
      setUrl('');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Could not fetch image. Ensure it's a direct, public link.");
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const clearFile = () => { 
    setFile(null); 
    setPreview(null); 
    setResult(null); 
  };

  const analyzeImage = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setResult(null);
    try {
      const analysis = await geminiService.analyzeContent('image', { file });
      const record: AnalysisRecord = {
        id: crypto.randomUUID(),
        type: 'image',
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
      toast.success("Analysis complete.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to analyze image. Please try again.");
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
                dragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border/50 hover:border-primary/30 hover:bg-secondary/30'
              }`}
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                 <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-[0.03]" />
              </div>

              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" 
              />
              
              <div className="relative z-10 space-y-6 py-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-xl border border-white/5">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-bold tracking-tight">Supply Image for Analysis</p>
                  <p className="text-sm text-muted-foreground font-medium">Drag & drop or Click anywhere in this box to upload</p>
                </div>

                <div className="flex flex-wrap justify-center gap-4 pt-2">
                  <div className="px-3 py-1 rounded-full bg-secondary/50 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border border-border/50">JPG/PNG/WebP</div>
                  <div className="px-3 py-1 rounded-full bg-secondary/50 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border border-border/50">MAX 10MB</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-background px-4 text-muted-foreground font-black tracking-widest">OR USE REMOTE SOURCE</span>
              </div>
            </div>

            <div className="max-w-md mx-auto w-full">
              <div className="relative group/input">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground group-focus-within/input:text-primary transition-colors">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <form onSubmit={handleUrlSubmit} className="flex gap-2">
                  <Input
                    type="url"
                    placeholder="Paste a direct image link..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="pl-10 bg-background/50 border-border/50 focus:border-primary/50 transition-all h-12 rounded-xl shadow-sm"
                    disabled={isFetchingUrl}
                  />
                  <Button 
                    type="submit" 
                    size="sm" 
                    className="shrink-0 h-12 w-12 rounded-xl bg-blue-600 text-white hover:bg-blue-500 shadow-xl shadow-blue-500/40 border-none ring-4 ring-white/10 transition-all active:scale-90" 
                    disabled={isFetchingUrl || !url.trim()}
                    title="Fetch Media"
                  >
                    {isFetchingUrl ? (
                      <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Zap className="w-6 h-6 fill-current text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.6)]" />
                    )}
                  </Button>
                </form>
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
                <img src={preview} alt="Preview" className="w-full h-full object-contain bg-black/40" />
                
                {isAnalyzing && (
                  <motion.div 
                    className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-30"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                  >
                    <LoadingScanner />
                  </motion.div>
                )}
                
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

                <div className="absolute bottom-0 inset-x-0 h-1/3 bg-gradient-to-t from-background/90 to-transparent pointer-events-none" />
              </CardContent>
            </Card>

            <div className="flex items-center justify-between gap-4 bg-secondary/20 p-4 rounded-2xl border border-border/50">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center shrink-0 border border-border/50">
                  <ImageIcon className="w-6 h-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate max-w-[200px] tracking-tight">{file?.name}</p>
                  <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">{((file?.size || 0) / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
              <Button 
                onClick={analyzeImage} 
                disabled={isAnalyzing} 
                className="bg-blue-600 text-white hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-blue-500/40 px-10 py-7 rounded-2xl font-black uppercase tracking-[0.2em] text-sm h-auto border-4 border-white/20"
              >
                {isAnalyzing ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing Image...
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 fill-current text-yellow-300 drop-shadow-[0_0_10px_rgba(253,224,71,0.8)]" />
                    Start Image Analysis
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
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="pt-4"
          >
            <AnalysisResult result={{ ...result, type: 'image' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
