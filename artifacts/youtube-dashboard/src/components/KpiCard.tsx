import { Card, CardContent } from "./ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useCountUp } from "@/hooks/use-count-up";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  className?: string;
  index?: number;
}

export function KpiCard({ title, value, icon: Icon, trend, trendUp, className, index = 0 }: KpiCardProps) {
  const animatedValue = useCountUp(value);

  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: "easeOut" }}
    >
      <Card className={cn(
        "relative h-full group overflow-hidden border-border/50 hover:border-amber-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/5",
        className
      )}>
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-0 group-hover:opacity-70 transition-opacity duration-300" />

        <CardContent className="p-5 h-full flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-amber-500/20 blur-md rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative p-2.5 bg-amber-500/10 rounded-lg group-hover:bg-amber-500/20 transition-colors duration-300">
                <Icon className="w-4 h-4 text-amber-500" />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-3xl font-black tracking-tight text-foreground leading-none">{animatedValue}</h3>
            {trend && (
              <p className={cn(
                "text-xs font-semibold mt-2.5 flex items-center gap-1.5",
                trendUp ? "text-emerald-500" : "text-rose-500"
              )}>
                <span className={cn("w-1.5 h-1.5 rounded-full", trendUp ? "bg-emerald-500" : "bg-rose-500")} />
                {trend}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
