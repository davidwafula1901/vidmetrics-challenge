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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: "easeOut" }}
    >
      <Card className={cn("relative group overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-500", className)}>
        {/* Subtle top-border gradient accent line */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
        
        <CardContent className="p-6 relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground/80 mb-1">{title}</p>
              <h3 className="text-3xl font-bold tracking-tight text-foreground">{animatedValue}</h3>
              {trend && (
                <p className={cn("text-xs font-bold mt-2 flex items-center gap-1.5", trendUp ? "text-emerald-500" : "text-rose-500")}>
                  <span className={cn("inline-block w-1.5 h-1.5 rounded-full shadow-sm", trendUp ? "bg-emerald-500 shadow-emerald-500/50" : "bg-rose-500 shadow-rose-500/50")} />
                  {trend}
                </p>
              )}
            </div>
            <div className="relative">
              {/* Radial glow */}
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full scale-150 group-hover:bg-primary/40 transition-colors duration-500" />
              <div className="relative p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(234,179,8,0.3)] transition-all duration-500">
                <Icon className="w-6 h-6 text-primary relative z-10" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
