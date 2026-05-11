import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import AnimatedBackground from '../ui/AnimatedBackground';

export default function AppLayout() {
  return (
    <div className="min-h-screen relative font-sans">
      <AnimatedBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t border-border/50 py-8 mt-12 bg-background/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 text-center space-y-2">
            <p className="text-sm text-muted-foreground font-medium">
              Fake Detector — Powered by Gemini 3 Flash
            </p>
            <p className="text-[11px] text-muted-foreground/60 max-w-lg mx-auto">
              This application uses advanced AI vision and NLP models to estimate the authenticity of digital content. 
              AI results are estimates and should be used as part of a broader verification process.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
