import { Search, Loader2, Download, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { RecentSearch } from "@/lib/recent-searches";

interface HeaderProps {
  onSearch: (url: string) => void;
  isLoading: boolean;
  onDownloadCSV: () => void;
  hasData: boolean;
  recentSearches?: RecentSearch[];
}

export function Header({ onSearch, isLoading, onDownloadCSV, hasData, recentSearches = [] }: HeaderProps) {
  const [inputVal, setInputVal] = useState("");
  const [showRecent, setShowRecent] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) { onSearch(inputVal.trim()); setShowRecent(false); }
  };

  const handleSelect = (url: string) => {
    setInputVal(url);
    onSearch(url);
    setShowRecent(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setShowRecent(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-border/40 bg-background/90 backdrop-blur-xl px-4 md:px-6 py-3 flex flex-col gap-2">
      <div className="flex items-center gap-3">
        {/* Title — hidden on mobile to save space */}
        <div className="hidden sm:block flex-1 min-w-0">
          <h1 className="text-[15px] font-medium text-foreground leading-none">Competitor Analysis</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Real-time YouTube channel intelligence</p>
        </div>

        <div ref={wrapRef} className="relative flex-1 max-w-[520px]">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Search channel URL or @handle…"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onFocus={() => recentSearches.length > 0 && setShowRecent(true)}
                className="w-full pl-9 pr-3 h-9 rounded-lg bg-muted/50 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/25 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !inputVal.trim()}
              className={cn(
                "h-9 px-4 rounded-lg text-sm font-medium transition-all shrink-0 flex items-center gap-1.5",
                isLoading || !inputVal.trim()
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-amber-500 hover:bg-amber-400 text-black shadow-sm shadow-amber-500/20"
              )}
            >
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing</> : "Analyze"}
            </button>
          </form>

          {/* Recent Searches Dropdown */}
          {showRecent && recentSearches.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-card border border-border/60 rounded-xl shadow-xl shadow-black/20 overflow-hidden z-50">
              <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground px-4 py-2 border-b border-border/40">
                Recent Searches
              </p>
              {recentSearches.map(s => (
                <button
                  key={s.url + s.searchedAt}
                  onClick={() => handleSelect(s.url)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition-all text-left"
                >
                  <img src={s.thumbnail} alt={s.title} className="w-7 h-7 rounded-full object-cover border border-border/50 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate font-medium">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{s.customUrl || s.url}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Mobile recent toggle */}
        {recentSearches.length > 0 && (
          <button
            className="md:hidden h-9 w-9 flex items-center justify-center rounded-lg border border-border/50 bg-muted/50 text-muted-foreground hover:text-foreground transition-all shrink-0"
            onClick={() => setShowRecent(p => !p)}
            title="Recent searches"
          >
            <ChevronDown className={cn("w-4 h-4 transition-transform", showRecent && "rotate-180")} />
          </button>
        )}

        {hasData && (
          <button
            onClick={onDownloadCSV}
            title="Export CSV"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-border/50 bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-all shrink-0"
          >
            <Download className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Mobile recent searches row */}
      {showRecent && recentSearches.length > 0 && (
        <div className="md:hidden flex gap-2 overflow-x-auto pb-1">
          {recentSearches.map(s => (
            <button
              key={s.url + s.searchedAt}
              onClick={() => handleSelect(s.url)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/50 bg-muted/40 text-xs text-foreground whitespace-nowrap hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all shrink-0"
            >
              <img src={s.thumbnail} alt="" className="w-4 h-4 rounded-full object-cover" />
              {s.title}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
