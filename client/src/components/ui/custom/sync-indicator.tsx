
import { useEffect, useState } from "react";
import { Wifi, WifiOff, Cloud, CloudOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type SyncStatus = 'online' | 'offline' | 'syncing' | 'error';

export function SyncIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('online');

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus('syncing');
      
      // Simulate sync completion
      setTimeout(() => {
        setSyncStatus('online');
      }, 2000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getStatusConfig = () => {
    switch (syncStatus) {
      case 'online':
        return {
          icon: Cloud,
          text: 'Sincronizado',
          className: 'bg-primary/10 text-primary border-primary/20'
        };
      case 'offline':
        return {
          icon: CloudOff,
          text: 'Offline',
          className: 'bg-orange-500/10 text-orange-500 border-orange-500/20'
        };
      case 'syncing':
        return {
          icon: Loader2,
          text: 'Sincronizando...',
          className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
          animate: true
        };
      case 'error':
        return {
          icon: WifiOff,
          text: 'Erro de conexão',
          className: 'bg-destructive/10 text-destructive border-destructive/20'
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className={cn(
      "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all",
      config.className
    )}>
      <Icon className={cn("w-3.5 h-3.5", config.animate && "animate-spin")} />
      <span className="hidden sm:inline">{config.text}</span>
    </div>
  );
}
