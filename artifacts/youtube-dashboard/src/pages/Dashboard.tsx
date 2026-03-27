import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Users, Eye, Activity, Target } from "lucide-react";

import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { KpiCard } from "@/components/KpiCard";
import { Charts } from "@/components/Charts";
import { Outliers } from "@/components/Outliers";
import { VideoTable } from "@/components/VideoTable";

import { useChannelData, exportToCSV } from "@/hooks/use-youtube";
import { formatCompactNumber } from "@/lib/utils";

export default function Dashboard() {
  const [channelUrl, setChannelUrl] = useState("");
  const { data, isLoading, error } = useChannelData(channelUrl);

  const handleSearch = (url: string) => {
    setChannelUrl(url);
  };

  const handleDownload = () => {
    if (data?.videos && data?.channel) {
      exportToCSV(data.videos, data.channel.title);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {/* Background Ambient Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none z-0" />

      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <Header 
          onSearch={handleSearch} 
          isLoading={isLoading} 
          hasData={!!data}
          onDownloadCSV={handleDownload} 
        />

        <main className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            
            <AnimatePresence mode="wait">
              {/* EMPTY STATE */}
              {!channelUrl && !isLoading && !error && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center text-center py-20 px-4 min-h-[60vh] rounded-3xl border border-border/50 bg-card/30 backdrop-blur-xl relative overflow-hidden"
                >
                  <img 
                    src={`${import.meta.env.BASE_URL}images/empty-state-bg.png`} 
                    alt="Abstract Background" 
                    className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay pointer-events-none"
                  />
                  <div className="relative z-10">
                    <img 
                      src={`${import.meta.env.BASE_URL}images/logo-icon.png`} 
                      alt="Logo" 
                      className="w-24 h-24 mb-6 mx-auto drop-shadow-2xl opacity-90"
                    />
                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground mb-3">Unlock Channel Intelligence</h2>
                    <p className="text-muted-foreground max-w-md mx-auto text-lg leading-relaxed">
                      Enter any YouTube URL or @handle in the search bar above to generate a deep-dive performance analysis.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* ERROR STATE */}
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive-foreground max-w-2xl mx-auto mt-12 flex items-start gap-4 shadow-xl"
                >
                  <AlertCircle className="w-8 h-8 shrink-0 text-destructive mt-0.5" />
                  <div>
                    <h3 className="font-bold text-lg text-destructive mb-1">Analysis Failed</h3>
                    <p className="text-destructive/80 font-medium">
                      {(error as any)?.message || "Could not resolve the provided channel URL. Please ensure it's correct and try again."}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* SKELETON LOADING STATE */}
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-20 h-20 rounded-full bg-muted animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-6 w-48 bg-muted animate-pulse rounded" />
                      <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="h-32 bg-card rounded-2xl border border-border animate-pulse" />
                    ))}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <div className="h-[350px] bg-card rounded-2xl border border-border animate-pulse" />
                    <div className="h-[350px] bg-card rounded-2xl border border-border animate-pulse" />
                  </div>
                </motion.div>
              )}

              {/* MAIN CONTENT DASHBOARD */}
              {data && !isLoading && !error && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ staggerChildren: 0.1 }}
                  className="pb-20"
                >
                  {/* Channel Header Context */}
                  <div className="flex items-center gap-5 mb-8 p-6 rounded-2xl border border-border bg-card/40 backdrop-blur-md shadow-sm">
                    <img 
                      src={data.channel.thumbnailUrl} 
                      alt={data.channel.title} 
                      className="w-20 h-20 rounded-full shadow-lg border-2 border-primary/20"
                    />
                    <div>
                      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        {data.channel.title}
                        {data.channel.customUrl && <span className="text-sm font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">{data.channel.customUrl}</span>}
                      </h2>
                      <p className="text-muted-foreground mt-1 line-clamp-1 max-w-3xl">
                        {data.channel.description || "No description provided."}
                      </p>
                    </div>
                  </div>

                  {/* KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <KpiCard 
                      title="Total Subscribers" 
                      value={formatCompactNumber(data.channel.subscriberCount)} 
                      icon={Users} 
                    />
                    <KpiCard 
                      title="Avg. Views (Last 50)" 
                      value={formatCompactNumber(data.avgViews)} 
                      icon={Eye} 
                    />
                    <KpiCard 
                      title="Avg. Engagement" 
                      value={`${data.avgEngagementRate.toFixed(2)}%`} 
                      icon={Activity} 
                      trend="Industry Avg: ~2-4%"
                      trendUp={data.avgEngagementRate > 3}
                    />
                    <KpiCard 
                      title="Market Position" 
                      value={data.marketPosition} 
                      icon={Target} 
                      className="border-primary/20 bg-primary/5"
                    />
                  </div>

                  {/* Data Visualizations */}
                  <Charts videos={data.videos} avgEngagementRate={data.avgEngagementRate} />

                  {/* Viral Outliers Segment */}
                  <Outliers videos={data.viralOutliers} />

                  {/* Raw Data Table */}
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
