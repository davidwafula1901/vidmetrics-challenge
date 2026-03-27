import { BarChart3, Settings, Youtube, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";

export function Sidebar() {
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
    <div className="hidden md:flex w-64 flex-col border-r border-border bg-card/50 backdrop-blur-xl h-full p-4 justify-between z-20">
      <div>
        <div className="flex items-center gap-3 px-2 py-4 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-yellow-300 flex items-center justify-center shadow-lg shadow-primary/20">
            <Youtube className="w-6 h-6 text-black" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight tracking-tight">C-Stats</h2>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Pro Analytics</p>
          </div>
        </div>

        <nav className="space-y-2">
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary font-medium transition-colors">
            <BarChart3 className="w-5 h-5" />
            Dashboard
          </a>
        </nav>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
          <p className="text-xs text-muted-foreground mb-3">Theme Preference</p>
          <div className="flex bg-background p-1 rounded-lg border border-border">
            <button
              onClick={() => setIsDark(false)}
              className={cn("flex-1 text-xs py-1.5 rounded-md transition-all font-medium", !isDark ? "bg-white text-black shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              Light
            </button>
            <button
              onClick={() => setIsDark(true)}
              className={cn("flex-1 text-xs py-1.5 rounded-md transition-all font-medium", isDark ? "bg-zinc-800 text-white shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              Dark
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-3 px-3 py-2 text-muted-foreground text-sm hover:text-foreground cursor-pointer transition-colors">
          <Settings className="w-4 h-4" />
          Settings
        </div>
      </div>
    </div>
  );
}
