import { Flame, PlayCircle, Eye, Activity, Heart } from "lucide-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";
import { motion } from "framer-motion";

export function Outliers({ videos }: { videos: VideoStats[] }) {
  if (!videos || videos.length === 0) return null;

  return (
    <div className="mt-12">
      <div className="flex items-center gap-3 mb-6">
        <motion.div 
          animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }} 
          transition={{ duration: 2, repeat: Infinity }}
          className="p-2 bg-gradient-to-br from-rose-500/20 to-orange-500/20 rounded-xl border border-rose-500/30"
        >
          <Flame className="w-6 h-6 text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
        </motion.div>
        <div>
          <h3 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            Viral Outliers
            <span className="text-xs text-rose-500 font-bold bg-rose-500/10 px-2.5 py-0.5 rounded-full uppercase tracking-widest border border-rose-500/20 shadow-sm">
              High Impact
            </span>
          </h3>
          <p className="text-sm font-medium text-muted-foreground mt-0.5">Videos performing &gt;2x the channel median engagement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {videos.map((video, idx) => (
          <a 
            key={video.videoId}
            href={`https://youtube.com/watch?v=${video.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-2xl border border-primary/30 bg-card/50 overflow-hidden relative shadow-lg hover:shadow-[0_0_40px_rgba(234,179,8,0.15)] hover:-translate-y-1.5 hover:border-primary transition-all duration-500"
          >
            {/* Shimmer sweep effect */}
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-shimmer z-30 pointer-events-none" />

            {/* Viral Rank */}
            <div className="absolute top-3 left-3 z-30 bg-black/60 backdrop-blur-md text-white font-black text-xs px-2.5 py-1 rounded-md border border-white/10 flex items-center gap-1.5 shadow-xl">
              <Flame className="w-3.5 h-3.5 text-rose-400" /> #{idx + 1}
            </div>

            {/* Pulsing Flame Badge */}
            <motion.div 
              className="absolute top-3 right-3 z-30 bg-gradient-to-br from-rose-500 to-orange-500 text-white p-2 rounded-full shadow-[0_0_15px_rgba(244,63,94,0.6)]"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Flame className="w-4 h-4" />
            </motion.div>

            <div className="relative aspect-video">
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10" />
              <img 
                src={video.thumbnailUrl} 
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <PlayCircle className="w-12 h-12 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 drop-shadow-2xl z-20" fill="black" />
            </div>
            
            <div className="relative z-20 p-4 bg-gradient-to-b from-card/90 to-card">
              <h4 className="text-foreground font-bold text-sm line-clamp-2 leading-snug mb-4 group-hover:text-primary transition-colors">
                {video.title}
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center justify-center bg-muted/40 p-2 rounded-lg border border-border/50 shadow-sm">
                  <Eye className="w-3.5 h-3.5 text-muted-foreground mb-1" />
                  <span className="text-xs font-bold text-foreground">{formatCompactNumber(video.viewCount)}</span>
                </div>
                <div className="flex flex-col items-center justify-center bg-primary/10 p-2 rounded-lg border border-primary/30 shadow-sm">
                  <Activity className="w-3.5 h-3.5 text-primary mb-1" />
                  <span className="text-xs font-black text-primary">{video.engagementRate.toFixed(1)}%</span>
                </div>
                <div className="flex flex-col items-center justify-center bg-muted/40 p-2 rounded-lg border border-border/50 shadow-sm">
                  <Heart className="w-3.5 h-3.5 text-muted-foreground mb-1" />
                  <span className="text-xs font-bold text-foreground">{formatCompactNumber(video.likeCount)}</span>
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
