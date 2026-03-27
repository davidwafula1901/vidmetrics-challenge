import { useGetChannelAnalysis } from "@workspace/api-client-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";

export function useChannelData(channelUrl: string) {
  return useGetChannelAnalysis(
    { channelUrl },
    {
      query: {
        enabled: !!channelUrl && channelUrl.trim().length > 0,
        retry: false,
        staleTime: 1000 * 60 * 5, // Cache for 5 mins
      },
    }
  );
}

export function exportToCSV(videos: VideoStats[], channelName: string) {
  if (!videos || videos.length === 0) return;

  const headers = ["Title", "Published Date", "Views", "Likes", "Comments", "Engagement Rate (%)"];
  const csvRows = videos.map((v) => [
    `"${v.title.replace(/"/g, '""')}"`, // escape quotes in title
    new Date(v.publishedAt).toLocaleDateString(),
    v.viewCount,
    v.likeCount,
    v.commentCount,
    v.engagementRate.toFixed(2),
  ]);

  const csvContent = [headers.join(","), ...csvRows.map((row) => row.join(","))].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${channelName.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_videos.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
