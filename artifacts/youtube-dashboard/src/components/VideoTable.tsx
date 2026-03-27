import { useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { Search, ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight, PlayCircle } from "lucide-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function VideoTable({ videos }: { videos: VideoStats[] }) {
  const [globalFilter, setGlobalFilter] = useState("");

  const sortedByViews = [...videos].sort((a, b) => b.viewCount - a.viewCount);
  const sortedByEng = [...videos].sort((a, b) => b.engagementRate - a.engagementRate);
  const topThird = Math.ceil(sortedByEng.length / 3);
  const midThird = Math.ceil((sortedByEng.length * 2) / 3);
  const topEngIds = new Set(sortedByEng.slice(0, topThird).map(v => v.videoId));
  const midEngIds = new Set(sortedByEng.slice(topThird, midThird).map(v => v.videoId));

  const columns: ColumnDef<VideoStats>[] = [
    {
      accessorKey: "title",
      header: "Video Title",
      cell: ({ row }) => {
        const rank = sortedByViews.findIndex(v => v.videoId === row.original.videoId) + 1;
        return (
          <div className="flex items-center gap-3 max-w-[300px] md:max-w-[400px]">
            <span className="text-[11px] font-medium text-muted-foreground w-5 text-center tabular-nums shrink-0">
              {rank}
            </span>
            <div className="relative group/thumb shrink-0">
              <img
                src={row.original.thumbnailUrl}
                alt="thumb"
                className="w-[72px] h-10 rounded-md object-cover border border-border/40"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity rounded-md flex items-center justify-center">
                <PlayCircle className="w-4 h-4 text-white" />
              </div>
            </div>
            <a
              href={`https://youtube.com/watch?v=${row.original.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-foreground hover:text-amber-500 transition-colors line-clamp-2 leading-snug"
            >
              {row.getValue("title")}
            </a>
          </div>
        );
      },
    },
    {
      accessorKey: "publishedAt",
      header: "Published",
      cell: ({ row }) => (
        <span className="text-[13px] text-muted-foreground whitespace-nowrap">
          {new Date(row.getValue("publishedAt")).toLocaleDateString(undefined, {
            year: "numeric", month: "short", day: "numeric",
          })}
        </span>
      ),
    },
    {
      accessorKey: "viewCount",
      header: "Views",
      cell: ({ row }) => (
        <span className="text-[13px] font-medium text-foreground tabular-nums">
          {formatCompactNumber(row.getValue("viewCount"))}
        </span>
      ),
    },
    {
      accessorKey: "likeCount",
      header: "Likes",
      cell: ({ row }) => (
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {formatCompactNumber(row.getValue("likeCount"))}
        </span>
      ),
    },
    {
      accessorKey: "engagementRate",
      header: "Eng. Rate",
      cell: ({ row }) => {
        const val = row.getValue("engagementRate") as number;
        const id = row.original.videoId;
        const colorClass = topEngIds.has(id)
          ? "text-emerald-500"
          : midEngIds.has(id)
          ? "text-amber-500"
          : "text-muted-foreground";
        return (
          <span className={cn("text-[13px] font-medium tabular-nums", colorClass)}>
            {val.toFixed(2)}%
          </span>
        );
      },
    },
  ];

  const table = useReactTable({
    data: videos,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    initialState: {
      pagination: { pageSize: 10 },
      sorting: [{ id: "publishedAt", desc: true }],
    },
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3">
        <div>
          <h3 className="text-base font-medium text-foreground">Recent Videos Archive</h3>
          <p className="text-[12px] text-muted-foreground mt-0.5">Performance metrics for the latest 50 videos</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search videos…"
            value={globalFilter ?? ""}
            onChange={e => setGlobalFilter(e.target.value)}
            className="pl-9 h-9 text-sm rounded-lg bg-muted/50 border-border/50"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border/50 bg-card/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map(hg => (
                <tr key={hg.id} className="border-b border-border/50 bg-muted/30">
                  {hg.headers.map(header => {
                    const isSorted = header.column.getIsSorted();
                    return (
                      <th key={header.id} className="px-4 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        {!header.isPlaceholder && (
                          <div
                            className={cn(
                              "select-none flex items-center gap-1.5 transition-colors",
                              header.column.getCanSort() && "cursor-pointer hover:text-amber-500",
                              isSorted && "text-amber-500"
                            )}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {{ asc: <ChevronUp className="w-3 h-3" />, desc: <ChevronDown className="w-3 h-3" /> }[isSorted as string]
                              ?? (header.column.getCanSort() ? <ChevronsUpDown className="w-3 h-3 opacity-30" /> : null)}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              <AnimatePresence>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row, index) => (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: (index % 10) * 0.02 }}
                      className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-4 py-2.5">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length} className="h-24 text-center text-muted-foreground text-sm">
                      No results.
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between py-3 px-4 border-t border-border/40 bg-muted/10">
          <span className="text-[12px] text-muted-foreground">
            Page <span className="text-foreground font-medium">{table.getState().pagination.pageIndex + 1}</span> of{" "}
            <span className="text-foreground font-medium">{table.getPageCount()}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="icon" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="h-7 w-7 rounded-lg">
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="h-7 w-7 rounded-lg">
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Engagement legend */}
      <div className="flex items-center gap-4 mt-2 px-1">
        <p className="text-[11px] text-muted-foreground">Engagement:</p>
        <span className="flex items-center gap-1 text-[11px] text-emerald-500"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Highest</span>
        <span className="flex items-center gap-1 text-[11px] text-amber-500"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Medium</span>
        <span className="flex items-center gap-1 text-[11px] text-muted-foreground"><span className="w-2 h-2 rounded-full bg-muted-foreground/40 inline-block" /> Lowest</span>
      </div>
    </div>
  );
}
