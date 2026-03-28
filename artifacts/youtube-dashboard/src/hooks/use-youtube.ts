import { useGetChannelAnalysis } from "@workspace/api-client-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import ExcelJS from "exceljs";

export function useChannelData(channelUrl: string) {
  return useGetChannelAnalysis(
    { channelUrl },
    {
      query: {
        enabled: !!channelUrl && channelUrl.trim().length > 0,
        retry: false,
        staleTime: 1000 * 60 * 5,
      },
    }
  );
}

export async function exportToCSV(videos: VideoStats[], channelName: string) {
  if (!videos || videos.length === 0) return;

  const wb = new ExcelJS.Workbook();
  wb.creator = "C-Stats";
  wb.created = new Date();

  const ws = wb.addWorksheet("Videos", {
    views: [{ state: "frozen", ySplit: 3 }], // freeze above data rows
  });

  /* ── Column definitions (sets header + width) ───────────────────────── */
  ws.columns = [
    { key: "title",          width: 62 },
    { key: "published",      width: 18 },
    { key: "views",          width: 14 },
    { key: "likes",          width: 12 },
    { key: "comments",       width: 14 },
    { key: "engagementRate", width: 22 },
  ];

  /* ── Row 1: Channel title (merged, styled) ──────────────────────────── */
  const titleRow = ws.addRow([`Channel: ${channelName}`]);
  ws.mergeCells("A1:F1");
  const titleCell = titleRow.getCell(1);
  titleCell.value = `Channel: ${channelName}`;
  titleCell.font   = { bold: true, size: 14, color: { argb: "FFFFFFFF" } };
  titleCell.fill   = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF97316" } };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  titleRow.height = 30;

  /* ── Row 2: Spacer ──────────────────────────────────────────────────── */
  ws.addRow([]);

  /* ── Row 3: Column headers (bold) ───────────────────────────────────── */
  const HEADERS = ["Title", "Published Date", "Views", "Likes", "Comments", "Engagement Rate (%)"];
  const headerRow = ws.addRow(HEADERS);
  headerRow.height = 20;
  headerRow.eachCell(cell => {
    cell.font      = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
    cell.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F1F1F" } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border    = {
      bottom: { style: "thin", color: { argb: "FFF97316" } },
    };
  });

  /* ── Rows 4+: Data ──────────────────────────────────────────────────── */
  videos.forEach((v, idx) => {
    const row = ws.addRow([
      v.title,
      new Date(v.publishedAt).toLocaleDateString(undefined, {
        year: "numeric", month: "short", day: "numeric",
      }),
      v.viewCount,
      v.likeCount,
      v.commentCount,
      parseFloat(v.engagementRate.toFixed(2)),
    ]);

    // Zebra stripe
    const bg = idx % 2 === 0 ? "FF141414" : "FF1A1A1A";
    row.eachCell(cell => {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
      cell.font = { size: 10, color: { argb: "FFE5E5E5" } };
      cell.alignment = { vertical: "middle" };
    });

    // Numbers right-aligned
    for (let c = 3; c <= 6; c++) {
      const cell = row.getCell(c);
      cell.alignment = { horizontal: "right", vertical: "middle" };
    }
    row.height = 18;
  });

  /* ── Write and trigger download ─────────────────────────────────────── */
  const buffer = await wb.xlsx.writeBuffer();
  const blob   = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href  = url;
  link.download = `${channelName.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_analysis.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
