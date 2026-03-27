import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Users, Eye, Activity, Target, TrendingUp, Video } from "lucide-react";

import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { KpiCard } from "@/components/KpiCard";
import { Charts } from "@/components/Charts";
import { Outliers } from "@/components/Outliers";
import { VideoTable } from "@/components/VideoTable";

import { useChannelData, exportToCSV } from "@/hooks/use-youtube";
import { formatCompactNumber } from "@/lib/utils";

const SUGGESTIONS = ["@mkbhd", "@linustechtips", "@veritasium"];

export default function Dashboard() {
  const [channelUrl, setChannelUrl] = useState("");
  const { data, isLoading, error } = useChannelData(channelUrl);

  const handleDownload = () => {
    if (data?.videos && data?.channel) exportToCSV(data.videos, data.channel.title);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar hasData={!!data} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onSearch={setChannelUrl}
          isLoading={isLoading}
          hasData={!!data}
          onDownloadCSV={handleDownload}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-5 py-6">
            <AnimatePresence mode="wait">

              {/* EMPTY STATE */}
              {!channelUrl && !isLoading && !error && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center text-center min-h-[70vh] py-20 px-4 rounded-2xl border border-border/40 bg-card/30 backdrop-blur-xl relative overflow-hidden"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}images/empty-state-bg.png`}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-overlay pointer-events-none select-none"
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <motion.img
                      src={`${import.meta.env.BASE_URL}images/logo-icon.png`}
                      alt="C-Stats"
                      className="w-20 h-20 mb-6 drop-shadow-2xl"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <h2 className="text-3xl font-black tracking-tight text-foreground mb-3">
                      Unlock Channel Intelligence
                    </h2>
                    <p className="text-muted-foreground max-w-md text-base leading-relaxed mb-8">
                      Paste any YouTube channel URL or @handle in the search bar to generate a full performance breakdown.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2.5">
                      {SUGGESTIONS.map((s, i) => (
                        <motion.button
                          key={s}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + i * 0.08 }}
                          onClick={() => setChannelUrl(s)}
                          className="px-4 py-2 rounded-full border border-border/50 bg-muted/40 text-sm font-semibold text-foreground hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all duration-200 shadow-sm"
                        >
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ERROR */}
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-start gap-4 p-6 rounded-2xl bg-destructive/10 border border-destructive/20 max-w-2xl mx-auto mt-16"
                >
                  <AlertCircle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-destructive">Analysis Failed</p>
                    <p className="text-sm text-destructive/80 mt-1">
                      {(error as any)?.message || "Could not resolve the channel. Please check the URL and try again."}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* LOADING SKELETON */}
              {isLoading && (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                  <div className="h-28 bg-card rounded-2xl border border-border/40 animate-pulse" />
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[0,1,2,3].map(i => <div key={i} className="h-[100px] bg-card rounded-xl border border-border/40 animate-pulse" />)}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="h-[340px] bg-card rounded-xl border border-border/40 animate-pulse" />
                    <div className="h-[340px] bg-card rounded-xl border border-border/40 animate-pulse" />
                  </div>
                </motion.div>
              )}

              {/* DASHBOARD */}
              {data && !isLoading && !error && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 pb-16"
                >
                  {/* Channel Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-6 rounded-2xl border border-border/40 bg-card/50 backdrop-blur-sm">
                    <div className="relative shrink-0">
                      <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-600 opacity-60 animate-spin" style={{ animationDuration: "6s" }} />
                      <img
                        src={data.channel.thumbnailUrl}
                        alt={data.channel.title}
                        className="relative w-16 h-16 rounded-full border-2 border-background object-cover shadow-lg"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-xl font-black text-foreground tracking-tight">{data.channel.title}</h2>
                        {data.channel.customUrl && (
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-md font-medium border border-border/40">
                            {data.channel.customUrl}
                          </span>
                        )}
                        <span className="ml-auto flex items-center gap-1.5 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          <TrendingUp className="w-3.5 h-3.5" />
                          {formatCompactNumber(data.channel.subscriberCount)} subscribers
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1 mb-3">
                        {data.channel.description || "No description provided."}
                      </p>
                      <div className="flex flex-wrap gap-5">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                          <Video className="w-3.5 h-3.5" /> {formatCompactNumber(data.channel.videoCount)} videos
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                          <Eye className="w-3.5 h-3.5" /> {formatCompactNumber(data.channel.viewCount)} total views
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* KPI Cards — equal height via items-stretch */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                    <KpiCard index={0} title="Subscribers" value={formatCompactNumber(data.channel.subscriberCount)} icon={Users} />
                    <KpiCard index={1} title="Avg. Views" value={formatCompactNumber(data.avgViews)} icon={Eye} />
                    <KpiCard
                      index={2}
                      title="Avg. Engagement"
                      value={`${data.avgEngagementRate.toFixed(2)}%`}
                      icon={Activity}
                      trend="Industry avg: ~2–4%"
                      trendUp={data.avgEngagementRate > 3}
                    />
                    <KpiCard
                      index={3}
                      title="Market Position"
                      value={data.marketPosition}
                      icon={Target}
                      className="border-amber-500/25 bg-amber-500/5"
                    />
                  </div>

                  {/* Charts */}
                  <Charts videos={data.videos} avgEngagementRate={data.avgEngagementRate} />

                  {/* Viral Outliers */}
                  <Outliers videos={data.viralOutliers} />

                  {/* Data Table */}
                  <VideoTable videos={data.videos} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
