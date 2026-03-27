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
import { Search, ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

export function VideoTable({ videos }: { videos: VideoStats[] }) {
  const [globalFilter, setGlobalFilter] = useState("");

  const columns: ColumnDef<VideoStats>[] = [
    {
      accessorKey: "title",
      header: "Video Title",
      cell: ({ row }) => (
        <div className="flex items-center gap-3 max-w-[300px] md:max-w-[400px]">
          <img 
            src={row.original.thumbnailUrl} 
            alt="thumb" 
            className="w-16 h-9 rounded object-cover flex-shrink-0 border border-border" 
          />
          <a 
            href={`https://youtube.com/watch?v=${row.original.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-sm text-foreground hover:text-primary transition-colors line-clamp-2"
          >
            {row.getValue("title")}
          </a>
        </div>
      ),
    },
    {
      accessorKey: "publishedAt",
      header: "Published",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm whitespace-nowrap">
          {new Date(row.getValue("publishedAt")).toLocaleDateString()}
        </span>
      ),
    },
    {
      accessorKey: "viewCount",
      header: "Views",
      cell: ({ row }) => <span className="font-medium text-foreground">{formatCompactNumber(row.getValue("viewCount"))}</span>,
    },
    {
      accessorKey: "likeCount",
      header: "Likes",
      cell: ({ row }) => <span className="text-muted-foreground">{formatCompactNumber(row.getValue("likeCount"))}</span>,
    },
    {
      accessorKey: "commentCount",
      header: "Comments",
      cell: ({ row }) => <span className="text-muted-foreground">{formatCompactNumber(row.getValue("commentCount"))}</span>,
    },
    {
      accessorKey: "engagementRate",
      header: "Eng. Rate",
      cell: ({ row }) => {
        const val = row.getValue("engagementRate") as number;
        return (
          <span className={`font-bold ${val > 5 ? 'text-primary' : 'text-muted-foreground'}`}>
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
    <div className="mt-8 mb-12">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-foreground tracking-tight">Recent Videos Archive</h3>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 h-9 text-sm rounded-lg bg-card/50"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border/50 bg-card/30 backdrop-blur-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-border/50 bg-muted/30">
                  {headerGroup.headers.map((header) => {
                    return (
                      <th key={header.id} className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {header.isPlaceholder ? null : (
                          <div
                            {...{
                              className: header.column.getCanSort()
                                ? "cursor-pointer select-none flex items-center gap-2 hover:text-foreground transition-colors"
                                : "",
                              onClick: header.column.getToggleSortingHandler(),
                            }}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            {{
                              asc: <ChevronUp className="w-3 h-3" />,
                              desc: <ChevronDown className="w-3 h-3" />,
                            }[header.column.getIsSorted() as string] ?? (header.column.getCanSort() ? <ChevronsUpDown className="w-3 h-3 opacity-30" /> : null)}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-end space-x-2 py-3 px-4 border-t border-border/50 bg-muted/10">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-8"
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{table.getState().pagination.pageIndex + 1}</span> of{" "}
            <span className="font-medium text-foreground">{table.getPageCount()}</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="h-8"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
