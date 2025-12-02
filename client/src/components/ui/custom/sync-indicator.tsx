import { Cloud, CloudOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function SyncIndicator({ online = true, className }: { online?: boolean, className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/10 border border-secondary/20", className)}>
      {online ? (
        <Cloud className="w-4 h-4 text-secondary" />
      ) : (
        <CloudOff className="w-4 h-4 text-muted-foreground" />
      )}
      <span className="text-xs font-medium text-secondary">
        {online ? "Sincronizado" : "Offline"}
      </span>
    </div>
  );
}
