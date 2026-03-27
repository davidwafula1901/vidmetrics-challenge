import { BarChart3, Settings, Youtube, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export function Sidebar({ hasData = false }: { hasData?: boolean }) {
  const [isDark, setIsDark] = useState(true);

  // Initialize theme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className="hidden md:flex w-64 flex-col border-r border-border/50 bg-card/60 backdrop-blur-2xl h-full p-4 justify-between z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div>
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <motion.div 
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }} 
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-yellow-300 flex items-center justify-center shadow-lg shadow-primary/20 relative"
          >
            <Youtube className="w-6 h-6 text-black" strokeWidth={2.5} />
            {hasData && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-card rounded-full animate-pulse" />
            )}
          </motion.div>
          <div>
            <h2 className="font-bold text-lg leading-tight tracking-tight text-foreground">C-Stats</h2>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">Pro Analytics</p>
          </div>
        </div>

        <div className="mb-4 px-3">
          <p className="text-xs font-bold text-muted-foreground/60 tracking-widest mb-2 uppercase">Analytics</p>
        </div>

        <nav className="space-y-2">
          <a href="#" className="relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-primary font-bold overflow-hidden group border border-primary/20">
            <div className="absolute inset-0 bg-primary/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-yellow-500/10 to-transparent translate-x-[-100%] animate-shimmer" />
            <BarChart3 className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Dashboard</span>
            
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
          </a>
        </nav>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-muted/30 border border-border/40 backdrop-blur-sm">
          <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Theme</p>
          <div className="flex bg-background/80 p-1 rounded-lg border border-border/50 shadow-inner">
            <button
              onClick={() => setIsDark(false)}
              className={cn("flex-1 text-xs py-1.5 rounded-md transition-all font-bold", !isDark ? "bg-white text-black shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              Light
            </button>
            <button
              onClick={() => setIsDark(true)}
              className={cn("flex-1 text-xs py-1.5 rounded-md transition-all font-bold", isDark ? "bg-zinc-800 text-white shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              Dark
            </button>
          </div>
          
          {hasData && (
            <div className="mt-4 pt-4 border-t border-border/40 flex items-center justify-center gap-2 bg-emerald-500/5 rounded-lg py-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Live Data</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3 px-3 py-2 text-muted-foreground font-bold text-sm hover:text-foreground cursor-pointer transition-colors rounded-lg hover:bg-muted/50">
          <Settings className="w-4 h-4" />
          Settings
        </div>
      </div>
    </div>
  );
}
