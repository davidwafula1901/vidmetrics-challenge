import { Search, Loader2, Download } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useState } from "react";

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
    if (inputVal.trim()) {
      onSearch(inputVal.trim());
    }
  };

  return (
    <header className="sticky top-0 z-10 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl px-4 md:px-8 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Competitor Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">Deep dive into channel performance and engagement.</p>
      </div>

      <div className="flex w-full md:w-auto items-center gap-3">
        <form onSubmit={handleSubmit} className="relative w-full md:w-[400px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Paste YouTube URL or @handle..." 
            className="pl-10 pr-24 bg-card/50 backdrop-blur-sm"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
          <Button 
            type="submit" 
            size="sm" 
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8"
            disabled={isLoading || !inputVal.trim()}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Analyze"}
          </Button>
        </form>

        {hasData && (
          <Button variant="outline" size="icon" onClick={onDownloadCSV} className="shrink-0" title="Export CSV">
            <Download className="w-4 h-4 text-foreground" />
          </Button>
        )}
      </div>
    </header>
  );
}
