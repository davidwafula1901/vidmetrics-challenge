import { Search, Loader2, Download } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onSearch: (url: string) => void;
  isLoading: boolean;
  onDownloadCSV: () => void;
  hasData: boolean;
}

export function Header({ onSearch, isLoading, onDownloadCSV, hasData }: HeaderProps) {
  const [inputVal, setInputVal] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) onSearch(inputVal.trim());
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/40 bg-background/85 backdrop-blur-xl px-6 py-3.5 flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold tracking-tight text-foreground leading-none">Competitor Analysis</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Real-time YouTube channel intelligence</p>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full max-w-[440px]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Paste YouTube URL or @handle…"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            className="w-full pl-9 pr-4 h-9 rounded-lg bg-muted/50 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !inputVal.trim()}
          className={cn(
            "h-9 px-4 rounded-lg text-sm font-semibold transition-all shrink-0 flex items-center gap-2",
            isLoading || !inputVal.trim()
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-amber-500 hover:bg-amber-400 text-black shadow-md shadow-amber-500/20 hover:shadow-amber-500/30"
          )}
        >
          {isLoading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing…</>
          ) : "Analyze"}
        </button>
      </form>

      {hasData && (
        <button
          onClick={onDownloadCSV}
          title="Export CSV"
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-border/50 bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-all shrink-0"
        >
          <Download className="w-4 h-4" />
        </button>
      )}
    </header>
  );
}
