import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function computeInsights(videos: VideoStats[]) {
  if (!videos.length) return null;

  const sorted = [...videos].sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );

  // Upload frequency (videos per month)
  const first = new Date(sorted[0].publishedAt).getTime();
  const last = new Date(sorted[sorted.length - 1].publishedAt).getTime();
  const totalDays = Math.max((last - first) / (1000 * 60 * 60 * 24), 1);
  const uploadsPerMonth = (videos.length / totalDays) * 30;

  // Engagement trend: last 10 vs prev 10
  const byDate = [...videos].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  const avg = (arr: VideoStats[]) =>
    arr.length ? arr.reduce((s, v) => s + v.engagementRate, 0) / arr.length : 0;
  const last10 = byDate.slice(0, 10);
  const prev10 = byDate.slice(10, 20);
  const lastAvg = avg(last10);
  const prevAvg = avg(prev10);
  const trendPct = prevAvg > 0 ? ((lastAvg - prevAvg) / prevAvg) * 100 : 0;

  // Best performing day
  const dayStats: Record<number, number[]> = {};
  videos.forEach(v => {
    const d = new Date(v.publishedAt).getDay();
    if (!dayStats[d]) dayStats[d] = [];
    dayStats[d].push(v.viewCount);
  });
  let bestDay = 0;
  let bestDayAvg = 0;
  Object.entries(dayStats).forEach(([day, views]) => {
    const a = views.reduce((s, n) => s + n, 0) / views.length;
    if (a > bestDayAvg) { bestDayAvg = a; bestDay = Number(day); }
  });

  // Like-to-view ratio
  const totalViews = videos.reduce((s, v) => s + v.viewCount, 0);
  const totalLikes = videos.reduce((s, v) => s + v.likeCount, 0);
  const likeRatio = totalViews > 0 ? (totalLikes / totalViews) * 100 : 0;

  // Consistency score (0–100): stdev of gaps between uploads
  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    gaps.push(
      (new Date(sorted[i].publishedAt).getTime() - new Date(sorted[i - 1].publishedAt).getTime()) /
        (1000 * 60 * 60 * 24)
    );
  }
  const avgGap = gaps.length ? gaps.reduce((s, g) => s + g, 0) / gaps.length : 0;
  const variance =
    gaps.length ? gaps.reduce((s, g) => s + Math.pow(g - avgGap, 2), 0) / gaps.length : 0;
  const stdev = Math.sqrt(variance);
  const consistencyScore = Math.max(0, Math.round(100 - Math.min(stdev * 2, 100)));

  return {
    uploadsPerMonth: Math.round(uploadsPerMonth * 10) / 10,
    trendPct: Math.round(trendPct * 10) / 10,
    trendUp: trendPct >= 0,
    bestDay: DAYS[bestDay],
    likeRatio: Math.round(likeRatio * 100) / 100,
    consistencyScore,
    avgGapDays: Math.round(avgGap),
  };
}

export type Insights = NonNullable<ReturnType<typeof computeInsights>>;
