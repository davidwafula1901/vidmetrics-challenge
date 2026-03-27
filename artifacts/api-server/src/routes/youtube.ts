import { Router, type IRouter } from "express";
import { google } from "googleapis";
import { GetChannelAnalysisResponse, GetChannelAnalysisQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

const youtube = google.youtube({
  version: "v3",
  auth: process.env["YOUTUBE_API_KEY"],
});

function resolveChannelId(url: string): { type: "id" | "handle" | "username"; value: string } {
  const trimmed = url.trim();

  const channelIdMatch = trimmed.match(/youtube\.com\/channel\/(UC[\w-]{22})/i);
  if (channelIdMatch) return { type: "id", value: channelIdMatch[1] };

  const handleUrlMatch = trimmed.match(/youtube\.com\/@([\w.-]+)/i);
  if (handleUrlMatch) return { type: "handle", value: "@" + handleUrlMatch[1] };

  if (trimmed.startsWith("@")) return { type: "handle", value: trimmed };

  const userUrlMatch = trimmed.match(/youtube\.com\/user\/([\w-]+)/i);
  if (userUrlMatch) return { type: "username", value: userUrlMatch[1] };

  if (/^UC[\w-]{22}$/.test(trimmed)) return { type: "id", value: trimmed };

  return { type: "handle", value: trimmed.startsWith("@") ? trimmed : "@" + trimmed };
}

async function getChannelId(channelUrl: string): Promise<string | null> {
  const parsed = resolveChannelId(channelUrl);

  if (parsed.type === "id") return parsed.value;

  if (parsed.type === "handle") {
    const res = await youtube.channels.list({
      part: ["id"],
      forHandle: parsed.value.replace(/^@/, ""),
      maxResults: 1,
    });
    return res.data.items?.[0]?.id ?? null;
  }

  if (parsed.type === "username") {
    const res = await youtube.channels.list({
      part: ["id"],
      forUsername: parsed.value,
      maxResults: 1,
    });
    return res.data.items?.[0]?.id ?? null;
  }

  return null;
}

function getMarketPosition(subscribers: number): string {
  if (subscribers < 10_000) return "Micro";
  if (subscribers < 100_000) return "Rising";
  if (subscribers < 1_000_000) return "Established";
  return "Mega";
}

/* ── Main channel analysis ──────────────────────────────────────────────── */
router.get("/channel", async (req, res) => {
  const parseResult = GetChannelAnalysisQueryParams.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid query parameters", details: parseResult.error.message });
    return;
  }

  const { channelUrl } = parseResult.data;

  if (!process.env["YOUTUBE_API_KEY"]) {
    res.status(500).json({ error: "YouTube API key not configured" });
    return;
  }

  try {
    const channelId = await getChannelId(channelUrl);
    if (!channelId) {
      res.status(404).json({ error: "Channel not found", details: `Could not resolve channel from: ${channelUrl}` });
      return;
    }

    const channelRes = await youtube.channels.list({
      part: ["snippet", "statistics", "contentDetails"],
      id: [channelId],
    });

    const channelData = channelRes.data.items?.[0];
    if (!channelData) {
      res.status(404).json({ error: "Channel not found" });
      return;
    }

    const uploadsPlaylistId = channelData.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) {
      res.status(500).json({ error: "Could not find uploads playlist" });
      return;
    }

    const videoIds: string[] = [];
    let nextPageToken: string | undefined = undefined;

    while (videoIds.length < 50) {
      const playlistRes = await youtube.playlistItems.list({
        part: ["contentDetails"],
        playlistId: uploadsPlaylistId,
        maxResults: Math.min(50 - videoIds.length, 50),
        ...(nextPageToken ? { pageToken: nextPageToken } : {}),
      });

      const items = playlistRes.data.items ?? [];
      for (const item of items) {
        if (item.contentDetails?.videoId) videoIds.push(item.contentDetails.videoId);
      }

      nextPageToken = playlistRes.data.nextPageToken ?? undefined;
      if (!nextPageToken || videoIds.length >= 50) break;
    }

    const videoDetails: Array<{
      videoId: string;
      title: string;
      publishedAt: string;
      viewCount: number;
      likeCount: number;
      commentCount: number;
      engagementRate: number;
      thumbnailUrl: string;
    }> = [];

    for (let i = 0; i < videoIds.length; i += 50) {
      const chunk = videoIds.slice(i, i + 50);
      const statsRes = await youtube.videos.list({ part: ["snippet", "statistics"], id: chunk });

      for (const video of statsRes.data.items ?? []) {
        const views = parseInt(video.statistics?.viewCount ?? "0", 10);
        const likes = parseInt(video.statistics?.likeCount ?? "0", 10);
        const comments = parseInt(video.statistics?.commentCount ?? "0", 10);
        const engagement = views > 0 ? ((likes + comments) / views) * 100 : 0;

        videoDetails.push({
          videoId: video.id ?? "",
          title: video.snippet?.title ?? "Untitled",
          publishedAt: video.snippet?.publishedAt ?? "",
          viewCount: views,
          likeCount: likes,
          commentCount: comments,
          engagementRate: Math.round(engagement * 100) / 100,
          thumbnailUrl:
            video.snippet?.thumbnails?.medium?.url ??
            video.snippet?.thumbnails?.default?.url ?? "",
        });
      }
    }

    videoDetails.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const totalViews = videoDetails.reduce((sum, v) => sum + v.viewCount, 0);
    const avgViews = videoDetails.length > 0 ? Math.round(totalViews / videoDetails.length) : 0;

    const totalEngagement = videoDetails.reduce((sum, v) => sum + v.engagementRate, 0);
    const avgEngagementRate =
      videoDetails.length > 0
        ? Math.round((totalEngagement / videoDetails.length) * 100) / 100
        : 0;

    const sorted = [...videoDetails].sort((a, b) => a.engagementRate - b.engagementRate);
    const mid = Math.floor(sorted.length / 2);
    const medianEngagement =
      sorted.length > 0
        ? sorted.length % 2 === 0
          ? (sorted[mid - 1].engagementRate + sorted[mid].engagementRate) / 2
          : sorted[mid].engagementRate
        : 0;

    const viralOutliers = videoDetails.filter(v => v.engagementRate >= medianEngagement * 2);

    const subscribers = parseInt(channelData.statistics?.subscriberCount ?? "0", 10);
    const marketPosition = getMarketPosition(subscribers);

    const response = GetChannelAnalysisResponse.parse({
      channel: {
        channelId,
        title: channelData.snippet?.title ?? "",
        description: channelData.snippet?.description ?? "",
        subscriberCount: subscribers,
        videoCount: parseInt(channelData.statistics?.videoCount ?? "0", 10),
        viewCount: parseInt(channelData.statistics?.viewCount ?? "0", 10),
        thumbnailUrl:
          channelData.snippet?.thumbnails?.medium?.url ??
          channelData.snippet?.thumbnails?.default?.url ?? "",
        customUrl: channelData.snippet?.customUrl ?? "",
      },
      videos: videoDetails,
      avgViews,
      avgEngagementRate,
      marketPosition,
      viralOutliers,
    });

    res.json(response);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    req.log.error({ err }, "YouTube API error");
    res.status(500).json({ error: "YouTube API error", details: message });
  }
});

