import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trash2, Zap, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { geminiService } from '@/lib/gemini';
import { storage } from '@/lib/storage';
import LoadingScanner from '@/components/ui/LoadingScanner';
import AnalysisResult from './AnalysisResult';
import { AnalysisRecord } from '@/types';
import { toast } from 'sonner';

interface TextDetectorProps {
  onAnalysisComplete?: () => void;
}

export default function TextDetector({ onAnalysisComplete }: TextDetectorProps) {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Partial<AnalysisRecord> | null>(null);

  const examples = [
    {
      title: "Real Narrative",
      description: "Organic storytelling with sensory details.",
      text: "I remember the old oak tree in my grandmother's backyard. It wasn't just a tree; it was a fortress, a spaceship, and a secret meeting place. The summer air always smelled of honeysuckle and freshly cut grass. I still have a scar on my knee from climbing too high, a permanent reminder of a Tuesday in July 1998 when I thought I could touch the clouds."
    },
    {
      title: "AI Generation",
      description: "Typical LLM structure and patterns.",
      text: "The rapid evolution of artificial intelligence has significantly altered the landscape of modern technology. Furthermore, the integration of machine learning algorithms into daily operations provides numerous benefits for efficiency and productivity. In conclusion, while there are challenges to address, the future of AI remains promising for the global economy."
    }
  ];

  const analyzeText = async () => {
    if (!text.trim()) return;
    if (text.length < 50) {
      toast.error("Text content too short for meaningful analysis.");
      return;
    }
    setIsAnalyzing(true);
    setResult(null);
    try {
      const analysis = await geminiService.analyzeContent('text', { text });
      const record: AnalysisRecord = {
        id: crypto.randomUUID(),
        type: 'text',
        created_at: new Date().toISOString(),
        result: analysis.result as any,
        confidence: analysis.confidence || 0,
        summary: analysis.summary || '',
        analysis_details: analysis.analysis_details || '',
        indicators: analysis.indicators || [],
        content_text: text,
        fact_check_suggestions: analysis.fact_check_suggestions || [],
      };
      
      storage.addAnalysis(record);
      setResult(record);
      onAnalysisComplete?.();
      toast.success("Text analysis complete.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to analyze text.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 mb-2 ml-1">
          <FileText className="w-3 h-3" />
          Source Text Material
        </label>
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-br from-primary/30 to-accent/30 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity" />
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste news article, social media post, or any text to verify for misinformation or bias..."
            className="min-h-[240px] bg-secondary/30 backdrop-blur-md border-border/50 rounded-2xl resize-none text-base leading-relaxed p-6 relative z-10 focus:ring-primary/30 focus:border-primary/50 transition-all font-medium"
            disabled={isAnalyzing}
          />
          <div className="absolute bottom-4 right-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-background/50 px-3 py-1 rounded-full border border-border/30 z-20">
            {text.length} CHARACTERS
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Try an Example</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {examples.map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setText(ex.text)}
              className="flex flex-col items-start text-left p-4 rounded-xl bg-secondary/20 border border-border/30 hover:border-primary/50 hover:bg-secondary/40 transition-all group"
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span className="text-[10px] font-black uppercase tracking-wider">{ex.title}</span>
              </div>
              <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">{ex.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          onClick={() => { setText(''); setResult(null); }} 
          disabled={!text || isAnalyzing} 
          className="text-muted-foreground hover:text-foreground font-bold uppercase tracking-widest text-[10px]"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Reset Input
        </Button>
        <Button 
          onClick={analyzeText} 
          disabled={!text.trim() || isAnalyzing} 
          className="bg-gradient-to-r from-emerald-500 to-primary hover:opacity-90 transition-all shadow-lg px-8 py-6 rounded-xl font-bold uppercase tracking-widest text-xs h-auto"
        >
          {isAnalyzing ? (
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Parsing NLP Data
             </div>
          ) : (
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Verify Statement
            </div>
          )}
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {isAnalyzing && (
          <motion.div 
            key="loading"
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="bg-secondary/20 rounded-2xl py-8 border border-border/50"
          >
            <LoadingScanner />
          </motion.div>
        )}
        
        {result && !isAnalyzing && (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }} 
          >
            <AnalysisResult result={{ ...result, type: 'text' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
