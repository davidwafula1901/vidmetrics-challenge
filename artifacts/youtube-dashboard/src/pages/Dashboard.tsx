import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Users, Eye, Activity, Target, TrendingUp, Calendar, Video } from "lucide-react";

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

  const suggestionPills = ["@mkbhd", "@linustechtips", "@veritasium"];

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {/* Background Ambient Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-amber-500/5 blur-[100px] rounded-full pointer-events-none z-0" />

      <Sidebar hasData={!!data} />
      
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <Header 
          onSearch={handleSearch} 
          isLoading={isLoading} 
          hasData={!!data}
          onDownloadCSV={handleDownload} 
        />

        <main className="flex-1 overflow-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            
            <AnimatePresence mode="wait">
              {/* EMPTY STATE */}
              {!channelUrl && !isLoading && !error && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center text-center py-24 px-4 min-h-[70vh] rounded-3xl border border-border/50 bg-card/30 backdrop-blur-xl relative overflow-hidden group shadow-2xl shadow-black/5 mt-4"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
                  <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/20 rounded-3xl transition-colors duration-1000" />
                  
                  <img 
                    src={`${import.meta.env.BASE_URL}images/empty-state-bg.png`} 
                    alt="Abstract Background" 
                    className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay pointer-events-none"
                  />
                  <div className="relative z-10">
                    <motion.div 
                      animate={{ y: [0, -8, 0] }} 
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <img 
                        src={`${import.meta.env.BASE_URL}images/logo-icon.png`} 
                        alt="Logo" 
                        className="w-28 h-28 mb-8 mx-auto drop-shadow-2xl opacity-90 filter contrast-125"
                      />
                    </motion.div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground mb-4">Unlock Channel Intelligence</h2>
                    <p className="text-muted-foreground/80 max-w-lg mx-auto text-lg leading-relaxed font-semibold mb-8">
                      Enter any YouTube URL or @handle in the search bar above to generate a deep-dive performance analysis.
                    </p>
                    
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      {suggestionPills.map((pill, i) => (
                        <motion.button
                          key={pill}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 + (i * 0.1) }}
                          onClick={() => handleSearch(pill)}
                          className="px-5 py-2.5 rounded-full bg-muted/50 border border-border/50 text-sm font-bold text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-0.5"
                        >
                          {pill}
                        </motion.button>
                      ))}
                    </div>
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
                  <div className="flex items-center gap-6 mb-10 p-6 rounded-3xl bg-card/40 border border-border/50 shadow-sm">
                    <div className="w-24 h-24 rounded-full bg-muted animate-pulse" />
                    <div className="space-y-3 flex-1">
                      <div className="h-8 w-64 bg-muted animate-pulse rounded-lg" />
                      <div className="h-4 w-96 bg-muted animate-pulse rounded-md" />
                      <div className="flex gap-4 mt-2">
                        <div className="h-6 w-24 bg-muted animate-pulse rounded-full" />
                        <div className="h-6 w-24 bg-muted animate-pulse rounded-full" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="h-32 bg-card rounded-2xl border border-border animate-pulse shadow-sm" />
                    ))}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <div className="h-[350px] bg-card rounded-2xl border border-border animate-pulse shadow-sm" />
                    <div className="h-[350px] bg-card rounded-2xl border border-border animate-pulse shadow-sm" />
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
                  <div className="relative overflow-hidden mb-8 p-8 rounded-3xl border border-border/50 bg-card/60 backdrop-blur-xl shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-card to-card/50 z-0" />
                    <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent z-0 pointer-events-none" />
                    
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
                      <div className="relative group shrink-0">
                        <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary via-yellow-400 to-amber-600 opacity-70 group-hover:opacity-100 animate-spin-slow" style={{ animationDuration: '4s' }} />
                        <img 
                          src={data.channel.thumbnailUrl} 
                          alt={data.channel.title} 
                          className="relative w-24 h-24 rounded-full shadow-2xl border-4 border-background object-cover"
                        />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h2 className="text-3xl font-black text-foreground tracking-tight">
                            {data.channel.title}
                          </h2>
                          {data.channel.customUrl && (
                            <span className="text-sm font-bold text-muted-foreground bg-muted px-2.5 py-1 rounded-md border border-border/50">
                              {data.channel.customUrl}
                            </span>
                          )}
                          <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 px-3 py-1.5 rounded-full border border-emerald-500/20 shadow-sm ml-auto md:ml-0">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-sm font-bold">{formatCompactNumber(data.channel.subscriberCount)} Subs</span>
                          </div>
                        </div>
                        
                        <p className="text-muted-foreground/90 mt-1 line-clamp-2 max-w-4xl text-sm font-semibold leading-relaxed mb-4">
                          {data.channel.description || "No description provided."}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-6 mt-4 pt-4 border-t border-border/40">
                          <div className="flex items-center gap-2 text-sm text-foreground font-bold">
                            <Video className="w-4 h-4 text-muted-foreground" />
                            {formatCompactNumber(data.channel.videoCount)} Videos
                          </div>
                          <div className="flex items-center gap-2 text-sm text-foreground font-bold">
                            <Eye className="w-4 h-4 text-muted-foreground" />
                            {formatCompactNumber(data.channel.viewCount)} Total Views
                          </div>
                          <div className="flex items-center gap-2 text-sm text-foreground font-bold">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            {data.videos.length > 0 ? new Date(data.videos[data.videos.length-1].publishedAt).getFullYear() : 'N/A'} Origin
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <KpiCard 
                      index={0}
                      title="Total Subscribers" 
                      value={formatCompactNumber(data.channel.subscriberCount)} 
                      icon={Users} 
                    />
                    <KpiCard 
                      index={1}
                      title="Avg. Views (Last 50)" 
                      value={formatCompactNumber(data.avgViews)} 
                      icon={Eye} 
                    />
                    <KpiCard 
                      index={2}
                      title="Avg. Engagement" 
                      value={`${data.avgEngagementRate.toFixed(2)}%`} 
                      icon={Activity} 
                      trend="Industry Avg: ~2-4%"
                      trendUp={data.avgEngagementRate > 3}
                    />
                    <KpiCard 
                      index={3}
                      title="Market Position" 
                      value={data.marketPosition} 
                      icon={Target} 
                      className="border-primary/30 bg-primary/5 shadow-inner"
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
