import { Flame, Eye, Activity, Heart } from "lucide-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";
import { motion } from "framer-motion";

function PulsingPlayButton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      {/* Outer ring 1 */}
      <motion.span
        className="absolute rounded-full border-2 border-white/40"
        initial={{ width: 44, height: 44, opacity: 0.6 }}
        animate={{ width: 80, height: 80, opacity: 0 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
      />
      {/* Outer ring 2 */}
      <motion.span
        className="absolute rounded-full border-2 border-white/30"
        initial={{ width: 44, height: 44, opacity: 0.6 }}
        animate={{ width: 80, height: 80, opacity: 0 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
      />
      {/* Outer ring 3 */}
      <motion.span
        className="absolute rounded-full border-2 border-white/20"
        initial={{ width: 44, height: 44, opacity: 0.6 }}
        animate={{ width: 80, height: 80, opacity: 0 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut", delay: 0.8 }}
      />
      {/* Play button */}
      <div className="relative w-11 h-11 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center shadow-xl">
        {/* Triangle */}
        <div
          className="ml-1"
          style={{
            width: 0,
            height: 0,
            borderTop: "7px solid transparent",
            borderBottom: "7px solid transparent",
            borderLeft: "12px solid white",
          }}
        />
      </div>
    </div>
  );
}

export function Outliers({ videos }: { videos: VideoStats[] }) {
  if (!videos || videos.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2.5 mb-4">
        <div className="p-1.5 bg-rose-500/15 rounded-lg border border-rose-500/20">
          <Flame className="w-4 h-4 text-rose-500" />
        </div>
        <div>
          <h3 className="text-base font-medium text-foreground flex items-center gap-2">
            Viral Outliers
            <span className="text-[10px] text-rose-500 font-medium bg-rose-500/10 px-2 py-0.5 rounded-full uppercase tracking-widest border border-rose-500/15">
              High Impact
            </span>
          </h3>
          <p className="text-[12px] text-muted-foreground">Videos performing &gt;2× the channel median engagement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {videos.map((video, idx) => (
          <a
            key={video.videoId}
            href={`https://youtube.com/watch?v=${video.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-xl border border-border/50 bg-card/60 overflow-hidden hover:border-amber-500/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 transition-all duration-300"
          >
            {/* Thumbnail */}
            <div className="relative aspect-video overflow-hidden bg-muted">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent z-10" />
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Rank badge */}
              <div className="absolute top-2 left-2 z-20 bg-black/60 backdrop-blur-sm text-white text-[11px] font-medium px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1">
                <Flame className="w-3 h-3 text-rose-400" /> #{idx + 1}
              </div>

              {/* Pulsing play on hover */}
              <PulsingPlayButton />
            </div>

            <div className="p-3">
              <h4 className="text-foreground text-[13px] font-medium line-clamp-2 leading-snug mb-3 group-hover:text-amber-500 transition-colors">
                {video.title}
              </h4>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="flex flex-col items-center py-1.5 px-1 rounded-lg bg-muted/40 border border-border/40">
                  <Eye className="w-3 h-3 text-muted-foreground mb-1" />
                  <span className="text-[11px] font-medium text-foreground">{formatCompactNumber(video.viewCount)}</span>
                </div>
                <div className="flex flex-col items-center py-1.5 px-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Activity className="w-3 h-3 text-amber-500 mb-1" />
                  <span className="text-[11px] font-medium text-amber-500">{video.engagementRate.toFixed(1)}%</span>
                </div>
                <div className="flex flex-col items-center py-1.5 px-1 rounded-lg bg-muted/40 border border-border/40">
                  <Heart className="w-3 h-3 text-muted-foreground mb-1" />
                  <span className="text-[11px] font-medium text-foreground">{formatCompactNumber(video.likeCount)}</span>
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
