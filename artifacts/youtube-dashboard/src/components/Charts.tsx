import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { ScatterChart, Scatter, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";

interface ChartsProps {
  videos: VideoStats[];
  avgEngagementRate: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border p-4 rounded-xl shadow-xl max-w-[250px]">
        <p className="font-semibold text-sm text-foreground mb-2 line-clamp-2">{data.title}</p>
        <p className="text-xs text-muted-foreground">Views: <span className="text-foreground font-medium">{formatCompactNumber(data.viewCount)}</span></p>
        <p className="text-xs text-muted-foreground mt-1">Eng. Rate: <span className="text-primary font-medium">{data.engagementRate.toFixed(2)}%</span></p>
      </div>
    );
  }
  return null;
};

export function Charts({ videos, avgEngagementRate }: ChartsProps) {
  // Sort videos by date for Bar Chart (Growth over time)
  const timeData = [...videos]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(-20) // Top 20 most recent
    .map(v => ({
      ...v,
      dateFormatted: new Date(v.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            Views vs Engagement
            <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Scatter</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis 
                type="number" 
                dataKey="viewCount" 
                name="Views" 
                tickFormatter={formatCompactNumber}
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                type="number" 
                dataKey="engagementRate" 
                name="Engagement" 
                tickFormatter={(val) => `${val}%`}
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Scatter data={videos} fill="var(--primary)">
                {videos.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.engagementRate > avgEngagementRate * 2 ? "var(--primary)" : "var(--muted-foreground)"} fillOpacity={entry.engagementRate > avgEngagementRate * 2 ? 1 : 0.3} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            Recent View Growth
            <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Last 20</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeData} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis 
                dataKey="dateFormatted" 
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                tickFormatter={formatCompactNumber}
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.2 }} />
              <Bar dataKey="viewCount" radius={[4, 4, 0, 0]}>
                {timeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill="var(--primary)" fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
