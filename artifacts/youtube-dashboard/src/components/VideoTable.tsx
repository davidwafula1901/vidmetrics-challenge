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

  const maxEngagement = Math.max(...videos.map((v) => v.engagementRate), 1);

  const columns: ColumnDef<VideoStats>[] = [
    {
      accessorKey: "title",
      header: "Video Title",
      cell: ({ row }) => {
        // Need global index for rank badge based on views (assuming videos are passed sorted by default)
        const sortedByViews = [...videos].sort((a,b) => b.viewCount - a.viewCount);
        const rank = sortedByViews.findIndex(v => v.videoId === row.original.videoId) + 1;
        
        return (
          <div className="flex items-center gap-4 max-w-[300px] md:max-w-[400px]">
            <span className="text-xs font-black text-muted-foreground w-6 text-center">
              #{rank}
            </span>
            <div className="relative group/thumb">
              <img 
                src={row.original.thumbnailUrl} 
                alt="thumb" 
                className="w-20 h-11 rounded-md object-cover flex-shrink-0 border border-border/50 shadow-sm" 
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity rounded-md flex items-center justify-center">
                 <PlayCircle className="w-5 h-5 text-white drop-shadow-md" />
              </div>
            </div>
            <a 
              href={`https://youtube.com/watch?v=${row.original.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-sm text-foreground hover:text-primary transition-colors line-clamp-2 leading-tight"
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
        <span className="text-muted-foreground text-sm font-semibold whitespace-nowrap">
          {new Date(row.getValue("publishedAt")).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
        </span>
      ),
    },
    {
      accessorKey: "viewCount",
      header: "Views",
      cell: ({ row }) => <span className="font-bold text-foreground">{formatCompactNumber(row.getValue("viewCount"))}</span>,
    },
    {
      accessorKey: "likeCount",
      header: "Likes",
      cell: ({ row }) => <span className="font-semibold text-muted-foreground">{formatCompactNumber(row.getValue("likeCount"))}</span>,
    },
    {
      accessorKey: "engagementRate",
      header: "Eng. Rate",
      cell: ({ row }) => {
        const val = row.getValue("engagementRate") as number;
        const pct = Math.min((val / maxEngagement) * 100, 100);
        return (
          <div className="flex flex-col gap-1.5 w-24">
            <span className={cn("font-bold text-sm", val > 5 ? 'text-primary' : 'text-foreground')}>
              {val.toFixed(2)}%
            </span>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn("h-full rounded-full transition-all duration-1000", val > 5 ? "bg-primary" : "bg-muted-foreground/40")} 
                style={{ width: `${pct}%` }} 
              />
            </div>
          </div>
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
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    initialState: {
      pagination: { pageSize: 10 },
      sorting: [{ id: "publishedAt", desc: true }]
    }
  });

  return (
    <div className="mt-12 mb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h3 className="text-xl font-black text-foreground tracking-tight">Recent Videos Archive</h3>
          <p className="text-sm font-medium text-muted-foreground mt-1">Detailed performance metrics for the latest 50 videos</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 h-10 text-sm rounded-full bg-card/50 border-border/60 focus-visible:ring-primary shadow-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden shadow-xl shadow-black/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-border/60 bg-muted/40">
                  {headerGroup.headers.map((header) => {
                    const isSorted = header.column.getIsSorted();
                    return (
                      <th key={header.id} className="px-5 py-4 text-xs font-black text-muted-foreground uppercase tracking-wider">
                        {header.isPlaceholder ? null : (
                          <div
                            {...{
                              className: cn(
                                "select-none flex items-center gap-2 transition-colors",
                                header.column.getCanSort() ? "cursor-pointer hover:text-primary" : "",
                                isSorted ? "text-primary" : ""
                              ),
                              onClick: header.column.getToggleSortingHandler(),
                            }}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            {{
                              asc: <ChevronUp className="w-3.5 h-3.5" />,
                              desc: <ChevronDown className="w-3.5 h-3.5" />,
                            }[isSorted as string] ?? (header.column.getCanSort() ? <ChevronsUpDown className="w-3.5 h-3.5 opacity-30" /> : null)}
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
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row, index) => (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (index % 10) * 0.03, duration: 0.3 }}
                      className="border-b border-border/40 hover:bg-muted/30 transition-colors group"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-5 py-3">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length} className="h-32 text-center text-muted-foreground font-medium">
                      No results found matching your search.
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="flex items-center justify-between py-4 px-6 border-t border-border/60 bg-muted/20">
          <span className="text-sm font-bold text-muted-foreground bg-background/50 px-3.5 py-1.5 rounded-full border border-border/50 shadow-sm">
            Page <span className="text-foreground">{table.getState().pagination.pageIndex + 1}</span> of{" "}
            <span className="text-foreground">{table.getPageCount()}</span>
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="h-9 w-9 rounded-full shadow-sm hover:text-primary hover:border-primary transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="h-9 w-9 rounded-full shadow-sm hover:text-primary hover:border-primary transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
