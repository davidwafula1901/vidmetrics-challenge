import { useQuery } from "@tanstack/react-query";
import { Users, ExternalLink, TrendingUp } from "lucide-react";
import { formatCompactNumber } from "@/lib/utils";
import { motion } from "framer-motion";

interface RelatedChannel {
  channelId: string;
  title: string;
  customUrl: string;
  thumbnailUrl: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
}

interface RelatedChannelsProps {
  query: string;
  excludeId: string;
  onAnalyze: (url: string) => void;
}

function useRelatedChannels(query: string, excludeId: string) {
  return useQuery<{ channels: RelatedChannel[] }>({
    queryKey: ["related-channels", query, excludeId],
    queryFn: async () => {
      const params = new URLSearchParams({ q: query, excludeId });
      const res = await fetch(`/api/youtube/related?${params}`);
      if (!res.ok) throw new Error("Failed to load related channels");
      return res.json();
    },
    enabled: !!query && !!excludeId,
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

function getMarketBadge(subs: number) {
  if (subs >= 1_000_000) return { label: "Mega", color: "text-[#FF0000] bg-[#FF0000]/10 border-[#FF0000]/20" };
  if (subs >= 100_000) return { label: "Established", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" };
  if (subs >= 10_000) return { label: "Rising", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" };
  return { label: "Micro", color: "text-muted-foreground bg-muted border-border/50" };
}

export function RelatedChannels({ query, excludeId, onAnalyze }: RelatedChannelsProps) {
  const { data, isLoading, error } = useRelatedChannels(query, excludeId);

  if (error || (!isLoading && !data?.channels?.length)) return null;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-4">
        <div className="p-1.5 bg-[#FF0000]/10 rounded-lg border border-[#FF0000]/20">
          <TrendingUp className="w-4 h-4 text-[#FF0000]" />
        </div>
        <div>
          <h3 className="text-base font-medium text-foreground flex items-center gap-2">
            You Might Also Analyze
            <span className="text-[10px] text-[#FF0000] font-medium bg-[#FF0000]/10 px-2 py-0.5 rounded-full border border-[#FF0000]/20 uppercase tracking-wider">
              Similar Channels
            </span>
          </h3>
          <p className="text-[12px] text-muted-foreground">Creators with comparable audience size and content category</p>
        </div>
      </div>

      {/* Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="h-[130px] rounded-xl border border-border/40 bg-card/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {data?.channels.map((ch, i) => {
            const badge = getMarketBadge(ch.subscriberCount);
            return (
              <motion.div
                key={ch.channelId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="group relative flex flex-col p-4 rounded-xl border border-border/40 bg-card/60 hover:border-[#FF0000]/30 hover:bg-card/80 hover:-translate-y-0.5 transition-all duration-200"
              >
                {/* Channel info */}
                <div className="flex items-center gap-2.5 mb-3">
                  <img
                    src={ch.thumbnailUrl}
                    alt={ch.title}
                    className="w-9 h-9 rounded-full object-cover border border-border/50 shrink-0"
                    onError={e => { (e.target as HTMLImageElement).src = "https://placehold.co/40x40/1f1f1f/888?text=YT"; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground truncate leading-tight">{ch.title}</p>
                    {ch.customUrl && (
                      <p className="text-[10px] text-muted-foreground truncate">{ch.customUrl}</p>
                    )}
                  </div>
                </div>

                {/* Stats row */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Users className="w-3 h-3" />
                    {formatCompactNumber(ch.subscriberCount)}
                  </span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${badge.color}`}>
                    {badge.label}
                  </span>
                </div>

                {/* CTA */}
                <div className="flex gap-1.5 mt-auto">
                  <button
                    onClick={() => onAnalyze(ch.customUrl || ch.channelId)}
                    className="flex-1 text-[11px] font-medium py-1.5 rounded-lg bg-[#FF0000]/10 text-[#FF0000] border border-[#FF0000]/20 hover:bg-[#FF0000] hover:text-white transition-all duration-150"
                  >
                    Analyze
                  </button>
                  <a
                    href={`https://youtube.com/channel/${ch.channelId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-7 h-7 flex items-center justify-center rounded-lg border border-border/50 bg-muted/40 text-muted-foreground hover:text-foreground transition-all"
                    title="Open on YouTube"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
