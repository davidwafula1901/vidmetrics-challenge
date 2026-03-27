import { Card, CardContent } from "./ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export function KpiCard({ title, value, icon: Icon, trend, trendUp, className }: KpiCardProps) {
  return (
    <Card className={cn("group hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-500", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-bold tracking-tight text-foreground">{value}</h3>
            {trend && (
              <p className={cn("text-xs font-medium mt-2 flex items-center gap-1", trendUp ? "text-emerald-500" : "text-rose-500")}>
                <span className={cn("inline-block w-1.5 h-1.5 rounded-full", trendUp ? "bg-emerald-500" : "bg-rose-500")} />
                {trend}
              </p>
            )}
          </div>
          <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-500">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
