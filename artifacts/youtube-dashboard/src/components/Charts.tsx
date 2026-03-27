import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import {
  ScatterChart, Scatter, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine,
} from "recharts";
import type { VideoStats } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatCompactNumber } from "@/lib/utils";

const AMBER = "#f59e0b";
const ORANGE = "#f97316";
const DIM = "rgba(113,113,122,0.35)";

interface ChartsProps {
  videos: VideoStats[];
  avgEngagementRate: number;
}

const ScatterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-card border border-border/60 p-3 rounded-xl shadow-2xl w-[240px] text-left">
      {d.thumbnailUrl && (
        <img src={d.thumbnailUrl} alt="" className="w-full h-[120px] object-cover rounded-lg mb-2.5 border border-border/40" />
      )}
      <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2 mb-2">{d.title}</p>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Views <span className="text-foreground font-medium">{formatCompactNumber(d.viewCount)}</span></span>
        <span className="font-bold" style={{ color: AMBER }}>{d.engagementRate.toFixed(2)}% Eng</span>
      </div>
    </div>
  );
};

const BarTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-card border border-border/60 p-3 rounded-xl shadow-2xl w-[200px] text-left">
      <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2 mb-2">{d.title}</p>
      <p className="text-xs text-muted-foreground">
        Views <span className="text-foreground font-medium">{formatCompactNumber(d.viewCount)}</span>
      </p>
      <p className="text-xs text-muted-foreground mt-0.5">
        Date <span className="text-foreground font-medium">{d.dateFormatted}</span>
      </p>
    </div>
  );
};

const ViralDot = (props: any) => {
  const { cx, cy, payload, avgEngagementRate } = props;
  const isViral = payload.engagementRate > avgEngagementRate * 2;
  if (isViral) {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r={13} fill={AMBER} opacity={0.15} />
        <circle r={7} fill={AMBER} stroke="#fff" strokeWidth={1.5} filter="drop-shadow(0 0 5px #f59e0b88)" />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r={4} fill={DIM} />;
};

export function Charts({ videos, avgEngagementRate }: ChartsProps) {
  const timeData = [...videos]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(-20)
    .map(v => ({
      ...v,
      dateFormatted: new Date(v.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    }));

  const axisProps = {
    stroke: "hsl(240 5% 55%)",
    fontSize: 11,
    tickLine: false,
    axisLine: false,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
      {/* Scatter */}
      <Card className="relative overflow-hidden border-border/50">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-60" />
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            Views vs Engagement
            <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Scatter</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 16, bottom: 16, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 4% 18%)" vertical={false} />
              <XAxis type="number" dataKey="viewCount" name="Views" tickFormatter={formatCompactNumber} {...axisProps} />
              <YAxis type="number" dataKey="engagementRate" name="Engagement" tickFormatter={v => `${v}%`} {...axisProps} />
              <Tooltip cursor={{ strokeDasharray: "4 4", stroke: AMBER, opacity: 0.4 }} content={<ScatterTooltip />} />
              <ReferenceLine
                y={avgEngagementRate}
                stroke={AMBER}
                strokeDasharray="5 4"
                strokeOpacity={0.7}
                label={{ position: "insideTopRight", value: "Channel Avg", fill: AMBER, fontSize: 10, fontWeight: 700, dx: -4 }}
              />
              <Scatter
                data={videos}
                shape={(props: any) => <ViralDot {...props} avgEngagementRate={avgEngagementRate} />}
              >
                {videos.map((_, i) => <Cell key={i} fill={AMBER} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bar */}
      <Card className="relative overflow-hidden border-border/50">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-60" />
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            Recent View Growth
            <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Last 20</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeData} margin={{ top: 10, right: 8, bottom: 16, left: 0 }}>
              <defs>
                <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={AMBER} stopOpacity={1} />
                  <stop offset="100%" stopColor={ORANGE} stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 4% 18%)" vertical={false} />
              <XAxis dataKey="dateFormatted" {...axisProps} dy={8} interval="preserveStartEnd" />
              <YAxis tickFormatter={formatCompactNumber} {...axisProps} />
              <Tooltip content={<BarTooltip />} cursor={{ fill: "hsl(240 4% 18%)", opacity: 0.6 }} />
              <Bar dataKey="viewCount" fill="url(#barGold)" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
