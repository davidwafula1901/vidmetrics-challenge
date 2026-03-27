import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { ScatterChart, Scatter, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";

interface ChartsProps {
  videos: VideoStats[];
  avgEngagementRate: number;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card/95 backdrop-blur-xl border border-border p-4 rounded-xl shadow-2xl max-w-[280px]">
        {data.thumbnailUrl && (
          <img src={data.thumbnailUrl} alt={data.title} className="w-full h-32 object-cover rounded-lg mb-3 shadow-md border border-border/50" />
        )}
        <p className="font-semibold text-sm text-foreground mb-2 leading-tight">{data.title}</p>
        <p className="text-xs text-muted-foreground mb-1">
          Date: <span className="text-foreground font-medium">{new Date(data.publishedAt).toLocaleDateString()}</span>
        </p>
        <div className="flex items-center gap-3 mt-2">
          <p className="text-xs text-muted-foreground">Views: <span className="text-foreground font-medium">{formatCompactNumber(data.viewCount)}</span></p>
          <p className="text-xs text-muted-foreground">Likes: <span className="text-foreground font-medium">{formatCompactNumber(data.likeCount)}</span></p>
        </div>
        <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border/50">
          Eng. Rate: <span className="text-primary font-bold text-sm">{data.engagementRate.toFixed(2)}%</span>
        </p>
      </div>
    );
  }
  return null;
};

const CustomScatterDot = (props: any) => {
  const { cx, cy, fill, payload, avgEngagementRate } = props;
  const isViral = payload.engagementRate > avgEngagementRate * 2;
  
  if (isViral) {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r={12} fill={fill} opacity={0.2} className="animate-ping" />
        <circle r={8} fill={fill} opacity={1} filter="drop-shadow(0px 0px 4px rgba(234,179,8,0.5))" />
      </g>
    );
  }
  
  return (
    <circle cx={cx} cy={cy} r={4} fill={fill} opacity={0.3} />
  );
};

export function Charts({ videos, avgEngagementRate }: ChartsProps) {
  const timeData = [...videos]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(-20)
    .map(v => ({
      ...v,
      dateFormatted: new Date(v.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <Card className="relative overflow-hidden group border-border/50 shadow-lg">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70" />
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span className="gradient-text font-bold text-lg tracking-tight">Views vs Engagement</span>
            <span className="text-xs font-bold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border/50 shadow-sm">Scatter</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
              <XAxis 
                type="number" 
                dataKey="viewCount" 
                name="Views" 
                tickFormatter={formatCompactNumber}
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                fontWeight={500}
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
                fontWeight={500}
              />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <ReferenceLine 
                y={avgEngagementRate} 
                stroke="var(--primary)" 
                strokeDasharray="4 4" 
                label={{ position: 'top', value: 'Channel Avg', fill: 'var(--primary)', fontSize: 11, fontWeight: 'bold' }} 
                opacity={0.6}
              />
              <Scatter 
                data={videos} 
                shape={(props: any) => <CustomScatterDot {...props} avgEngagementRate={avgEngagementRate} />}
              >
                {videos.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.engagementRate > avgEngagementRate * 2 ? "var(--primary)" : "var(--muted-foreground)"} 
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden group border-border/50 shadow-lg">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70" />
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span className="gradient-text font-bold text-lg tracking-tight">Recent View Growth</span>
            <span className="text-xs font-bold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border/50 shadow-sm">Last 20</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeData} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={1}/>
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
              <XAxis 
                dataKey="dateFormatted" 
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={10}
                fontWeight={500}
              />
              <YAxis 
                tickFormatter={formatCompactNumber}
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                fontWeight={500}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.2 }} />
              <Bar dataKey="viewCount" fill="url(#colorViews)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