/* ── Related channels ───────────────────────────────────────────────────── */
router.get("/related", async (req, res) => {
  const { q, excludeId } = req.query as { q?: string; excludeId?: string };

  if (!q) {
    res.status(400).json({ error: "q parameter is required" });
    return;
  }

  if (!process.env["YOUTUBE_API_KEY"]) {
    res.status(500).json({ error: "YouTube API key not configured" });
    return;
  }

  try {
    const searchRes = await youtube.search.list({
      part: ["snippet"],
      type: ["channel"],
      q: String(q),
      maxResults: 10,
      order: "relevance",
    });

    const items = (searchRes.data.items ?? []).filter(
      item => item.snippet?.channelId && item.snippet.channelId !== excludeId
    );

    const channelIds = items
      .map(item => item.snippet?.channelId)
      .filter(Boolean)
      .slice(0, 8) as string[];

    if (!channelIds.length) {
      res.json({ channels: [] });
      return;
    }

    const statsRes = await youtube.channels.list({
      part: ["snippet", "statistics"],
      id: channelIds,
    });

    const channels = (statsRes.data.items ?? []).map(ch => ({
      channelId: ch.id ?? "",
      title: ch.snippet?.title ?? "",
      customUrl: ch.snippet?.customUrl ?? "",
      thumbnailUrl:
        ch.snippet?.thumbnails?.medium?.url ??
        ch.snippet?.thumbnails?.default?.url ?? "",
      subscriberCount: parseInt(ch.statistics?.subscriberCount ?? "0", 10),
      videoCount: parseInt(ch.statistics?.videoCount ?? "0", 10),
      viewCount: parseInt(ch.statistics?.viewCount ?? "0", 10),
    }));

    res.json({ channels });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    req.log.error({ err }, "YouTube related channels error");
    res.status(500).json({ error: "YouTube API error", details: message });
  }
});

export default router;
