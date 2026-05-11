import { motion } from 'motion/react';
import { Progress } from "@/components/ui/progress";

interface ConfidenceMeterProps {
  confidence: number;
  result: 'real' | 'fake' | 'uncertain';
}

export default function ConfidenceMeter({ confidence, result }: ConfidenceMeterProps) {
  const getColor = () => {
    if (result === 'real') return 'bg-emerald-500';
    if (result === 'fake') return 'bg-red-500';
    return 'bg-yellow-500';
  };

  return (
    <div className="relative w-full max-w-xs mx-auto pt-14">
      <motion.div
        className="absolute bottom-10 text-2xl font-black tracking-tighter"
        initial={{ left: '0%', opacity: 0 }}
        animate={{ left: `${Math.min(confidence, 78)}%`, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <span className={`${result === 'real' ? 'text-emerald-700' : result === 'fake' ? 'text-red-400' : 'text-yellow-400'} drop-shadow-sm`}>
          {confidence.toFixed(1)}%
        </span>
      </motion.div>
      
      <div className="relative">
        <Progress value={confidence} className="h-4 bg-secondary shadow-inner" indicatorColor={getColor()} />
      </div>

      <div className="flex justify-between mt-2 text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
