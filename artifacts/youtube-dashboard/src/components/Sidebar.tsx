import { BarChart3, Settings2, Youtube, Sun, Moon, Zap, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import type { RecentSearch } from "@/lib/recent-searches";

interface SidebarProps {
  hasData?: boolean;
  recentSearches?: RecentSearch[];
  onSelectSearch?: (url: string) => void;
}

export function Sidebar({ hasData, recentSearches = [], onSelectSearch }: SidebarProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <aside className="hidden md:flex w-[220px] flex-col border-r border-border/50 bg-card/60 backdrop-blur-xl h-full shrink-0 z-20">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#f97316] flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Youtube className="w-4 h-4 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <span className="font-medium text-sm text-foreground tracking-tight">C-Stats</span>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5 tracking-wide">Pro Analytics</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-2.5 pt-3 pb-1">
        <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground px-2 mb-2">Analytics</p>
        <a
          href="#"
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-[#f97316]/10 text-[#f97316] font-medium text-sm transition-all"
        >
          <BarChart3 className="w-4 h-4 shrink-0" />
          Dashboard
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </a>
      </nav>

      {/* Recent Searches */}
      <div className="flex-1 px-2.5 py-3 overflow-y-auto min-h-0">
        {recentSearches.length > 0 && (
          <>
            <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground px-2 mb-2 flex items-center gap-1.5">
              <Clock className="w-3 h-3" /> Recent
            </p>
            <div className="space-y-0.5">
              {recentSearches.map(s => (
                <button
                  key={s.url + s.searchedAt}
                  onClick={() => onSelectSearch?.(s.url)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-muted/60 transition-all text-left group"
                >
                  <img
                    src={s.thumbnail}
                    alt={s.title}
                    className="w-6 h-6 rounded-full object-cover flex-shrink-0 border border-border/50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground truncate font-medium leading-tight">{s.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{s.customUrl || s.url}</p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Bottom */}
      <div className="px-2.5 pb-4 space-y-2 border-t border-border/40 pt-3">
        {hasData && (
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#f97316]/10 border border-[#f97316]/15">
            <Zap className="w-3 h-3 text-[#f97316] shrink-0" />
            <span className="text-[11px] font-medium text-[#f97316]">50 videos analyzed</span>
          </div>
        )}

        <div>
          <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground px-2 mb-1.5">Theme</p>
          <div className="flex bg-background rounded-lg p-0.5 border border-border/50 gap-0.5">
            <button
              onClick={() => setIsDark(false)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1 text-[11px] py-1.5 rounded-md transition-all font-medium",
                !isDark ? "bg-white text-zinc-800 shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sun className="w-3 h-3" /> Light
            </button>
            <button
              onClick={() => setIsDark(true)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1 text-[11px] py-1.5 rounded-md transition-all font-medium",
                isDark ? "bg-zinc-800 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Moon className="w-3 h-3" /> Dark
            </button>
          </div>
        </div>

        {/* Settings — icon only */}
        <button
          title="Settings"
          className="w-full flex items-center justify-center py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all"
        >
          <Settings2 className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
