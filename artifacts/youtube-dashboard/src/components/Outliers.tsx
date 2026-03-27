import { Flame, PlayCircle } from "lucide-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";

export function Outliers({ videos }: { videos: VideoStats[] }) {
  if (!videos || videos.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 bg-rose-500/20 rounded-md">
          <Flame className="w-5 h-5 text-rose-500" />
        </div>
        <h3 className="text-lg font-bold text-foreground tracking-tight">Viral Outliers</h3>
        <span className="text-xs text-muted-foreground font-medium bg-muted px-2 py-1 rounded-full">
          &gt;2x Median Engagement
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {videos.map((video) => (
          <a 
            key={video.videoId}
            href={`https://youtube.com/watch?v=${video.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-2xl border-2 border-primary/40 bg-card/50 overflow-hidden relative shadow-[0_0_20px_rgba(234,179,8,0.05)] hover:shadow-[0_0_30px_rgba(234,179,8,0.15)] hover:-translate-y-1 hover:border-primary transition-all duration-300"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <img 
              src={video.thumbnailUrl} 
              alt={video.title}
              className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 z-20 p-4 flex flex-col justify-end">
              <PlayCircle className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 drop-shadow-lg" fill="black" />
              
              <h4 className="text-white font-semibold text-sm line-clamp-2 leading-tight mb-2">
                {video.title}
              </h4>
              <div className="flex items-center justify-between">
                <div className="flex gap-3">
                  <span className="text-xs font-medium text-white/80">{formatCompactNumber(video.viewCount)} views</span>
                </div>
                <span className="px-2 py-1 rounded-md bg-primary text-primary-foreground font-bold text-xs shadow-lg">
                  {video.engagementRate.toFixed(1)}% Eng
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
