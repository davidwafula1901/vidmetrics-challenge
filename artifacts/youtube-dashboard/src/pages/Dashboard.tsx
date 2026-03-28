import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle, Users, Eye, Activity, Target, TrendingUp,
  TrendingDown, Video, Calendar, Flame, Star, Clock3,
  BarChart2, Heart, Youtube,
} from "lucide-react";

import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { KpiCard } from "@/components/KpiCard";
import { Charts } from "@/components/Charts";
import { Outliers } from "@/components/Outliers";
import { VideoTable } from "@/components/VideoTable";
import { RelatedChannels } from "@/components/RelatedChannels";

import { useChannelData, exportToCSV } from "@/hooks/use-youtube";
import { formatCompactNumber } from "@/lib/utils";
import { computeInsights } from "@/lib/insights";
import {
  loadRecentSearches,
  saveRecentSearch,
  type RecentSearch,
} from "@/lib/recent-searches";

const SUGGESTIONS = ["@mkbhd", "@linustechtips", "@veritasium"];

/* ─── Insight Stat card ─────────────────────────────────────────────────── */
function InsightBadge({
  icon: Icon,
  label,
  value,
  sub,
  up,
  accent,
}: {
  icon: any;
  label: string;
  value: string;
  sub?: string;
  up?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-border/40 bg-card/50 hover:bg-card/80 transition-colors">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${accent ? "bg-[#f97316]/10" : "bg-amber-500/10"}`}>
        <Icon className={`w-4 h-4 ${accent ? "text-[#f97316]" : "text-amber-500"}`} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground font-medium mb-0.5">{label}</p>
        <p className="text-[15px] font-medium text-foreground leading-tight">{value}</p>
        {sub && (
          <p className={`text-[11px] mt-0.5 font-medium flex items-center gap-0.5 ${up === true ? "text-emerald-500" : up === false ? "text-red-400" : "text-muted-foreground"}`}>
            {up === true && <TrendingUp className="w-3 h-3" />}
            {up === false && <TrendingDown className="w-3 h-3" />}
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

/* ─── Steps guide ───────────────────────────────────────────────────────── */
const STEPS = [
  { n: 1, title: "Search Channel", desc: "Find any public YouTube creator to decode their success." },
  { n: 2, title: "Analyze Metrics", desc: "Get deep insights on engagement, views, and upload frequency." },
  { n: 3, title: "Spot Trends", desc: "See their highest performing videos to adapt your own strategy." },
];

/* ─── Footer ────────────────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer className="mt-16 py-6 border-t border-border/40 text-center">
      <p className="text-[13px] text-muted-foreground flex items-center justify-center gap-1.5">
        Made with{" "}
        <span className="text-[#f97316]">
          <Heart className="w-3.5 h-3.5 inline fill-[#f97316]" />
        </span>{" "}
        by{" "}
        <span className="font-medium text-foreground">David Wafula</span>
      </p>
    </footer>
  );
}

/* ─── Dashboard ─────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [channelUrl, setChannelUrl] = useState("");
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(() =>
    loadRecentSearches()
  );
  const scrollRef = useRef<HTMLElement>(null);
  const { data, isLoading, error } = useChannelData(channelUrl);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [channelUrl]);

  useEffect(() => {
    if (data?.channel && channelUrl) {
      const updated = saveRecentSearch({
        url: channelUrl,
        title: data.channel.title,
        thumbnail: data.channel.thumbnailUrl,
        customUrl: data.channel.customUrl,
      });
      setRecentSearches(updated);
    }
  }, [data?.channel?.title]);

  const insights = data ? computeInsights(data.videos) : null;

  const handleDownload = async () => {
    if (data?.videos && data?.channel) await exportToCSV(data.videos, data.channel.title);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar hasData={!!data} recentSearches={recentSearches} onSelectSearch={setChannelUrl} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onSearch={setChannelUrl}
          isLoading={isLoading}
          hasData={!!data}
          onDownloadCSV={handleDownload}
          recentSearches={recentSearches}
        />

        <main ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-5">
            <AnimatePresence mode="wait">

              {/* ── EMPTY STATE ──────────────────────────────────────── */}
              {!channelUrl && !isLoading && !error && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center text-center min-h-[72vh] py-16 px-4"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#f97316] flex items-center justify-center mb-6 shadow-xl shadow-orange-500/25">
                    <BarChart2 className="w-7 h-7 text-white" />
                  </div>

                  <h2 className="text-2xl font-medium text-foreground mb-2 tracking-tight">
                    Ready to analyze the competition?
                  </h2>
                  <p className="text-muted-foreground max-w-[420px] text-[15px] leading-relaxed mb-10">
                    Enter a YouTube channel name or URL above to instantly uncover their video
                    strategy, engagement metrics, and top performing content.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-[580px] mb-10 text-left">
                    {STEPS.map((s, i) => (
                      <motion.div
                        key={s.n}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.08 }}
                        className="p-4 rounded-xl border border-border/40 bg-card/50 flex flex-col gap-2"
                      >
                        <span className="text-[#f97316] text-xs font-medium tabular-nums">{s.n}</span>
                        <p className="text-foreground text-[13px] font-medium leading-tight">{s.title}</p>
                        <p className="text-muted-foreground text-[12px] leading-relaxed">{s.desc}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    <span className="text-xs text-muted-foreground self-center mr-1">Try:</span>
                    {SUGGESTIONS.map((s, i) => (
                      <motion.button
                        key={s}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.07 }}
                        onClick={() => setChannelUrl(s)}
                        className="px-3.5 py-1.5 rounded-full border border-border/50 bg-muted/40 text-[13px] font-medium text-foreground hover:bg-[#f97316] hover:text-white hover:border-[#f97316] transition-all duration-150"
                      >
                        {s}
                      </motion.button>
                    ))}
                  </div>

                  <Footer />
                </motion.div>
              )}

              {/* ── ERROR ────────────────────────────────────────────── */}
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-start gap-4 p-5 rounded-xl bg-destructive/10 border border-destructive/20 max-w-xl mx-auto mt-16"
                >
                  <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive text-sm">Could not load channel</p>
                    <p className="text-sm text-destructive/70 mt-0.5">
                      {(error as any)?.message || "Check the URL or handle and try again."}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* ── LOADING SKELETON ─────────────────────────────────── */}
              {isLoading && (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  <div className="h-[100px] bg-card rounded-xl border border-border/40 animate-pulse" />
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[0,1,2,3].map(i => <div key={i} className="h-[90px] bg-card rounded-xl border border-border/40 animate-pulse" />)}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {[0,1,2,3,4].map(i => <div key={i} className="h-[80px] bg-card rounded-xl border border-border/40 animate-pulse" />)}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="h-[310px] bg-card rounded-xl border border-border/40 animate-pulse" />
                    <div className="h-[310px] bg-card rounded-xl border border-border/40 animate-pulse" />
                  </div>
                </motion.div>
              )}

              {/* ── DASHBOARD ────────────────────────────────────────── */}
              {data && !isLoading && !error && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 pb-4"
                >
                  {/* Channel header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-xl border border-border/40 bg-card/50 relative overflow-hidden">
                    {/* YouTube Red accent stripe */}
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#f97316]/60" />
                    <img
                      src={data.channel.thumbnailUrl}
                      alt={data.channel.title}
                      className="w-14 h-14 rounded-full border-2 border-[#f97316]/30 object-cover shadow-md shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-lg font-medium text-foreground">{data.channel.title}</h2>
                        {data.channel.customUrl && (
                          <span className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md border border-border/40">
                            {data.channel.customUrl}
                          </span>
                        )}
                        <span className="ml-auto flex items-center gap-1 text-[11px] font-medium text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          <TrendingUp className="w-3 h-3" />
                          {formatCompactNumber(data.channel.subscriberCount)} subs
                        </span>
                      </div>
                      <p className="text-[13px] text-muted-foreground line-clamp-1 mb-2.5">
                        {data.channel.description || "No description provided."}
                      </p>
                      <div className="flex flex-wrap gap-4">
                        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <Video className="w-3.5 h-3.5" /> {formatCompactNumber(data.channel.videoCount)} videos
                        </span>
                        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <Eye className="w-3.5 h-3.5" /> {formatCompactNumber(data.channel.viewCount)} total views
                        </span>
                        <a
                          href={`https://youtube.com/channel/${data.channel.channelId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[11px] font-medium text-[#f97316] hover:underline ml-auto"
                        >
                          <Youtube className="w-3.5 h-3.5" /> View on YouTube
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
                    <KpiCard index={0} title="Subscribers" value={formatCompactNumber(data.channel.subscriberCount)} icon={Users} />
                    <KpiCard index={1} title="Avg. Views / Video" value={formatCompactNumber(data.avgViews)} icon={Eye} />
                    <KpiCard
                      index={2}
                      title="Avg. Engagement"
                      value={`${data.avgEngagementRate.toFixed(2)}%`}
                      icon={Activity}
                      trend="Industry avg 2–4%"
                      trendUp={data.avgEngagementRate > 3}
                    />
                    <KpiCard
                      index={3}
                      title="Market Position"
                      value={data.marketPosition}
                      icon={Target}
                      className="border-[#f97316]/15 bg-[#f97316]/5"
                    />
                  </div>

                  {/* Insights panel */}
                  {insights && (
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground mb-2.5">Channel Insights</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        <InsightBadge
                          icon={Clock3}
                          label="Upload Frequency"
                          value={`${insights.uploadsPerMonth}× / month`}
                          sub={insights.avgGapDays > 0 ? `Every ~${insights.avgGapDays} days` : undefined}
                        />
                        <InsightBadge
                          icon={insights.trendUp ? TrendingUp : TrendingDown}
                          label="Engagement Trend"
                          value={`${insights.trendPct > 0 ? "+" : ""}${insights.trendPct}%`}
                          sub="Last 10 vs prev 10"
                          up={insights.trendUp}
                          accent={!insights.trendUp}
                        />
                        <InsightBadge
                          icon={Calendar}
                          label="Best Posting Day"
                          value={insights.bestDay}
                          sub="Highest avg views"
                        />
                        <InsightBadge
                          icon={Heart}
                          label="Like / View Ratio"
                          value={`${insights.likeRatio}%`}
                          sub={insights.likeRatio > 4 ? "Strong loyalty" : "Room to grow"}
                          up={insights.likeRatio > 4}
                        />
                        <InsightBadge
                          icon={Star}
                          label="Consistency Score"
                          value={`${insights.consistencyScore} / 100`}
                          sub={insights.consistencyScore >= 70 ? "Very consistent" : insights.consistencyScore >= 40 ? "Moderate" : "Irregular"}
                          up={insights.consistencyScore >= 60}
                        />
                      </div>
                    </div>
                  )}

                  {/* Charts */}
                  <Charts videos={data.videos} avgEngagementRate={data.avgEngagementRate} />

                  {/* Viral Outliers */}
                  <Outliers videos={data.viralOutliers} />

                  {/* Video Table */}
                  <VideoTable videos={data.videos} />

                  {/* Related Channels */}
                  <RelatedChannels
                    query={data.channel.title}
                    excludeId={data.channel.channelId}
                    onAnalyze={setChannelUrl}
                  />

                  {/* Footer */}
                  <Footer />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
