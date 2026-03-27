import { BarChart3, Settings, Youtube, Sun, Moon, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

export function Sidebar({ hasData }: { hasData?: boolean }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <aside className="hidden md:flex w-60 flex-col border-r border-border/40 bg-card/40 backdrop-blur-xl h-full shrink-0 z-20">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
            <Youtube className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <span className="font-black text-base tracking-tight text-foreground">C-Stats</span>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold leading-none mt-0.5">Pro Analytics</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2 mb-3">Analytics</p>
        <a
          href="#"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-amber-500/10 text-amber-500 font-semibold text-sm transition-all"
        >
          <BarChart3 className="w-4 h-4 shrink-0" />
          Dashboard
          <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 shadow shadow-emerald-500/50 animate-pulse" />
        </a>
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-5 space-y-3 border-t border-border/40 pt-4">
        {hasData && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-bold text-amber-500">50 Videos Analyzed</span>
          </div>
        )}

        <div className="px-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Theme</p>
          <div className="flex bg-background rounded-xl p-1 border border-border/50 gap-1">
            <button
              onClick={() => setIsDark(false)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg transition-all font-semibold",
                !isDark
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sun className="w-3 h-3" />
              Light
            </button>
            <button
              onClick={() => setIsDark(true)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg transition-all font-semibold",
                isDark
                  ? "bg-zinc-800 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Moon className="w-3 h-3" />
              Dark
            </button>
          </div>
        </div>

        <button className="w-full flex items-center gap-2.5 px-3 py-2 text-muted-foreground text-sm hover:text-foreground hover:bg-muted/50 rounded-xl transition-all">
          <Settings className="w-4 h-4 shrink-0" />
          Settings
        </button>
      </div>
    </aside>
  );
}
