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
const DIM = "rgba(120,120,130,0.3)";

interface ChartsProps {
  videos: VideoStats[];
  avgEngagementRate: number;
}

const Thumbnail = ({ src, alt }: { src?: string; alt?: string }) =>
  src ? (
    <img src={src} alt={alt ?? ""} className="w-full h-[118px] object-cover rounded-lg mb-2.5 border border-white/10" />
  ) : null;

const ScatterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[#1f1f1f] border border-white/10 p-3 rounded-xl shadow-2xl w-[236px] text-left">
      <Thumbnail src={d.thumbnailUrl} alt={d.title} />
      <p className="text-[13px] font-medium text-white leading-snug line-clamp-2 mb-2">{d.title}</p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>Views <span className="text-white font-medium">{formatCompactNumber(d.viewCount)}</span></span>
        <span style={{ color: AMBER }} className="font-medium">{d.engagementRate.toFixed(2)}% eng.</span>
      </div>
    </div>
  );
};

const BarTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[#1f1f1f] border border-white/10 p-3 rounded-xl shadow-2xl w-[236px] text-left">
      <Thumbnail src={d.thumbnailUrl} alt={d.title} />
      <p className="text-[13px] font-medium text-white leading-snug line-clamp-2 mb-2">{d.title}</p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>Views <span className="text-white font-medium">{formatCompactNumber(d.viewCount)}</span></span>
        <span className="text-gray-500">{d.dateFormatted}</span>
      </div>
    </div>
  );
};

const ViralDot = (props: any) => {
  const { cx, cy, payload, avgEngagementRate } = props;
  const isViral = payload.engagementRate > avgEngagementRate * 2;
  if (isViral) {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r={12} fill={AMBER} opacity={0.12} />
        <circle r={6} fill={AMBER} stroke="rgba(255,255,255,0.8)" strokeWidth={1.5} filter="drop-shadow(0 0 4px #f59e0b80)" />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r={3.5} fill={DIM} />;
};

export function Charts({ videos, avgEngagementRate }: ChartsProps) {
  const timeData = [...videos]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(-20)
    .map(v => ({
      ...v,
      dateFormatted: new Date(v.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    }));

  // Build ticks: start from latest bar (rightmost), step back every 2 bars.
  // Collect in reverse then flip so they appear left→right on the axis.
  const barTicks: string[] = [];
  for (let i = timeData.length - 1; i >= 0; i -= 2) {
    barTicks.unshift(timeData[i].dateFormatted);
  }

  const axisProps = {
    stroke: "rgba(140,140,150,0.5)",
    fontSize: 11,
    tickLine: false,
    axisLine: false,
    fontFamily: "Roboto, Inter, sans-serif",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Scatter: Views vs Engagement */}
      <Card className="relative overflow-hidden border-border/40 bg-card/60">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />
        <CardHeader className="pb-1">
          <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
            Views vs Engagement
            <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Scatter</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[290px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 14, bottom: 14, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(60,60,60,0.5)" vertical={false} />
              <XAxis type="number" dataKey="viewCount" name="Views" tickFormatter={formatCompactNumber} {...axisProps} />
              <YAxis type="number" dataKey="engagementRate" name="Engagement" tickFormatter={v => `${v}%`} {...axisProps} />
              <Tooltip cursor={{ strokeDasharray: "4 4", stroke: AMBER, opacity: 0.3 }} content={<ScatterTooltip />} />
              <ReferenceLine
                y={avgEngagementRate}
                stroke={AMBER}
                strokeDasharray="5 4"
                strokeOpacity={0.6}
                label={{ position: "insideTopRight", value: "Avg", fill: AMBER, fontSize: 10, fontWeight: 500, dx: -4 }}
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

      {/* Bar: Recent View Growth */}
      <Card className="relative overflow-hidden border-border/40 bg-card/60">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-orange-500/60 to-transparent" />
        <CardHeader className="pb-1">
          <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
            Recent View Growth
            <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Last 20</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[290px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeData} margin={{ top: 10, right: 8, bottom: 14, left: 0 }}>
              <defs>
                <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={AMBER} stopOpacity={0.95} />
                  <stop offset="100%" stopColor={ORANGE} stopOpacity={0.25} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(60,60,60,0.5)" vertical={false} />
              <XAxis
                dataKey="dateFormatted"
                {...axisProps}
                dy={8}
                ticks={barTicks}
                interval={0}
              />
              <YAxis tickFormatter={formatCompactNumber} {...axisProps} />
              <Tooltip content={<BarTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="viewCount" fill="url(#barGold)" radius={[3, 3, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
